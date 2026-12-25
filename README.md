# Harivarsan — Portfolio

Three separate parts:

| Folder | What it is | Hosted on |
|---|---|---|
| `frontend/` | Next.js website and admin screens. Talks only to the backend API. | Vercel (Root Directory = `frontend`) |
| `backend/` | Express API: admin sign-in, content, contact form, uploads, visitor stats. The only part that talks to the database. | Render (see `render.yaml`) |
| `database/` | MySQL tables (`schema.sql`, `schema.ts`), migrations and starter content. | TiDB Cloud / any MySQL 8 or MariaDB |
| `shared/` | Types, settings and default content used by both frontend and backend. | — |

## Run locally

```bash
# 1. backend  (needs MySQL; copy backend/.env.example to backend/.env)
cd backend && npm install && npm run dev        # http://localhost:4000

# 2. frontend (copy frontend/.env.example to frontend/.env.local)
cd frontend && npm install && npm run dev       # http://localhost:3000
```

Open http://localhost:3000/admin, sign in with `ADMIN_PASSWORD`, click **Set up database**.

## Deploy

1. **Database** – create a free TiDB Cloud (MySQL) database and copy its connection string.
2. **Backend** – on Render: New → Blueprint → this repo (uses `render.yaml`). Set
   `ADMIN_PASSWORD`, `DATABASE_URL` (add `?ssl=true`), `FRONTEND_URL` (your Vercel address).
3. **Frontend** – on Vercel: Settings → General → Root Directory = `frontend`;
   Settings → Environment Variables → `BACKEND_URL` = your Render address. Redeploy.
