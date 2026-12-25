import "server-only";
import { isDbConfigured, query } from "./db";
import { contentTables, pageViewsTable, uploadsTable } from "./schema";

const g = globalThis as unknown as { portfolioSchema?: Promise<void> };

/**
 * Brings an existing database up to date, once per server start:
 * creates the uploads and page_views tables, and adds the `visible`
 * (show/hide) column to content tables that already exist.
 * Content tables themselves are only created by "Set up database".
 */
export function ensureSchema(force = false): Promise<void> {
  if (!isDbConfigured()) return Promise.resolve();
  if (force) g.portfolioSchema = undefined;
  g.portfolioSchema ??= run().catch((err) => {
    g.portfolioSchema = undefined; // try again next time
    throw err;
  });
  return g.portfolioSchema;
}

async function run() {
  await query(uploadsTable);
  await query(pageViewsTable);

  const tables = await query<Record<string, string>>(
    "SELECT TABLE_NAME AS t FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()",
  );
  const withVisible = await query<Record<string, string>>(
    "SELECT TABLE_NAME AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'visible'",
  );
  const existing = new Set(tables.map((r) => r.t));
  const done = new Set(withVisible.map((r) => r.t));
  for (const t of contentTables) {
    if (existing.has(t) && !done.has(t)) {
      await query(`ALTER TABLE \`${t}\` ADD COLUMN visible TINYINT(1) NOT NULL DEFAULT 1`);
    }
  }

  // newer columns on existing tables
  const added: [string, string, string][] = [
    ["certifications", "image", "VARCHAR(500) NOT NULL DEFAULT ''"],
    ["certifications", "credential_id", "VARCHAR(120) NOT NULL DEFAULT ''"],
    ["certifications", "link", "VARCHAR(500) NOT NULL DEFAULT ''"],
  ];
  const cols = await query<Record<string, string>>(
    "SELECT CONCAT(TABLE_NAME, '.', COLUMN_NAME) AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()",
  );
  const have = new Set(cols.map((r) => r.c));
  for (const [t, c, def] of added) {
    if (existing.has(t) && !have.has(`${t}.${c}`)) await query(`ALTER TABLE \`${t}\` ADD COLUMN \`${c}\` ${def}`);
  }
}
