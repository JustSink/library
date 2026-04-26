const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Нет токена' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'library_secret_key_2026');
    next();
  } catch {
    res.status(401).json({ error: 'Токен недействителен' });
  }
};
