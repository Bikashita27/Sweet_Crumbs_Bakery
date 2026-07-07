const { ensureDataFiles, USERS_FILE, ORDERS_FILE } = require('../storage/fileDb');

async function connectToDatabase() {
  ensureDataFiles();
  return { mode: 'file', usersFile: USERS_FILE, ordersFile: ORDERS_FILE };
}

async function disconnectDatabase() {
  // no-op for file storage
}

module.exports = {
  connectToDatabase,
  disconnectDatabase,
};
