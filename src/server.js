const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { URL } = require("node:url");
const { createDatabase, getSettingsMap, initializeDatabase, upsertSetting } = require("./lib/db");
const {
  buildWhatsAppLink,
  clearCookie,
  createSessionToken,
  formatCurrency,
  guessContentType,
  hashPassword,
  json,
  notFound,
  parseCookies,
  parseJsonBody,
  sanitizePhone,
  setCookie,
  verifyPassword
} = require("./lib/utils");

const publicDir = path.join(process.cwd(), "public");
const rootDir = process.cwd();
const sessions = new Map();
const ACAI_PRICE_PER_100G = 4.6;

async function createApp() {
  const database = await createDatabase();
  await initializeDatabase(database);

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
      const pathname = decodeURIComponent(url.pathname);

      if (pathname.startsWith("/api/")) {
        await handleApi(request, response, url, database);
        return;
      }

      await serveStaticFile(pathname, response);
    } catch (error) {
      console.error(error);
      json(response, 500, { error: error.message || "Erro interno no servidor." });
    }
  });

  server.on("close", async () => {
    await database.close();
  });

  return {
    server,
    port: Number(process.env.PORT || 3000)
  };
}

function parseDeliveryZones(rawValue, fallbackFee = 0) {
  try {
    const parsed = JSON.parse(rawValue || "[]");
    if (!Array.isArray(parsed) || !parsed.length) {
      return [{ name: "Entrega padrao", fee: Number(fallbackFee || 0) }];
    }
    return parsed
      .map((entry) => ({
        name: String(entry.name || "").trim(),
        fee: Number(entry.fee || 0)
      }))
      .filter((entry) => entry.name);
  } catch (error) {
    return [{ name: "Entrega padrao", fee: Number(fallbackFee || 0) }];
  }
}

async function handleApi(request, response, url, database) {
  const { pathname } = url;

  if (request.method === "GET" && pathname === "/api/menu") {
    const payload = await getMenuPayload(database);
    json(response, 200, payload);
    return;
  }

  if (request.method === "POST" && pathname === "/api/metrics/view") {
    await database.query("INSERT INTO metrics_events (event_name, metadata) VALUES (?, ?)", [
      "app_view",
      JSON.stringify({ userAgent: request.headers["user-agent"] || "" })
    ]);
    json(response, 201, { ok: true });
    return;
  }

  if (request.method === "POST" && pathname === "/api/orders/checkout") {
    const body = await parseJsonBody(request);
    const result = await createOrder(database, body);
    json(response, 201, result);
    return;
  }

  if (request.method === "POST" && pathname === "/api/admin/login") {
    const body = await parseJsonBody(request);
    const login = await handleAdminLogin(database, body);
    if (!login.ok) {
      json(response, 401, login);
      return;
    }
    const token = createSessionToken();
    sessions.set(token, {
      username: login.username,
      createdAt: Date.now()
    });
    setCookie(response, "point_admin_session", token, { maxAge: 60 * 60 * 12 });
    json(response, 200, { ok: true, username: login.username });
    return;
  }

  if (request.method === "POST" && pathname === "/api/admin/logout") {
    const cookies = parseCookies(request);
    const token = cookies.point_admin_session;
    if (token) {
      sessions.delete(token);
    }
    clearCookie(response, "point_admin_session");
    json(response, 200, { ok: true });
    return;
  }

  const session = requireAdminSession(request, response);
  if (!session) {
    return;
  }

  if (request.method === "GET" && pathname === "/api/admin/bootstrap") {
    const payload = await getAdminBootstrap(database, session.username);
    json(response, 200, payload);
    return;
  }

  if (request.method === "POST" && pathname === "/api/admin/products") {
    const body = await parseJsonBody(request);
    const created = await createProduct(database, body);
    json(response, 201, created);
    return;
  }

  if (request.method === "PUT" && pathname.startsWith("/api/admin/products/")) {
    const productId = Number(pathname.split("/").pop());
    const body = await parseJsonBody(request);
    const updated = await updateProduct(database, productId, body);
    json(response, 200, updated);
    return;
  }

  if (request.method === "DELETE" && pathname.startsWith("/api/admin/products/")) {
    const productId = Number(pathname.split("/").pop());
    await database.query("DELETE FROM products WHERE id = ?", [productId]);
    json(response, 200, { ok: true });
    return;
  }

  if (request.method === "PUT" && pathname === "/api/admin/settings") {
    const body = await parseJsonBody(request);
    await saveSettings(database, body);
    json(response, 200, { ok: true });
    return;
  }

  if (request.method === "PUT" && pathname === "/api/admin/password") {
    const body = await parseJsonBody(request);
    await updateAdminPassword(database, session.username, body);
    json(response, 200, { ok: true });
    return;
  }

  if (request.method === "POST" && pathname === "/api/admin/metrics/reset") {
    const body = await parseJsonBody(request);
    await resetAdminMetrics(database, body);
    json(response, 200, { ok: true });
    return;
  }

  notFound(response);
}

function requireAdminSession(request, response) {
  const cookies = parseCookies(request);
  const token = cookies.point_admin_session;
  const session = token ? sessions.get(token) : null;
  if (!session) {
    json(response, 401, { error: "Sessao administrativa invalida." });
    return null;
  }
  return session;
}

async function handleAdminLogin(database, body) {
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  if (!username || !password) {
    return { ok: false, error: "Informe usuario e senha." };
  }

  const result = await database.query("SELECT username, password_hash, password_salt FROM admin_users WHERE username = ?", [
    username
  ]);
  const admin = result.rows[0];
  if (!admin) {
    return { ok: false, error: "Credenciais invalidas." };
  }

  const valid = verifyPassword(password, admin.password_salt, admin.password_hash);
  if (!valid) {
    return { ok: false, error: "Credenciais invalidas." };
  }

  return { ok: true, username: admin.username };
}

async function getMenuPayload(database) {
  const settings = await getSettingsMap(database);
  const categoriesResult = await database.query(
    `SELECT c.id, c.name, c.slug, c.description, c.sort_order,
            p.id AS product_id, p.code, p.name AS product_name, p.description AS product_description,
            p.ingredients, p.price, p.image_url, p.is_active
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
      WHERE p.is_active = 1 OR p.is_active IS NULL
      ORDER BY c.sort_order ASC, p.sort_order ASC, p.name ASC`
  );

  const categoriesMap = new Map();
  for (const row of categoriesResult.rows) {
    if (!categoriesMap.has(row.id)) {
      categoriesMap.set(row.id, {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        items: []
      });
    }

    if (row.product_id) {
      categoriesMap.get(row.id).items.push({
        id: row.product_id,
        code: row.code,
        name: row.product_name,
        description: row.product_description,
        ingredients: row.ingredients,
        price: Number(row.price),
        imageUrl: row.image_url || ""
      });
    }
  }

  return {
    store: {
      name: settings.store_name,
      heroTitle: settings.hero_title,
      heroText: settings.hero_text,
      cityLabel: settings.city_label,
      whatsappNumber: settings.whatsapp_number,
      deliveryFee: Number(settings.delivery_fee || 0),
      deliveryZones: parseDeliveryZones(settings.delivery_zones, settings.delivery_fee)
    },
    categories: Array.from(categoriesMap.values())
  };
}

async function createOrder(database, body) {
  const customerName = String(body.customerName || "").trim();
  const customerPhone = sanitizePhone(body.customerPhone);
  const customerAddress = String(body.customerAddress || "").trim();
  const neighborhood = String(body.neighborhood || "").trim();
  const referenceInfo = String(body.referenceInfo || "").trim();
  const paymentMethod = String(body.paymentMethod || "").trim();
  const notes = String(body.notes || "").trim();
  const deliveryZoneName = String(body.deliveryZoneName || "").trim();
  const items = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !customerPhone || !customerAddress || !items.length) {
    throw new Error("Dados do pedido incompletos.");
  }

  const settings = await getSettingsMap(database);
  const deliveryZones = parseDeliveryZones(settings.delivery_zones, settings.delivery_fee);
  const selectedDeliveryZone =
    deliveryZones.find((zone) => zone.name === deliveryZoneName) || deliveryZones[0] || { name: "Entrega padrao", fee: 0 };

  const productIds = Array.from(
    new Set(
      items
        .flatMap((item) => {
          const combo = item.combo || {};
          const portions = Array.isArray(combo.portions)
            ? combo.portions
            : [
                {
                  baseProductId: combo.baseProductId,
                  addonIds: combo.addonIds
                }
              ];

          return [
            Number(item.productId),
            ...portions.flatMap((portion) => [
              Number(portion.baseProductId),
              ...(Array.isArray(portion.addonIds) ? portion.addonIds.map(Number) : [])
            ])
          ];
        })
        .filter(Boolean)
    )
  );
  const productRows = productIds.length
    ? await database.query(
        `SELECT p.id, p.name, p.price, c.slug AS category_slug
           FROM products p
           JOIN categories c ON c.id = p.category_id
          WHERE p.id IN (${productIds.map(() => "?").join(",")}) AND p.is_active = 1`,
        productIds
      )
    : { rows: [] };
  const productMap = new Map(productRows.rows.map((row) => [Number(row.id), row]));

  let total = 0;
  const normalizedItems = items.map((item) => {
    const quantity = Math.max(1, Number(item.quantity || 1));
    if (item.kind === "acaiCombo") {
      const combo = normalizeAcaiCombo(item.combo, productMap);
      total += combo.unitPrice * quantity;
      return {
        productId: null,
        productName: combo.label,
        unitPrice: combo.unitPrice,
        quantity
      };
    }

    const product = productMap.get(Number(item.productId));

    if (product) {
      const lineTotal = Number(product.price) * quantity;
      total += lineTotal;
      return {
        productId: Number(product.id),
        productName: product.name,
        unitPrice: Number(product.price),
        quantity
      };
    }

    throw new Error("Um dos itens do pedido nao esta mais disponivel.");
  });

  const deliveryFee = Number(selectedDeliveryZone.fee || 0);
  total += deliveryFee;

  const orderInsert = await database.query(
    `INSERT INTO orders
      (customer_name, customer_phone, customer_address, neighborhood, reference_info, payment_method, notes, total_amount, whatsapp_number, status, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      customerName,
      customerPhone,
      customerAddress,
      neighborhood,
      referenceInfo,
      paymentMethod,
      notes,
      total.toFixed(2),
      settings.whatsapp_number,
      "whatsapp_ready",
      "web"
    ]
  );

  for (const item of normalizedItems) {
    await database.query(
      "INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
      [orderInsert.lastInsertId, item.productId, item.productName, item.quantity, item.unitPrice]
    );
  }

  await database.query("INSERT INTO metrics_events (event_name, event_value, metadata) VALUES (?, ?, ?)", [
    "checkout",
    total.toFixed(2),
    JSON.stringify({
      orderId: orderInsert.lastInsertId,
      items: normalizedItems.length,
      deliveryZone: selectedDeliveryZone.name,
      deliveryFee
    })
  ]);

  const message = buildOrderMessage({
    orderId: orderInsert.lastInsertId,
    customerName,
    customerPhone,
    customerAddress,
    neighborhood,
    referenceInfo,
    paymentMethod,
    notes,
    deliveryZoneName: selectedDeliveryZone.name,
    deliveryFee,
    total,
    items: normalizedItems
  });

  return {
    ok: true,
    orderId: orderInsert.lastInsertId,
    whatsappLink: buildWhatsAppLink(settings.whatsapp_number, message),
    message,
    totalFormatted: formatCurrency(total)
  };
}

function buildOrderMessage(order) {
  const lines = [
    `*Pedido Point do Acai #${order.orderId}*`,
    "",
    "*Itens:*",
    ...order.items.map((item) => `- ${item.quantity}x ${item.productName} (${formatCurrency(item.unitPrice)} cada)`),
    "",
    `*Entrega:* ${order.deliveryZoneName} (${formatCurrency(order.deliveryFee)})`,
    `*Total:* ${formatCurrency(order.total)}`,
    "",
    "*Cliente:*",
    `Nome: ${order.customerName}`,
    `Telefone: ${order.customerPhone}`,
    `Endereco: ${order.customerAddress}`,
    `Bairro: ${order.neighborhood || "-"}`,
    `Referencia: ${order.referenceInfo || "-"}`,
    `Pagamento: ${order.paymentMethod || "-"}`,
    `Observacoes: ${order.notes || "-"}`
  ];

  return lines.join("\n");
}

function normalizeAcaiCombo(rawCombo, productMap) {
  const combo = rawCombo && typeof rawCombo === "object" ? rawCombo : {};
  const portions = Array.isArray(combo.portions) && combo.portions.length
    ? combo.portions
    : [
        {
          mode: combo.mode,
          grams: combo.grams,
          baseProductId: combo.baseProductId,
          addonIds: combo.addonIds
        }
      ];

  const normalizedPortions = portions.map((portion, index) => {
    const addonIds = Array.from(new Set((Array.isArray(portion.addonIds) ? portion.addonIds : []).map(Number).filter(Boolean)));
    const addonItems = addonIds.map((id) => productMap.get(id));

    if (addonItems.some((item) => !item || item.category_slug !== "adicionais-acai")) {
      throw new Error("Um adicional de acai nao está mais disponível.");
    }

    const addonsPrice = addonItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const addonsLabel = addonItems.map((item) => item.name).join(", ");

    if (portion.mode === "preset") {
      const baseProduct = productMap.get(Number(portion.baseProductId));
      if (!baseProduct || baseProduct.category_slug !== "acai-po-guarana") {
        throw new Error("Uma das porções de açaí não está mais disponível.");
      }

      return {
        unitPrice: roundMoney(Number(baseProduct.price) + addonsPrice),
        label: addonsLabel ? `${baseProduct.name} | Acompanhamentos: ${addonsLabel}` : baseProduct.name
      };
    }

    const grams = Math.max(100, Number(portion.grams || 0));
    const basePrice = roundMoney((grams / 100) * ACAI_PRICE_PER_100G);
    const baseLabel = `Açaí puro ${grams}g`;

    return {
      unitPrice: roundMoney(basePrice + addonsPrice),
      label: addonsLabel ? `${baseLabel} | Acompanhamentos: ${addonsLabel}` : baseLabel
    };
  });

  const unitPrice = normalizedPortions.reduce((sum, portion) => sum + portion.unitPrice, 0);
  const label =
    normalizedPortions.length === 1
      ? normalizedPortions[0].label
      : normalizedPortions.map((portion, index) => `${index + 1}ª porção: ${portion.label}`).join(" || ");

  return {
    unitPrice: roundMoney(unitPrice),
    label
  };
}

function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

async function getAdminBootstrap(database, username) {
  const [settings, categories, dashboard] = await Promise.all([
    getSettingsMap(database),
    database.query("SELECT id, name FROM categories ORDER BY sort_order ASC, name ASC"),
    getAdminDashboard(database)
  ]);

  const products = await database.query(
    `SELECT p.id, p.category_id, c.name AS category_name, p.code, p.name, p.description, p.ingredients, p.price, p.image_url, p.is_active, p.sort_order
       FROM products p
       JOIN categories c ON c.id = p.category_id
      ORDER BY c.sort_order ASC, p.sort_order ASC, p.name ASC`
  );

  return {
    session: { username },
    settings,
    categories: categories.rows,
    products: products.rows.map((row) => ({
      id: row.id,
      categoryId: row.category_id,
      categoryName: row.category_name,
      code: row.code || "",
      name: row.name,
      description: row.description || "",
      ingredients: row.ingredients || "",
      imageUrl: row.image_url || "",
      price: Number(row.price),
      isActive: Number(row.is_active) === 1,
      sortOrder: Number(row.sort_order || 0)
    })),
    dashboard
  };
}

async function getAdminDashboard(database) {
  const [ordersCount, revenue, views, topItems, recentOrders] = await Promise.all([
    database.query("SELECT COUNT(*) AS total FROM orders"),
    database.query("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders"),
    database.query("SELECT COUNT(*) AS total FROM metrics_events WHERE event_name = ?", ["app_view"]),
    database.query(
      `SELECT product_name, SUM(quantity) AS total_quantity
         FROM order_items
        GROUP BY product_name
        ORDER BY total_quantity DESC, product_name ASC
        LIMIT 5`
    ),
    database.query(
      `SELECT id, customer_name, total_amount, created_at, status
         FROM orders
        ORDER BY created_at DESC, id DESC
        LIMIT 6`
    )
  ]);

  return {
    kpis: {
      orders: Number(ordersCount.rows[0]?.total || 0),
      revenue: Number(revenue.rows[0]?.total || 0),
      views: Number(views.rows[0]?.total || 0)
    },
    topItems: topItems.rows.map((row) => ({
      name: row.product_name,
      quantity: Number(row.total_quantity)
    })),
    recentOrders: recentOrders.rows.map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      totalAmount: Number(row.total_amount),
      createdAt: row.created_at,
      status: row.status
    }))
  };
}

async function createProduct(database, body) {
  validateProductBody(body);
  const result = await database.query(
    `INSERT INTO products
      (category_id, code, name, description, ingredients, price, image_url, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(body.categoryId),
      String(body.code || "").trim(),
      String(body.name || "").trim(),
      String(body.description || "").trim(),
      String(body.ingredients || "").trim(),
      Number(body.price),
      String(body.imageUrl || "").trim(),
      body.isActive === false ? 0 : 1,
      Number(body.sortOrder || 0)
    ]
  );
  return { ok: true, id: result.lastInsertId };
}

async function updateProduct(database, productId, body) {
  validateProductBody(body);
  await database.query(
    `UPDATE products
        SET category_id = ?, code = ?, name = ?, description = ?, ingredients = ?, price = ?, image_url = ?, is_active = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
    [
      Number(body.categoryId),
      String(body.code || "").trim(),
      String(body.name || "").trim(),
      String(body.description || "").trim(),
      String(body.ingredients || "").trim(),
      Number(body.price),
      String(body.imageUrl || "").trim(),
      body.isActive === false ? 0 : 1,
      Number(body.sortOrder || 0),
      productId
    ]
  );
  return { ok: true };
}

function validateProductBody(body) {
  if (!body || !body.categoryId || !body.name || Number(body.price) <= 0) {
    throw new Error("Produto invalido.");
  }
}

async function saveSettings(database, body) {
  const allowed = ["store_name", "hero_title", "hero_text", "whatsapp_number", "delivery_fee", "delivery_zones", "city_label"];
  for (const key of allowed) {
    if (body[key] !== undefined) {
      await upsertSetting(database, key, body[key]);
    }
  }
}

async function updateAdminPassword(database, username, body) {
  const currentPassword = String(body.currentPassword || "");
  const nextPassword = String(body.nextPassword || "");
  if (!currentPassword || nextPassword.length < 6) {
    throw new Error("Senha invalida.");
  }

  const result = await database.query("SELECT password_hash, password_salt FROM admin_users WHERE username = ?", [username]);
  const user = result.rows[0];
  if (!user || !verifyPassword(currentPassword, user.password_salt, user.password_hash)) {
    throw new Error("Senha atual incorreta.");
  }

  const { hash, salt } = hashPassword(nextPassword);
  await database.query("UPDATE admin_users SET password_hash = ?, password_salt = ? WHERE username = ?", [
    hash,
    salt,
    username
  ]);
}

async function resetAdminMetrics(database, body) {
  const confirmationCode = String(body.confirmationCode || "").trim();
  if (confirmationCode !== "0396") {
    throw new Error("Codigo de confirmacao invalido.");
  }

  await database.query("DELETE FROM order_items");
  await database.query("DELETE FROM orders");
  await database.query("DELETE FROM metrics_events");
}

async function serveStaticFile(pathname, response) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  let filePath;

  if (safePath.startsWith("/public/")) {
    filePath = path.join(rootDir, safePath.replace(/^\//, ""));
  } else {
    filePath = path.join(publicDir, safePath);
  }

  if (!filePath.startsWith(publicDir) && !filePath.startsWith(rootDir)) {
    notFound(response);
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (safePath === "/admin" || safePath === "/admin/") {
      filePath = path.join(publicDir, "admin", "index.html");
    } else {
      notFound(response);
      return;
    }
  }

  const body = fs.readFileSync(filePath);
  response.writeHead(200, {
    "Content-Type": guessContentType(filePath),
    "Content-Length": body.length
  });
  response.end(body);
}

module.exports = {
  createApp
};


