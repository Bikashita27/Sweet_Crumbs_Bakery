const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

function ensureDataFiles() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]\n', 'utf8');
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, '[]\n', 'utf8');
  }
}

function readJsonArray(filePath) {
  ensureDataFiles();
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  if (!Array.isArray(parsed)) throw new Error(`${path.basename(filePath)} must be a JSON array`);
  return parsed;
}

function writeJsonArrayAtomic(filePath, value) {
  ensureDataFiles();
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function newId() {
  // Stable, unique IDs for presentation (works in modern Node)
  return crypto.randomUUID();
}

// ===== Users =====
function listUsers() {
  return readJsonArray(USERS_FILE);
}

function saveUsers(users) {
  writeJsonArrayAtomic(USERS_FILE, users);
}

function findUserByEmail(email) {
  const e = String(email).toLowerCase().trim();
  return listUsers().find((u) => u.email === e) || null;
}

function findUserById(id) {
  return listUsers().find((u) => u.id === String(id)) || null;
}

function createUser({ name, email, passwordHash }) {
  const users = listUsers();
  const user = {
    id: newId(),
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  return user;
}

// ===== Orders =====
function listOrders() {
  return readJsonArray(ORDERS_FILE);
}

function saveOrders(orders) {
  writeJsonArrayAtomic(ORDERS_FILE, orders);
}

function createOrder({ userId, items, subtotal, gstRate, gstAmount, total, address }) {
  const orders = listOrders();
  const now = new Date().toISOString();

  const order = {
    id: newId(),
    userId: String(userId),
    items,
    subtotal,
    gstRate,
    gstAmount,
    total,
    address,
    status: 'placed',
    createdAt: now,
    updatedAt: now,
  };

  orders.push(order);
  saveOrders(orders);
  return order;
}

function listOrdersByUserId(userId) {
  const uid = String(userId);
  return listOrders()
    .filter((o) => o.userId === uid)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

module.exports = {
  ensureDataFiles,
  USERS_FILE,
  ORDERS_FILE,
  findUserByEmail,
  findUserById,
  createUser,
  createOrder,
  listOrdersByUserId,
};
