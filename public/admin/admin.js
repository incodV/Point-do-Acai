const loginPanel = document.getElementById("loginPanel");
const adminApp = document.getElementById("adminApp");
const loginForm = document.getElementById("loginForm");
const loginFeedback = document.getElementById("loginFeedback");
const settingsForm = document.getElementById("settingsForm");
const productForm = document.getElementById("productForm");
const productsTableBody = document.getElementById("productsTableBody");
const productSearchInput = document.getElementById("productSearchInput");
const productCategoryFilter = document.getElementById("productCategoryFilter");
const productsCountLabel = document.getElementById("productsCountLabel");
const productsEmptyState = document.getElementById("productsEmptyState");
const kpiGrid = document.getElementById("kpiGrid");
const topItemsList = document.getElementById("topItemsList");
const recentOrdersList = document.getElementById("recentOrdersList");
const sessionUser = document.getElementById("sessionUser");
const logoutButton = document.getElementById("logoutButton");
const passwordForm = document.getElementById("passwordForm");
const passwordFeedback = document.getElementById("passwordFeedback");
const metricsResetTrigger = document.getElementById("metricsResetTrigger");

const state = {
  bootstrap: null,
  editingProductId: null,
  pendingImageDataUrl: "",
  productSearch: "",
  productCategory: "all"
};

bindEvents();
checkSession();

function bindEvents() {
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }
  if (logoutButton) {
    logoutButton.addEventListener("click", handleLogout);
  }
  if (passwordForm) {
    passwordForm.addEventListener("submit", handlePasswordUpdate);
  }
  if (metricsResetTrigger) {
    metricsResetTrigger.addEventListener("click", handleMetricsReset);
  }
  if (productSearchInput) {
    productSearchInput.addEventListener("input", (event) => {
      state.productSearch = String(event.target.value || "").toLowerCase().trim();
      renderProductsTable();
    });
  }
  if (productCategoryFilter) {
    productCategoryFilter.addEventListener("change", (event) => {
      state.productCategory = event.target.value;
      renderProductsTable();
    });
  }
}

async function checkSession() {
  try {
    const response = await fetch("/api/admin/bootstrap");
    if (!response.ok) return;
    const payload = await readApiResponse(response);
    openAdmin(payload);
  } catch (error) {
    console.debug(error);
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);

  try {
    setLoginFeedback("Validando acesso...");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: formData.get("username"),
        password: formData.get("password")
      })
    });
    const result = await readApiResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Nao foi possivel entrar.");
    }

    const bootstrap = await fetchBootstrap();
    openAdmin(bootstrap);
  } catch (error) {
    setLoginFeedback(error.message);
  }
}

async function fetchBootstrap() {
  const response = await fetch("/api/admin/bootstrap");
  const payload = await readApiResponse(response);
  if (!response.ok) {
    throw new Error(payload.error || "Falha ao carregar painel.");
  }
  return payload;
}

function openAdmin(payload) {
  state.bootstrap = payload;
  loginPanel?.classList.add("hidden");
  adminApp?.classList.remove("hidden");

  if (sessionUser) {
    sessionUser.textContent = `Sessao: ${payload.session.username}`;
  }

  renderDashboard(payload.dashboard);
  renderSettingsForm(payload.settings);
  renderProductForm();
  renderProductFilters();
  renderProductsTable();
}

function renderDashboard(dashboard) {
  if (!kpiGrid || !topItemsList || !recentOrdersList) return;

  kpiGrid.innerHTML = [
    { label: "Pedidos", value: dashboard.kpis.orders },
    { label: "Faturamento estimado", value: formatCurrency(dashboard.kpis.revenue) },
    { label: "Visitas registradas", value: dashboard.kpis.views }
  ]
    .map(
      (item) => `
        <article class="kpi-card">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </article>
      `
    )
    .join("");

  topItemsList.innerHTML = dashboard.topItems.length
    ? dashboard.topItems
        .map(
          (item) => `
            <div class="list-item">
              <strong>${item.name}</strong>
              <span>${item.quantity} unidade(s)</span>
            </div>
          `
        )
        .join("")
    : `<div class="list-item"><strong>Sem dados ainda</strong><span>Os itens mais vendidos vao aparecer aqui.</span></div>`;

  recentOrdersList.innerHTML = dashboard.recentOrders.length
    ? dashboard.recentOrders
        .map(
          (order) => `
            <div class="list-item">
              <strong>#${order.id} - ${order.customerName}</strong>
              <span>${formatCurrency(order.totalAmount)} - ${formatDate(order.createdAt)}</span>
            </div>
          `
        )
        .join("")
    : `<div class="list-item"><strong>Nenhum pedido por enquanto</strong><span>Os ultimos registros vao aparecer aqui.</span></div>`;
}

function renderSettingsForm(settings) {
  if (!settingsForm) return;

  const deliveryZones = parseDeliveryZonesInput(settings.delivery_zones, settings.delivery_fee);

  settingsForm.innerHTML = `
    <label>
      Nome da loja
      <input name="store_name" value="${escapeHtml(settings.store_name || "")}" required />
    </label>
    <label>
      Bairro ou unidade
      <input name="city_label" value="${escapeHtml(settings.city_label || "")}" />
    </label>
    <label>
      Numero do WhatsApp
      <input name="whatsapp_number" value="${escapeHtml(settings.whatsapp_number || "")}" required />
    </label>
    <label>
      Taxa base de entrega
      <input name="delivery_fee" type="number" step="0.01" value="${escapeHtml(settings.delivery_fee || "0")}" />
    </label>
    <label>
      Taxas por regiao
      <textarea name="delivery_zones" rows="5" placeholder="Retirada no local|0&#10;Dom Henrique|3&#10;Centro|5">${escapeHtml(deliveryZones)}</textarea>
      <span class="mini-helper">Use uma linha por opcao no formato nome|valor.</span>
    </label>
    <label>
      Titulo principal
      <input name="hero_title" value="${escapeHtml(settings.hero_title || "")}" required />
    </label>
    <label>
      Texto principal
      <textarea name="hero_text">${escapeHtml(settings.hero_text || "")}</textarea>
    </label>
    <button type="submit">Salvar configuracoes</button>
    <p class="helper" id="settingsFeedback"></p>
  `;

  settingsForm.onsubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    payload.delivery_zones = serializeDeliveryZones(payload.delivery_zones, payload.delivery_fee);
    const feedback = document.getElementById("settingsFeedback");

    try {
      feedback.textContent = "Salvando...";
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(result.error || "Erro ao salvar configuracoes.");
      }

      state.bootstrap.settings = payload;
      feedback.textContent = "Configuracoes atualizadas.";
    } catch (error) {
      feedback.textContent = error.message;
    }
  };
}

function renderProductForm(product = null) {
  if (!productForm || !state.bootstrap) return;

  state.pendingImageDataUrl = product?.imageUrl || "";

  const categories = state.bootstrap.categories
    .map(
      (category) => `
        <option value="${category.id}" ${product?.categoryId === category.id ? "selected" : ""}>${category.name}</option>
      `
    )
    .join("");

  productForm.innerHTML = `
    <label>
      Categoria
      <select name="categoryId" required>${categories}</select>
    </label>
    <label>
      Codigo
      <input name="code" value="${escapeHtml(product?.code || "")}" />
    </label>
    <label class="full">
      Nome
      <input name="name" value="${escapeHtml(product?.name || "")}" required />
    </label>
    <label class="full">
      Descricao curta
      <input name="description" value="${escapeHtml(product?.description || "")}" />
    </label>
    <label class="full">
      Ingredientes
      <textarea name="ingredients">${escapeHtml(product?.ingredients || "")}</textarea>
    </label>
    <label class="full">
      Imagem do produto
      <input name="imageFile" type="file" accept="image/*" />
      <span class="mini-helper">Voce pode enviar uma imagem do computador ou usar uma URL logo abaixo.</span>
    </label>
    <label class="full">
      URL da imagem
      <input name="imageUrl" value="${escapeHtml(product?.imageUrl || "")}" placeholder="/assets/produtos/acai-500.jpg ou https://..." />
    </label>
    <div class="full" id="imagePreviewWrap">
      ${renderImagePreview(product?.imageUrl || "")}
    </div>
    <label>
      Preco
      <input name="price" type="number" step="0.01" value="${product?.price ?? ""}" required />
    </label>
    <label>
      Ordem
      <input name="sortOrder" type="number" value="${product?.sortOrder ?? 0}" />
    </label>
    <label>
      Status
      <select name="isActive">
        <option value="true" ${product?.isActive !== false ? "selected" : ""}>Ativo</option>
        <option value="false" ${product?.isActive === false ? "selected" : ""}>Oculto</option>
      </select>
    </label>
    <div class="full row-actions">
      <button type="submit">${product ? "Atualizar item" : "Adicionar item"}</button>
      ${product ? `<button type="button" id="cancelEditButton">Cancelar edicao</button>` : ""}
      <span class="helper" id="productFeedback"></span>
    </div>
  `;

  productForm.onsubmit = handleProductSubmit;

  const imageFileInput = productForm.querySelector('input[name="imageFile"]');
  const imageUrlInput = productForm.querySelector('input[name="imageUrl"]');

  if (imageFileInput) {
    imageFileInput.onchange = handleImageSelection;
  }

  if (imageUrlInput) {
    imageUrlInput.oninput = () => {
      if (imageUrlInput.value.trim()) {
        state.pendingImageDataUrl = "";
        syncImagePreview(imageUrlInput.value.trim());
      } else {
        syncImagePreview(state.pendingImageDataUrl);
      }
    };
  }

  const cancelButton = document.getElementById("cancelEditButton");
  if (cancelButton) {
    cancelButton.onclick = () => {
      state.editingProductId = null;
      renderProductForm();
    };
  }
}

async function handleProductSubmit(event) {
  event.preventDefault();
  const feedback = document.getElementById("productFeedback");
  const formData = new FormData(event.currentTarget);
  const rawImageUrl = String(formData.get("imageUrl") || "").trim();
  const payload = {
    categoryId: Number(formData.get("categoryId")),
    code: formData.get("code"),
    name: formData.get("name"),
    description: formData.get("description"),
    ingredients: formData.get("ingredients"),
    imageUrl: rawImageUrl || state.pendingImageDataUrl,
    price: Number(formData.get("price")),
    sortOrder: Number(formData.get("sortOrder") || 0),
    isActive: formData.get("isActive") === "true"
  };

  try {
    feedback.textContent = "Salvando item...";
    const isEditing = Number.isInteger(state.editingProductId);
    const endpoint = isEditing ? `/api/admin/products/${state.editingProductId}` : "/api/admin/products";
    const method = isEditing ? "PUT" : "POST";
    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await readApiResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Falha ao salvar item.");
    }

    feedback.textContent = isEditing ? "Item atualizado." : "Item criado.";
    state.editingProductId = null;
    const bootstrap = await fetchBootstrap();
    state.bootstrap = bootstrap;
    renderDashboard(bootstrap.dashboard);
    renderProductForm();
    renderProductFilters();
    renderProductsTable();
  } catch (error) {
    feedback.textContent = error.message;
  }
}

function renderProductsTable() {
  if (!productsTableBody || !productsCountLabel || !productsEmptyState || !state.bootstrap) return;

  const filteredProducts = getFilteredProducts();
  productsCountLabel.textContent = `${filteredProducts.length} produto(s) encontrado(s) de ${state.bootstrap.products.length}.`;
  productsEmptyState.classList.toggle("hidden", filteredProducts.length > 0);

  productsTableBody.innerHTML = filteredProducts
    .map(
      (product) => `
        <article class="product-admin-card">
          <div class="product-admin-top">
            <div class="product-admin-name">
              <strong>${escapeHtml(product.name)}</strong>
              <div class="product-admin-meta">
                <span class="product-admin-chip">${escapeHtml(product.categoryName)}</span>
                <span class="product-admin-chip">${escapeHtml(product.code || "Sem codigo")}</span>
                <span class="product-admin-chip">${product.isActive ? "Ativo" : "Oculto"}</span>
              </div>
            </div>
            <span class="product-admin-price">${formatCurrency(product.price)}</span>
          </div>

          <div class="product-admin-body">
            ${renderImagePreview(product.imageUrl, true)}
            <div class="product-admin-copy">
              <p>${escapeHtml(product.description || "Sem descricao curta.")}</p>
              <p>${escapeHtml(product.ingredients || "Sem ingredientes informados.")}</p>
            </div>
          </div>

          <div class="product-admin-actions">
            <button type="button" data-edit="${product.id}">Editar</button>
            <button type="button" data-delete="${product.id}">Excluir</button>
          </div>
        </article>
      `
    )
    .join("");

  productsTableBody.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.bootstrap.products.find((entry) => entry.id === Number(button.dataset.edit));
      if (!product) return;
      state.editingProductId = product.id;
      renderProductForm(product);
      window.scrollTo({ top: productForm.offsetTop - 20, behavior: "smooth" });
    });
  });

  productsTableBody.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!window.confirm("Excluir este item do cardapio?")) return;

      const response = await fetch(`/api/admin/products/${button.dataset.delete}`, { method: "DELETE" });
      const result = await readApiResponse(response);
      if (!response.ok) {
        window.alert(result.error || "Nao foi possivel excluir.");
        return;
      }

      const bootstrap = await fetchBootstrap();
      state.bootstrap = bootstrap;
      renderDashboard(bootstrap.dashboard);
      renderProductFilters();
      renderProductsTable();
      renderProductForm();
    });
  });
}

function renderProductFilters() {
  if (!productCategoryFilter || !productSearchInput || !state.bootstrap) return;

  const options = [
    `<option value="all">Todas as categorias</option>`,
    ...state.bootstrap.categories.map(
      (category) => `<option value="${category.id}" ${String(category.id) === state.productCategory ? "selected" : ""}>${escapeHtml(category.name)}</option>`
    )
  ];

  productCategoryFilter.innerHTML = options.join("");
  productSearchInput.value = state.productSearch;
}

function getFilteredProducts() {
  if (!state.bootstrap) return [];

  return state.bootstrap.products.filter((product) => {
    const categoryMatch = state.productCategory === "all" || String(product.categoryId) === state.productCategory;
    const haystack = `${product.name} ${product.code} ${product.categoryName} ${product.description} ${product.ingredients}`.toLowerCase();
    const searchMatch = !state.productSearch || haystack.includes(state.productSearch);
    return categoryMatch && searchMatch;
  });
}

async function handleImageSelection(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const dataUrl = await fileToDataUrl(file);
  state.pendingImageDataUrl = dataUrl;

  const imageUrlInput = productForm?.querySelector('input[name="imageUrl"]');
  if (imageUrlInput) {
    imageUrlInput.value = "";
  }
  syncImagePreview(dataUrl);
}

async function handlePasswordUpdate(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);

  try {
    setPasswordFeedback("Atualizando senha...");
    const response = await fetch("/api/admin/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: formData.get("currentPassword"),
        nextPassword: formData.get("nextPassword")
      })
    });
    const result = await readApiResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Nao foi possivel atualizar a senha.");
    }

    setPasswordFeedback("Senha atualizada com sucesso.");
    event.currentTarget.reset();
  } catch (error) {
    setPasswordFeedback(error.message);
  }
}

async function handleMetricsReset() {
  const confirmationCode = window.prompt("Digite o codigo de confirmacao para zerar as metricas:");
  if (confirmationCode === null) return;

  try {
    setPasswordFeedback("Zerando metricas...");
    const response = await fetch("/api/admin/metrics/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmationCode })
    });
    const result = await readApiResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Nao foi possivel zerar as metricas.");
    }

    setPasswordFeedback("Metricas zeradas com sucesso.");
    const bootstrap = await fetchBootstrap();
    state.bootstrap = bootstrap;
    renderDashboard(bootstrap.dashboard);
    renderProductFilters();
    renderProductsTable();
    renderProductForm();
  } catch (error) {
    setPasswordFeedback(error.message);
  }
}

async function readApiResponse(response) {
  const rawText = await response.text();
  if (!rawText) return {};

  try {
    return JSON.parse(rawText);
  } catch (error) {
    return { error: rawText };
  }
}

async function handleLogout() {
  await fetch("/api/admin/logout", { method: "POST" });
  window.location.reload();
}

function renderImagePreview(imageUrl, compact = false) {
  if (!imageUrl) {
    return compact ? `<span class="mini-helper">Sem imagem</span>` : `<span class="mini-helper">Nenhuma imagem selecionada.</span>`;
  }
  return `<img class="image-preview" src="${escapeHtml(imageUrl)}" alt="Preview do produto" />`;
}

function syncImagePreview(imageUrl) {
  const preview = document.getElementById("imagePreviewWrap");
  if (preview) {
    preview.innerHTML = renderImagePreview(imageUrl);
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Nao foi possivel ler a imagem."));
    reader.readAsDataURL(file);
  });
}

function parseDeliveryZonesInput(rawValue, fallbackFee) {
  try {
    const parsed = JSON.parse(rawValue || "[]");
    if (Array.isArray(parsed) && parsed.length) {
      return parsed.map((entry) => `${entry.name}|${entry.fee}`).join("\n");
    }
  } catch (error) {
    console.debug(error);
  }

  return `Entrega padrao|${fallbackFee || 0}`;
}

function serializeDeliveryZones(rawText, fallbackFee) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const zones = lines
    .map((line) => {
      const [name, fee] = line.split("|");
      return {
        name: String(name || "").trim(),
        fee: Number(String(fee || fallbackFee || 0).replace(",", "."))
      };
    })
    .filter((zone) => zone.name);

  if (!zones.length) {
    zones.push({ name: "Entrega padrao", fee: Number(fallbackFee || 0) });
  }

  return JSON.stringify(zones);
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setLoginFeedback(message) {
  if (loginFeedback) {
    loginFeedback.textContent = message;
  }
}

function setPasswordFeedback(message) {
  if (passwordFeedback) {
    passwordFeedback.textContent = message;
  }
}
