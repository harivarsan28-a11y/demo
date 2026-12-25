import type { NextFunction, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { createHash, timingSafeEqual } from "node:crypto";
import { isDbConfigured, query } from "./db.js";
import { verifyPassword } from "./password.js";

export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Key that signs admin tokens. SESSION_SECRET is used when set (32+ characters);
 * otherwise one is derived from ADMIN_PASSWORD, so the host only needs ADMIN_PASSWORD.
 */
function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return new TextEncoder().encode(secret);
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD must be set");
  return new Uint8Array(createHash("sha256").update(`portfolio-admin-session:v1:${pw}`).digest());
}

export const isAdminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

export interface AuthRecord {
  password_hash: string;
  session_version: number;
  updated_at: Date;
}

/** The password set from the admin ("Password & security"), if any. Until then ADMIN_PASSWORD is used. */
export async function getAuthRecord(): Promise<AuthRecord | null> {
  if (!isDbConfigured()) return null;
  try {
    const rows = await query<AuthRecord>("SELECT password_hash, session_version, updated_at FROM admin_auth WHERE id = 1");
    return rows[0] ?? null;
  } catch {
    return null; // table not created yet
  }
}

function envPasswordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function checkPassword(input: string) {
  const rec = await getAuthRecord();
  return rec ? verifyPassword(input, rec.password_hash) : envPasswordMatches(input);
}

export async function signToken() {
  const rec = await getAuthRecord();
  return new SignJWT({ role: "admin", ver: rec?.session_version ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifyToken(token: string | undefined): Promise<boolean> {
  if (!token || !isAdminConfigured()) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (payload.role !== "admin") return false;
    // Changing the password bumps the version, which signs out every other device.
    const rec = await getAuthRecord();
    return Number(payload.ver ?? 0) === (rec?.session_version ?? 0);
  } catch {
    return false;
  }
}

export const bearer = (req: Request) => {
  const h = req.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : undefined;
};

/** Express middleware: only signed-in admins get through. */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (await verifyToken(bearer(req))) return next();
  res.status(401).json({ error: "Please sign in again." });
}
