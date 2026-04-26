const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../models');

router.post('/register', async (req, res) => {
  try {
    const { login, password, role } = req.body;
    if (await users.findOne({ login })) return res.status(400).json({ error: 'Логин уже занят' });
    const password_hash = await bcrypt.hash(password, 10);
    const user = await users.insert({ login, password_hash, role: role || 'reader' });
    res.status(201).json({ id: user._id, login: user.login, role: user.role });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    const user = await users.findOne({ login });
    if (!user || !await bcrypt.compare(password, user.password_hash))
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    const token = jwt.sign(
      { userId: user._id, login: user.login, role: user.role },
      process.env.JWT_SECRET || 'library_secret_key_2026',
      { expiresIn: '8h' }
    );
    res.json({ token, role: user.role, login: user.login });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
