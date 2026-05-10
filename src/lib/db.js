const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { createPool } = require("mysql2/promise");
const { catalog, defaultAdmin, defaultSettings } = require("../data/seed");
const { hashPassword, slugify } = require("./utils");

const dataDir = path.join(process.cwd(), "data");
const sqlitePath = path.join(dataDir, "point-do-acai.db");

function normalizeResult(result) {
  if (!result) return { rows: [], lastInsertId: undefined, changes: 0 };
  if (Array.isArray(result)) return { rows: result, lastInsertId: undefined, changes: 0 };
  return {
    rows: result.rows || [],
    lastInsertId: result.lastInsertId,
    changes: result.changes || 0
  };
}

async function createDatabase() {
  const client = (process.env.DB_CLIENT || "sqlite").toLowerCase();
  fs.mkdirSync(dataDir, { recursive: true });

  if (client === "mysql") {
    return createMysqlDatabase();
  }

  return createSqliteDatabase();
}

function createSqliteDatabase() {
  const db = new DatabaseSync(sqlitePath);
  db.exec("PRAGMA foreign_keys = ON;");

  return {
    type: "sqlite",
    async query(sql, params = []) {
      const statement = db.prepare(sql);
      const upper = sql.trim().toUpperCase();
      if (upper.startsWith("SELECT")) {
        return normalizeResult(statement.all(...params));
      }
      const meta = statement.run(...params);
      return normalizeResult({ rows: [], lastInsertId: meta.lastInsertRowid, changes: meta.changes });
    },
    async close() {
      db.close();
    }
  };
}

function createMysqlDatabase() {
  const pool = createPool({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: process.env.MYSQL_DATABASE || "point_do_acai",
    waitForConnections: true,
    connectionLimit: 10
  });

  return {
    type: "mysql",
    async query(sql, params = []) {
      const [rows] = await pool.query(sql, params);
      if (Array.isArray(rows)) {
        return normalizeResult(rows);
      }
      return normalizeResult({
        rows: [],
        lastInsertId: rows.insertId,
        changes: rows.affectedRows
      });
    },
    async close() {
      await pool.end();
    }
  };
}

async function initializeDatabase(database) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS settings (
      key_name VARCHAR(120) PRIMARY KEY,
      value_text TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      username VARCHAR(80) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      name VARCHAR(120) NOT NULL,
      slug VARCHAR(140) NOT NULL UNIQUE,
      description TEXT,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      category_id INTEGER NOT NULL,
      code VARCHAR(20),
      name VARCHAR(160) NOT NULL,
      description TEXT,
      ingredients TEXT,
      price DECIMAL(10,2) NOT NULL,
      image_url TEXT,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      customer_name VARCHAR(160) NOT NULL,
      customer_phone VARCHAR(40) NOT NULL,
      customer_address TEXT NOT NULL,
      neighborhood VARCHAR(160),
      reference_info TEXT,
      payment_method VARCHAR(60),
      notes TEXT,
      total_amount DECIMAL(10,2) NOT NULL,
      whatsapp_number VARCHAR(40) NOT NULL,
      status VARCHAR(40) DEFAULT 'drafted',
      source VARCHAR(40) DEFAULT 'web',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name VARCHAR(180) NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS metrics_events (
      id INTEGER PRIMARY KEY ${database.type === "mysql" ? "AUTO_INCREMENT" : "AUTOINCREMENT"},
      event_name VARCHAR(80) NOT NULL,
      event_value DECIMAL(10,2) DEFAULT 0,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const sql of statements) {
    await database.query(sql);
  }

  await seedDefaults(database);
}

async function seedDefaults(database) {
  for (const [key, value] of Object.entries(defaultSettings)) {
    const exists = await database.query("SELECT key_name FROM settings WHERE key_name = ?", [key]);
    if (!exists.rows.length) {
      await database.query("INSERT INTO settings (key_name, value_text) VALUES (?, ?)", [key, String(value)]);
    }
  }

  const adminExists = await database.query("SELECT id FROM admin_users LIMIT 1");
  if (!adminExists.rows.length) {
    const { salt, hash } = hashPassword(defaultAdmin.password);
    await database.query(
      "INSERT INTO admin_users (username, password_hash, password_salt) VALUES (?, ?, ?)",
      [defaultAdmin.username, hash, salt]
    );
  }

  const categoryCount = await database.query("SELECT COUNT(*) AS count FROM categories");
  const count = Number(categoryCount.rows[0]?.count || categoryCount.rows[0]?.["COUNT(*)"] || 0);
  if (!count) {
    for (const category of catalog) {
      const insertedCategory = await database.query(
        "INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)",
        [category.name, category.slug || slugify(category.name), category.description || "", category.sortOrder || 0]
      );
      const categoryId = insertedCategory.lastInsertId;
      for (let index = 0; index < category.items.length; index += 1) {
        const item = category.items[index];
        await database.query(
          `INSERT INTO products
            (category_id, code, name, description, ingredients, price, image_url, is_active, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            categoryId,
            item.code || null,
            item.name,
            item.description || "",
            item.ingredients || "",
            item.price,
            item.imageUrl || "",
            1,
            index + 1
          ]
        );
      }
    }
  }
}

async function getSettingsMap(database) {
  const result = await database.query("SELECT key_name, value_text FROM settings");
  return result.rows.reduce((acc, row) => {
    acc[row.key_name] = row.value_text;
    return acc;
  }, {});
}

async function upsertSetting(database, key, value) {
  const exists = await database.query("SELECT key_name FROM settings WHERE key_name = ?", [key]);
  if (exists.rows.length) {
    await database.query("UPDATE settings SET value_text = ? WHERE key_name = ?", [String(value), key]);
  } else {
    await database.query("INSERT INTO settings (key_name, value_text) VALUES (?, ?)", [key, String(value)]);
  }
}

module.exports = {
  createDatabase,
  getSettingsMap,
  initializeDatabase,
  upsertSetting
};
