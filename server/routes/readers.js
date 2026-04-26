const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { readers } = require('../models');

// Список читателей
router.get('/', auth, async (req, res) => {
  const all = await readers.find({});
  const q = req.query.q?.toLowerCase();
  const result = q ? all.filter(r => r.fullName?.toLowerCase().includes(q)) : all;
  res.json(result);
});

// Добавить читателя
router.post('/', auth, async (req, res) => {
  try {
    const { fullName, group, phone } = req.body;
    if (!fullName) return res.status(400).json({ error: 'ФИО обязательно' });
    const ticketNum = 'RD-' + Date.now().toString().slice(-5);
    const reader = await readers.insert({ fullName, group: group || '', phone: phone || '', ticketNum });
    res.status(201).json(reader);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Удалить читателя
router.delete('/:id', auth, async (req, res) => {
  await readers.remove({ _id: req.params.id });
  res.json({ message: 'Удалено' });
});

module.exports = router;
