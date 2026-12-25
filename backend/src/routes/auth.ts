import { Router } from "express";
import { TOKEN_MAX_AGE, bearer, checkPassword, getAuthRecord, isAdminConfigured, signToken, verifyToken } from "../auth.js";
import { isDbConfigured } from "../db.js";
import { rateLimit } from "../rate-limit.js";
import { clientIp } from "../client.js";

export const authRoutes = Router();

authRoutes.post("/auth/login", async (req, res) => {
  if (!isAdminConfigured()) {
    return res.status(503).json({ error: "Admin is not configured. Set ADMIN_PASSWORD on the backend server." });
  }
  // per visitor, plus an overall cap so the password can't be guessed by rotating addresses
  if (!rateLimit(`login:${clientIp(req)}`, 5, 15 * 60 * 1000) || !rateLimit("login:all", 40, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  }
  const password = String((req.body ?? {}).password ?? "");
  if (!(await checkPassword(password))) return res.status(401).json({ error: "Wrong password." });
  res.json({ token: await signToken(), maxAge: TOKEN_MAX_AGE });
});

/** Is this token still valid? (Used by the frontend before showing admin pages.) */
authRoutes.get("/auth/me", async (req, res) => {
  const ok = await verifyToken(bearer(req));
  res.status(ok ? 200 : 401).json({ ok });
});

/** Public: is the admin set up on this server? */
authRoutes.get("/auth/status", (_req, res) => {
  res.json({ configured: isAdminConfigured(), database: isDbConfigured() });
});

/** Where the current password comes from (for the Password page). */
authRoutes.get("/auth/info", async (req, res) => {
  if (!(await verifyToken(bearer(req)))) return res.status(401).json({ error: "Please sign in again." });
  const rec = await getAuthRecord();
  res.json({ custom: Boolean(rec), updatedAt: rec?.updated_at ?? null, database: isDbConfigured() });
});
