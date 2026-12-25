import { isDbConfigured, query } from "./db.js";
import { migrate } from "../../database/migrate.js";

const g = globalThis as unknown as { portfolioSchema?: Promise<void> };

/** Runs the database upgrades once per server start (again when forced). */
export function ensureSchema(force = false): Promise<void> {
  if (!isDbConfigured()) return Promise.resolve();
  if (force) g.portfolioSchema = undefined;
  g.portfolioSchema ??= migrate(query).catch((err) => {
    g.portfolioSchema = undefined; // try again next time
    throw err;
  });
  return g.portfolioSchema;
}
