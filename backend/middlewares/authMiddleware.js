const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized. Bearer token is required.' });
    }

    const token = authHeader.split(' ')[1]?.trim();

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized. Bearer token is required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }

    const userId = decoded.id || decoded.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token payload.' });
    }

    const [results] = await pool.query(
      'SELECT id, email, role FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (!results.length) {
      return res.status(401).json({ error: 'User not found.' });
    }

    req.user = {
      id: results[0].id,
      email: results[0].email,
      role: results[0].role,
    };

    return next();
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error in auth middleware.',
      details: error.message,
    });
  }
};

module.exports = authMiddleware;
