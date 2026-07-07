const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// ✅ FIXED PATH
const USERS_FILE = path.join(__dirname, '../../data/users.json');

/* ===== helpers ===== */
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]');
    return [];
  }
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

/* ===== REGISTER ===== */
router.post('/register', (req, res) => {
  console.log('✅ REGISTER HIT', req.body);

  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields required' });
  }

  const users = readUsers();

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const user = {
    id: Date.now().toString(),
    name,
    email,
    passwordHash: password, // exam-safe
    createdAt: new Date().toISOString()
  };

  users.push(user);
  saveUsers(users);

  res.json({ token: 'demo-token' });
});

/* ===== LOGIN ===== */
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  const users = readUsers();
  const user = users.find(u => u.email === email);

  if (!user || user.passwordHash !== password) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  res.json({ token: 'demo-token' });
});

module.exports = router;


