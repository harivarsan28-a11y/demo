import "server-only";
import mysql from "mysql2/promise";

/**
 * MySQL connection pool, created from DATABASE_URL, e.g.
 *   mysql://user:password@localhost:3306/portfolio
 * Cloud MySQL (for Vercel) usually needs TLS — add ?ssl=true to the URL:
 *   mysql://user:password@host:4000/portfolio?ssl=true
 */
const globalForDb = globalThis as unknown as { mysqlPool?: mysql.Pool };

export function isDbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): mysql.Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!globalForDb.mysqlPool) {
    const url = new URL(process.env.DATABASE_URL);
    const ssl = url.searchParams.get("ssl");
    url.searchParams.delete("ssl");
    globalForDb.mysqlPool = mysql.createPool({
      uri: url.toString(),
      ...(ssl && ssl !== "false" ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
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
