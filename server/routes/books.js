const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { books } = require('../models');

// Получить все книги (с поиском)
router.get('/', auth, async (req, res) => {
  const all = await books.find({});
  const q = req.query.q?.toLowerCase();
  const result = q ? all.filter(b =>
    b.title?.toLowerCase().includes(q) ||
    b.author?.toLowerCase().includes(q) ||
    b.isbn?.toLowerCase().includes(q)
  ) : all;
  res.json(result);
});

// Добавить книгу
router.post('/', auth, async (req, res) => {
  try {
    const { title, author, isbn, genre, year, copies } = req.body;
    if (!title || !author) return res.status(400).json({ error: 'Название и автор обязательны' });
    const book = await books.insert({
      title, author, isbn: isbn || '', genre: genre || '',
      year: year || '', copies: parseInt(copies) || 1,
      available: parseInt(copies) || 1,
    });
    res.status(201).json(book);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Удалить книгу
router.delete('/:id', auth, async (req, res) => {
  await books.remove({ _id: req.params.id });
  res.json({ message: 'Удалено' });
});

module.exports = router;
