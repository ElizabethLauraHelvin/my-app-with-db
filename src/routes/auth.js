const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { redirectIfAuth } = require('../middleware/auth');
const router = express.Router();

// Register
router.post('/register', redirectIfAuth, async (req, res) => {
  const { username, email, password, display_name } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required 🌸' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters 🔒' });
  }
  try {
    const exists = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );
    if (exists.rows.length > 0) {
      return res.status(409).json({ error: 'Username or email already taken 💔' });
    }
    const hash = await bcrypt.hash(password, 12);
    const colors = ['#f9a8d4', '#fbcfe8', '#f472b6', '#e879f9', '#c084fc', '#a78bfa'];
    const avatar_color = colors[Math.floor(Math.random() * colors.length)];
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash, display_name, avatar_color) VALUES ($1,$2,$3,$4,$5) RETURNING id, username, display_name, avatar_color',
      [username, email, hash, display_name || username, avatar_color]
    );
    const user = result.rows[0];
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.displayName = user.display_name;
    req.session.avatarColor = user.avatar_color;
    res.json({ success: true, user: { id: user.id, username: user.username, display_name: user.display_name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong 😢' });
  }
});

// Login
router.post('/login', redirectIfAuth, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required 🌸' });
  }
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials 💔' });
    }
    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials 💔' });
    }
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.displayName = user.display_name;
    req.session.avatarColor = user.avatar_color;
    res.json({ success: true, user: { id: user.id, username: user.username, display_name: user.display_name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong 😢' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// Check session
router.get('/me', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({
      loggedIn: true,
      user: {
        id: req.session.userId,
        username: req.session.username,
        displayName: req.session.displayName,
        avatarColor: req.session.avatarColor
      }
    });
  } else {
    res.json({ loggedIn: false });
  }
});

module.exports = router;
