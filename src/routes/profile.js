const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Get profile
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, username, email, display_name, bio, avatar_color, created_at FROM users WHERE id = $1',
    [req.session.userId]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });

  // Get stats
  const [todos, wishes, entries] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM todos WHERE user_id=$1', [req.session.userId]),
    pool.query('SELECT COUNT(*) FROM wishlist WHERE user_id=$1', [req.session.userId]),
    pool.query('SELECT COUNT(*) FROM diary WHERE user_id=$1', [req.session.userId]),
  ]);

  res.json({
    ...rows[0],
    stats: {
      todos: parseInt(todos.rows[0].count),
      wishes: parseInt(wishes.rows[0].count),
      diary_entries: parseInt(entries.rows[0].count)
    }
  });
});

// Update profile
router.put('/', async (req, res) => {
  const { display_name, bio, avatar_color } = req.body;
  const { rows } = await pool.query(
    'UPDATE users SET display_name=$1, bio=$2, avatar_color=$3 WHERE id=$4 RETURNING id, username, email, display_name, bio, avatar_color',
    [display_name, bio || null, avatar_color || '#f9a8d4', req.session.userId]
  );
  req.session.displayName = rows[0].display_name;
  req.session.avatarColor = rows[0].avatar_color;
  res.json(rows[0]);
});

module.exports = router;
