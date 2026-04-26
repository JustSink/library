const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { loans, books, readers } = require('../models');

// Все активные выдачи
router.get('/', auth, async (req, res) => {
  const all = await loans.find({ returned: false });
  for (const l of all) {
    l.book = await books.findOne({ _id: l.bookId });
    l.reader = await readers.findOne({ _id: l.readerId });
  }
  res.json(all);
});

// Список должников (просрочка)
router.get('/debtors', auth, async (req, res) => {
  const all = await loans.find({ returned: false });
  const now = Date.now();
  const debtors = [];
  for (const l of all) {
    if (new Date(l.dueDate).getTime() < now) {
      l.book = await books.findOne({ _id: l.bookId });
      l.reader = await readers.findOne({ _id: l.readerId });
      const days = Math.floor((now - new Date(l.dueDate).getTime()) / 86400000);
      l.overdueDays = days;
      debtors.push(l);
    }
  }
  res.json(debtors);
});

// Выдать книгу
router.post('/issue', auth, async (req, res) => {
  try {
    const { bookId, readerId, dueDate } = req.body;
    const book = await books.findOne({ _id: bookId });
    if (!book) return res.status(404).json({ error: 'Книга не найдена' });
    if (book.available < 1) return res.status(400).json({ error: 'Нет свободных экземпляров' });
    await books.update({ _id: bookId }, { $inc: { available: -1 } });
    const loan = await loans.insert({
      bookId, readerId,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: dueDate || '',
      returned: false,
    });
    res.status(201).json(loan);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Вернуть книгу
router.post('/return/:id', auth, async (req, res) => {
  try {
    const loan = await loans.findOne({ _id: req.params.id });
    if (!loan) return res.status(404).json({ error: 'Выдача не найдена' });
    await loans.update({ _id: req.params.id }, { $set: { returned: true, returnDate: new Date().toISOString().slice(0, 10) } });
    await books.update({ _id: loan.bookId }, { $inc: { available: 1 } });
    res.json({ message: 'Книга возвращена' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
