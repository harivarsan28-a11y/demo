# Backend API

Express 5 + TypeScript (run with `tsx`). Only this service connects to the database.

- `npm run dev` – start with auto-reload (reads `.env`)
- `npm start` – production start
- `npm run db:sql` – regenerate `../database/schema.sql`

Settings: see `.env.example`. Health check: `GET /health`.

Main routes: `GET /content`, `POST /contact`, `POST /track`, `GET /uploads/:id`,
`POST /auth/login`, `GET /auth/me`, and everything under `/admin/*` (needs the Bearer token from login).
