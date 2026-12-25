import "server-only";
import mysql from "mysql2/promise";

/**
 * MySQL connection pool, created from DATABASE_URL, e.g.
 *   mysql://user:password@localhost:3306/portfolio
 * Cloud MySQL (for Vercel) usually needs TLS — add ?ssl=true to the URL:
 *   mysql://user:password@host:4000/portfolio?ssl=true
 */
const globalForDb = globalThis as unknown as { mysqlPool?: mysql.Pool };

const env = (...names: string[]) => names.map((n) => process.env[n]).find((v) => v && v.trim())?.trim();

/**
 * The connection address. DATABASE_URL (or MYSQL_URL) is used when set; otherwise it is
 * built from separate settings such as those the TiDB Cloud / Vercel integration adds
 * (TIDB_HOST, TIDB_PORT, TIDB_USER, TIDB_PASSWORD, TIDB_DATABASE) or MYSQL_HOST/… .
 */
function connectionUrl(): string | null {
  const direct = env("DATABASE_URL", "MYSQL_URL", "TIDB_DATABASE_URL");
  if (direct && /^mysqls?:\/\//i.test(direct)) return direct;
  const host = env("TIDB_HOST", "MYSQL_HOST", "DB_HOST");
  const user = env("TIDB_USER", "MYSQL_USER", "DB_USER");
  if (!host || !user) return null;
  const port = env("TIDB_PORT", "MYSQL_PORT", "DB_PORT") ?? (/tidbcloud\.com$/i.test(host) ? "4000" : "3306");
  const pass = env("TIDB_PASSWORD", "MYSQL_PASSWORD", "DB_PASSWORD") ?? "";
  const db = env("TIDB_DATABASE", "MYSQL_DATABASE", "DB_NAME") ?? "portfolio";
  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${encodeURIComponent(db)}`;
}

export function isDbConfigured() {
  return Boolean(connectionUrl());
}

export function getPool(): mysql.Pool {
  const raw = connectionUrl();
  if (!raw) throw new Error("DATABASE_URL is not set");
  if (!globalForDb.mysqlPool) {
    const url = new URL(raw);
    const ssl = url.searchParams.get("ssl") ?? url.searchParams.get("sslaccept") ?? url.searchParams.get("ssl-mode");
    for (const k of ["ssl", "sslaccept", "ssl-mode", "sslmode"]) url.searchParams.delete(k);
    // cloud databases (TiDB Cloud, Aiven, PlanetScale…) require TLS even when the URL doesn't say so
    const cloud = /(tidbcloud\.com|aivencloud\.com|psdb\.cloud|rds\.amazonaws\.com|railway|azure\.com)$/i.test(url.hostname);
    const useSsl = ssl ? !/^(false|0|disabled?)$/i.test(ssl) : cloud;
    globalForDb.mysqlPool = mysql.createPool({
      uri: url.toString(),
      ...(useSsl ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
      connectionLimit: 5,
      waitForConnections: true,
      enableKeepAlive: true,
    });
  }
  return globalForDb.mysqlPool;
}

/** Runs a query and returns the rows. */
export async function query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await getPool().query(sql, params);
  return rows as T[];
}
