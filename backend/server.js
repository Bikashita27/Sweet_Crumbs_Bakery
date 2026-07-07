const path = require('path');

const express = require('express');
const morgan = require('morgan');
const dotenv = require('dotenv');

const { connectToDatabase, disconnectDatabase } = require('./config/db');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');

const app = express();

app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

// Prevent exposing backend source via static hosting.
app.use('/backend', (req, res) => res.status(404).end());

// Serve frontend files (index.html, script.js, style.css, images/*)
const webRoot = path.join(__dirname, '..');
app.use(express.static(webRoot, { extensions: ['html'] }));

// Fallback: send index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(webRoot, 'index.html'));
});

// Basic JSON error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

async function start() {
  const port = Number(process.env.PORT) || 3000;

  if (!process.env.JWT_SECRET) {
    console.warn('[WARN] JWT_SECRET is not set. Using an insecure default for MVP/dev.');
  }

  const dbInfo = await connectToDatabase();
  if (dbInfo.mode === 'file') {
    console.log(`[DB] file storage -> users: ${dbInfo.usersFile}`);
    console.log(`[DB] file storage -> orders: ${dbInfo.ordersFile}`);
  } else {
    console.log('[DB] connected');
  }

  const server = app.listen(port, () => {
    console.log(`[WEB] http://localhost:${port}`);
  });

  const shutdown = async () => {
    console.log('\n[WEB] shutting down...');
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});



