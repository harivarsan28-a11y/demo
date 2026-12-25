import mysql from "mysql2/promise";
import pg from "pg";

/**
 * Database connection for the backend. Works with either engine, picked from the address:
 *   MySQL / MariaDB / TiDB   mysql://user:password@localhost:3306/portfolio   (add ?ssl=true for cloud)
 *   PostgreSQL (Neon, …)     postgres://user:password@host/db?sslmode=require
 *
 * All SQL in the app is written in MySQL style. On PostgreSQL it is rewritten on the fly by
 * `toPostgres()` below (placeholders, quoting, column types, upserts, a few functions).
 */
const env = (...names: string[]) => names.map((n) => process.env[n]).find((v) => v && v.trim())?.trim();

type Dialect = "mysql" | "postgres";

/** The connection address, from DATABASE_URL / POSTGRES_URL / MYSQL_URL or separate TIDB_ or MYSQL_ settings. */
function connectionUrl(): string | null {
  for (const v of [env("DATABASE_URL"), env("POSTGRES_URL"), env("MYSQL_URL"), env("TIDB_DATABASE_URL")]) {
    if (v && /^(mysqls?|postgres(ql)?):\/\//i.test(v)) return v;
  }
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

export function dialect(): Dialect {
  return /^postgres/i.test(connectionUrl() ?? "") ? "postgres" : "mysql";
}

const g = globalThis as unknown as { mysqlPool?: mysql.Pool; pgPool?: pg.Pool };

function mysqlPool(raw: string): mysql.Pool {
  if (!g.mysqlPool) {
    const url = new URL(raw);
    const ssl = url.searchParams.get("ssl") ?? url.searchParams.get("sslaccept") ?? url.searchParams.get("ssl-mode");
    for (const k of ["ssl", "sslaccept", "ssl-mode", "sslmode"]) url.searchParams.delete(k);
    // cloud databases (TiDB Cloud, Aiven, PlanetScale…) require TLS even when the URL doesn't say so
    const cloud = /(tidbcloud\.com|aivencloud\.com|psdb\.cloud|rds\.amazonaws\.com|railway|azure\.com)$/i.test(url.hostname);
    const useSsl = ssl ? !/^(false|0|disabled?)$/i.test(ssl) : cloud;
    g.mysqlPool = mysql.createPool({
      uri: url.toString(),
      ...(useSsl ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
      connectionLimit: 5,
      waitForConnections: true,
      enableKeepAlive: true,
    });
  }
  return g.mysqlPool;
}

function pgPool(raw: string): pg.Pool {
  if (!g.pgPool) {
    const url = new URL(raw);
    const local = /^(localhost|127\.0\.0\.1)$/.test(url.hostname);
    for (const k of ["sslmode", "channel_binding"]) url.searchParams.delete(k);
    g.pgPool = new pg.Pool({
      connectionString: url.toString(),
      ssl: local ? undefined : { rejectUnauthorized: true },
      max: 3,
      idleTimeoutMillis: 10_000,
    });
  }
  return g.pgPool;
}

function requireUrl(): string {
  const raw = connectionUrl();
  if (!raw) throw new Error("DATABASE_URL is not set");
  return raw;
}

/* ── MySQL-style SQL → PostgreSQL ── */

/** Rewrites a CREATE TABLE / ALTER TABLE statement's MySQL column types for PostgreSQL. */
function ddlToPostgres(sql: string): string {
  let s = sql
    .replace(/\bBIGINT AUTO_INCREMENT PRIMARY KEY\b/gi, "BIGSERIAL PRIMARY KEY")
    .replace(/\bINT AUTO_INCREMENT PRIMARY KEY\b/gi, "SERIAL PRIMARY KEY")
    .replace(/\bTINYINT(\(\d+\))?/gi, "SMALLINT")
    .replace(/\bDATETIME\b/gi, "TIMESTAMP")
    .replace(/\bMEDIUMBLOB\b/gi, "BYTEA")
    .replace(/\bJSON\b/g, "JSONB")
    .replace(/\bENUM\([^)]*\)/gi, "VARCHAR(20)")
    .replace(/\s+ON UPDATE CURRENT_TIMESTAMP/gi, "")
    .replace(/\)\s*ENGINE=[^;]*$/i, ")");

  // pull INDEX lines out of CREATE TABLE and create them as separate statements
  const indexes: string[] = [];
  const table = s.match(/CREATE TABLE IF NOT EXISTS\s+[`"]?(\w+)/i)?.[1];
  s = s.replace(/,\s*INDEX\s+(\w+)\s*\(([^)]*)\)/gi, (_m, name: string, cols: string) => {
    if (table) indexes.push(`CREATE INDEX IF NOT EXISTS ${name} ON ${table} (${cols})`);
    return "";
  });
  return [s, ...indexes].join(";\n");
}

export function toPostgres(sql: string): string {
  let s = sql.trim();
  if (/^(CREATE|ALTER) TABLE/i.test(s)) s = ddlToPostgres(s);
  s = s
    .replace(/`/g, '"')
    .replace(/\bDATABASE\(\)/gi, "current_schema()")
    .replace(/COUNT\(DISTINCT\s+([\w.]+)\s*,\s*([\w.]+)\)/gi, "COUNT(DISTINCT ($1, $2))")
    .replace(/DATE_FORMAT\(([\w.]+),\s*'%Y-%m-%d'\)/gi, "to_char($1, 'YYYY-MM-DD')");

  if (/^INSERT IGNORE INTO/i.test(s)) s = s.replace(/^INSERT IGNORE INTO/i, "INSERT INTO") + " ON CONFLICT DO NOTHING";
  if (/ON DUPLICATE KEY UPDATE/i.test(s)) {
    s = s.replace(/ON DUPLICATE KEY UPDATE/i, "ON CONFLICT (id) DO UPDATE SET").replace(/VALUES\((\w+)\)/gi, "EXCLUDED.$1");
  }
  if (/^INSERT INTO/i.test(s) && !/\bRETURNING\b/i.test(s) && !/ON CONFLICT DO NOTHING/i.test(s)) s += " RETURNING id";

  let n = 0;
  return s.replace(/\?/g, () => `$${++n}`);
}

/* ── running queries ── */

type Runner = <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;

async function runPg(client: pg.Pool | pg.PoolClient, sql: string, params: unknown[]) {
  const text = toPostgres(sql);
  const res = await client.query(text, params.length ? params : undefined);
  // multi-statement DDL returns an array of results
  const last = Array.isArray(res) ? res[res.length - 1] : res;
  if (/^INSERT/i.test(text)) return { insertId: Number(last?.rows?.[0]?.id ?? 0), affectedRows: last?.rowCount ?? 0 };
  return last?.rows ?? [];
}

/**
 * Runs a query and returns the rows. For an INSERT the result is an object with `insertId`
 * (same shape on MySQL and PostgreSQL).
 */
export const query: Runner = async <T,>(sql: string, params: unknown[] = []) => {
  const raw = requireUrl();
  if (dialect() === "postgres") return (await runPg(pgPool(raw), sql, params)) as T[];
  const [rows] = await mysqlPool(raw).query(sql, params);
  return rows as T[];
};

/** Runs several queries in one transaction: all succeed or none do. */
export async function transaction<R>(fn: (q: Runner) => Promise<R>): Promise<R> {
  const raw = requireUrl();
  if (dialect() === "postgres") {
    const client = await pgPool(raw).connect();
    try {
      await client.query("BEGIN");
      const out = await fn((async (sql: string, params: unknown[] = []) => runPg(client, sql, params)) as Runner);
      await client.query("COMMIT");
      return out;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  const conn = await mysqlPool(raw).getConnection();
  try {
    await conn.beginTransaction();
    const out = await fn((async (sql: string, params: unknown[] = []) => (await conn.query(sql, params))[0]) as Runner);
    await conn.commit();
    return out;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
