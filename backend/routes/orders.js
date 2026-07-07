const express = require('express');

const { authRequired } = require('../middleware/auth');
const { ensureDataFiles, createOrder, listOrdersByUserId } = require('../storage/fileDb');

const router = express.Router();

// NOTE: For MVP we hardcode GST at 5%. You can change this later.
const GST_RATE = 0.05;

function normalizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const out = [];
  for (const it of items) {
    if (!it || !it.name) return null;
    const price = Number(it.price);
    const qty = Number(it.qty);
    if (!Number.isFinite(price) || price < 0) return null;
    if (!Number.isFinite(qty) || qty <= 0) return null;

    out.push({
      name: String(it.name),
      price,
      qty,
      img: it.img ? String(it.img) : undefined,
    });
  }

  return out;
}

router.post('/', authRequired, async (req, res) => {
  try {
    ensureDataFiles();

    const { items, address } = req.body || {};

    const normItems = normalizeItems(items);
    if (!normItems) {
      return res.status(400).json({ error: 'items must be a non-empty array of {name, price, qty}' });
    }

    const requiredAddressFields = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'];
    for (const f of requiredAddressFields) {
      if (!address || !address[f]) {
        return res.status(400).json({ error: `address.${f} is required` });
      }
    }

    const subtotal = Math.round(normItems.reduce((s, i) => s + i.price * i.qty, 0));
    const gstAmount = Math.round(subtotal * GST_RATE);
    const total = subtotal + gstAmount;

    const order = createOrder({
      userId: req.user.id,
      items: normItems,
      subtotal,
      gstRate: GST_RATE,
      gstAmount,
      total,
      address: {
        fullName: String(address.fullName).trim(),
        phone: String(address.phone).trim(),
        line1: String(address.line1).trim(),
        line2: address.line2 ? String(address.line2).trim() : undefined,
        city: String(address.city).trim(),
        state: String(address.state).trim(),
        pincode: String(address.pincode).trim(),
      },
    });

    // Keep response shape compatible with previous Mongoose version
    return res.status(201).json({ order: { ...order, _id: order.id } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to place order' });
  }
});

router.get('/me', authRequired, async (req, res) => {
  try {
    ensureDataFiles();

    const orders = listOrdersByUserId(req.user.id).map((o) => ({ ...o, _id: o.id }));
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load orders' });
  }
});

module.exports = router;
