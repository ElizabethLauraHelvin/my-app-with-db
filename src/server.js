require('dotenv').config();
const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const path = require('path');
const { pool, initDB } = require('./db');

const authRoutes = require('./routes/auth');
const todosRoutes = require('./routes/todos');
const wishlistRoutes = require('./routes/wishlist');
const diaryRoutes = require('./routes/diary');
const profileRoutes = require('./routes/profile');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Session
app.use(session({
  store: new pgSession({ pool, tableName: 'session' }),
  secret: process.env.SESSION_SECRET || 'coquette-secret-🎀',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', todosRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/diary', diaryRoutes);
app.use('/api/profile', profileRoutes);

// Serve frontend for all other routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Init DB and start server
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🎀 Coquette App running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to init DB:', err);
    process.exit(1);
  });
