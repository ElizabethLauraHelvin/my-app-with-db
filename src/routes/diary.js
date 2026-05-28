const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Get all entries
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM diary WHERE user_id = $1 ORDER BY created_at DESC',
    [req.session.userId]
  );
  res.json(rows);
});

// Create entry
router.post('/', async (req, res) => {
  const { title, content, mood } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required 🌸' });
  const { rows } = await pool.query(
    'INSERT INTO diary (user_id, title, content, mood) VALUES ($1,$2,$3,$4) RETURNING *',
    [req.session.userId, title || null, content, mood || 'neutral']
  );
  res.json(rows[0]);
});

// Update entry
router.put('/:id', async (req, res) => {
  const { title, content, mood } = req.body;
  const { rows } = await pool.query(
    'UPDATE diary SET title=$1, content=$2, mood=$3, updated_at=NOW() WHERE id=$4 AND user_id=$5 RETURNING *',
    [title || null, content, mood || 'neutral', req.params.id, req.session.userId]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// Delete entry
router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM diary WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
  res.json({ success: true });
});

module.exports = router;
