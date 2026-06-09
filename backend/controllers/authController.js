const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const register = async (req, res) => {
  try {
    const { email, password, shop_name, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userRole =
      role === 'staff' || normalizedEmail.includes('staff') ? 'staff' : 'owner';

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (existing.length) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO users (email, password, shop_name, role)
       VALUES (?, ?, ?, ?)`,
      [normalizedEmail, hashedPassword, shop_name || null, userRole]
    );

    const user = {
      id: result.insertId,
      email: normalizedEmail,
      shop_name: shop_name || null,
      role: userRole,
    };

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Registration failed.', details: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const [rows] = await pool.query(
      'SELECT id, email, password, shop_name, role FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        shop_name: user.shop_name,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: 'Login failed.', details: error.message });
  }
};

module.exports = {
  register,
  login,
};
