# Database

- `schema.ts` – table definitions (source of truth)
- `schema.sql` – the same tables as plain SQL (generated: `cd backend && npm run db:sql`)
- `migrate.ts` – safe upgrades for existing databases (runs automatically on backend start)
- `seed.ts` – starter content copied from the built-in defaults

Works with MySQL 8, MariaDB 10.4+ and TiDB Cloud. Normally you never run SQL by hand:
the admin dashboard's **Set up database** button creates the tables and loads the content.
