const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Get all todos
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM todos WHERE user_id = $1 ORDER BY completed ASC, created_at DESC',
    [req.session.userId]
  );
  res.json(rows);
});

// Create todo
router.post('/', async (req, res) => {
  const { title, note, priority, due_date } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required 🌸' });
  const { rows } = await pool.query(
    'INSERT INTO todos (user_id, title, note, priority, due_date) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [req.session.userId, title, note || null, priority || 'medium', due_date || null]
  );
  res.json(rows[0]);
});

// Toggle complete
router.patch('/:id/toggle', async (req, res) => {
  const { rows } = await pool.query(
    'UPDATE todos SET completed = NOT completed WHERE id = $1 AND user_id = $2 RETURNING *',
    [req.params.id, req.session.userId]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// Delete todo
router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM todos WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
  res.json({ success: true });
});

module.exports = router;
