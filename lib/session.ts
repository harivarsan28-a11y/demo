import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, timingSafeEqual } from "node:crypto";
import { isDbConfigured, query } from "./db";
import { verifyPassword } from "./password";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Key that signs the login cookie. SESSION_SECRET is used when set (32+ characters);
 * otherwise one is derived from ADMIN_PASSWORD, so a host only needs ADMIN_PASSWORD.
 */
function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return new TextEncoder().encode(secret);
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD must be set");
  return new Uint8Array(createHash("sha256").update(`portfolio-admin-session:v1:${pw}`).digest());
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export interface AuthRecord {
  password_hash: string;
  session_version: number;
  updated_at: Date;
}

/**
 * The password set from the admin ("Password & security"), if any.
 * Until one is set, ADMIN_PASSWORD from the environment is used.
 */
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

/** Checks the admin password: the one saved in the admin if set, otherwise ADMIN_PASSWORD. */
export async function checkPassword(input: string) {
  const rec = await getAuthRecord();
  return rec ? verifyPassword(input, rec.password_hash) : envPasswordMatches(input);
}

export async function createSession() {
  const rec = await getAuthRecord();
  const token = await new SignJWT({ role: "admin", ver: rec?.session_version ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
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

/** Use at the top of every admin page and admin Server Action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
