# 🎀 ma chérie — Coquette Web App

A full-stack web app with a coquette aesthetic, built with Node.js + Express + PostgreSQL.

## ✨ Features

- **🔐 Auth** — Register & Login dengan session-based auth
- **✅ To-do List** — Task tracker dengan priority & due date
- **💌 Wishlist / Mood Board** — Simpan impian & tandai yang sudah terpenuhi
- **📓 Diary** — Personal journal dengan mood tracker
- **🌸 Profile** — Edit profil, bio, dan warna avatar

## 🛠️ Tech Stack

- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Auth:** bcryptjs + express-session + connect-pg-simple
- **Frontend:** Vanilla HTML/CSS/JS (SPA, no framework)

---

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js 18+
- PostgreSQL 14+ (running locally or via cloud)

### 2. Install Dependencies
```bash
npm install
```

### 3. Create Database
```sql
-- Di PostgreSQL:
CREATE DATABASE coquette_db;
```

### 4. Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coquette_db
DB_USER=your_pg_username
DB_PASSWORD=your_pg_password
SESSION_SECRET=ganti_dengan_string_random_panjang
PORT=3000
```

### 5. Run the App
```bash
npm start
# atau untuk development:
npm run dev
```

Buka di browser: **http://localhost:3000**

---

## 📁 Project Structure

```
coquette-app/
├── src/
│   ├── server.js          # Main Express server
│   ├── db/
│   │   └── index.js       # DB connection & table init
│   ├── middleware/
│   │   └── auth.js        # Session auth middleware
│   └── routes/
│       ├── auth.js        # /api/auth/*
│       ├── todos.js       # /api/todos/*
│       ├── wishlist.js    # /api/wishlist/*
│       ├── diary.js       # /api/diary/*
│       └── profile.js     # /api/profile/*
├── public/
│   └── index.html         # Single-page frontend
├── .env.example
└── package.json
```

## 🗄️ Database Schema

```sql
users       — id, username, email, password_hash, display_name, bio, avatar_color
todos       — id, user_id, title, note, completed, priority, due_date
wishlist    — id, user_id, title, description, url, category, mood_tag, is_fulfilled
diary       — id, user_id, title, content, mood, is_private, created_at, updated_at
session     — (auto-created by connect-pg-simple)
```

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register akun baru |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET  | `/api/auth/me` | Cek session |

### Todos
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/todos` | Get semua todos |
| POST   | `/api/todos` | Buat todo baru |
| PATCH  | `/api/todos/:id/toggle` | Toggle completed |
| DELETE | `/api/todos/:id` | Hapus todo |

### Wishlist
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/wishlist` | Get semua wishes |
| POST   | `/api/wishlist` | Tambah wish |
| PATCH  | `/api/wishlist/:id/toggle` | Toggle fulfilled |
| DELETE | `/api/wishlist/:id` | Hapus wish |

### Diary
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/diary` | Get semua entries |
| POST   | `/api/diary` | Tulis entry baru |
| PUT    | `/api/diary/:id` | Edit entry |
| DELETE | `/api/diary/:id` | Hapus entry |

### Profile
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/profile` | Get profil + stats |
| PUT    | `/api/profile` | Update profil |
