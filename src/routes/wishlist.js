const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Get all
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM wishlist WHERE user_id = $1 ORDER BY is_fulfilled ASC, created_at DESC',
    [req.session.userId]
  );
  res.json(rows);
});

// Create
router.post('/', async (req, res) => {
  const { title, description, url, category, mood_tag } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required 🌸' });
  const { rows } = await pool.query(
    'INSERT INTO wishlist (user_id, title, description, url, category, mood_tag) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [req.session.userId, title, description || null, url || null, category || 'other', mood_tag || null]
  );
  res.json(rows[0]);
});

// Toggle fulfilled
router.patch('/:id/toggle', async (req, res) => {
  const { rows } = await pool.query(
    'UPDATE wishlist SET is_fulfilled = NOT is_fulfilled WHERE id = $1 AND user_id = $2 RETURNING *',
    [req.params.id, req.session.userId]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// Delete
router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM wishlist WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
  res.json({ success: true });
});

module.exports = router;
