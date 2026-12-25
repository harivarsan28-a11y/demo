import { Router } from "express";
import { createHash } from "node:crypto";
import { isDbConfigured, query } from "../db.js";
import { ensureSchema } from "../schema-runtime.js";
import { getSettings, getSiteContent } from "../content.js";
import { notifyNewMessage } from "../notify.js";
import { rateLimit } from "../rate-limit.js";
import { bearer, isAdminConfigured, verifyToken } from "../auth.js";
import { clientIp } from "../client.js";

export const publicRoutes = Router();

/** Setup status (yes/no only, never values). */
publicRoutes.get("/health", (_req, res) => {
  res.set("Cache-Control", "no-store").json({
    ok: true,
    service: "backend",
    adminPassword: isAdminConfigured(),
    sessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32),
    database: isDbConfigured(),
    emailAlerts: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_EMAIL),
  });
});

/** Everything the public site and CV page show: settings + all visible list content. */
publicRoutes.get("/content", async (_req, res) => {
  const [settings, content] = await Promise.all([getSettings(), getSiteContent()]);
  res.set("Cache-Control", "no-store").json({ settings, ...content });
});

publicRoutes.get("/settings", async (_req, res) => {
  res.set("Cache-Control", "no-store").json(await getSettings());
});

/* ── contact form ── */

const TOPICS = ["Web design", "UI/UX design", "Development", "Redesign", "Something else"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

publicRoutes.post("/contact", async (req, res) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const name = String(b.name ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 200);
  const topic = TOPICS.includes(String(b.topic)) ? String(b.topic) : "Something else";
  const message = String(b.message ?? "").trim().slice(0, 5000);

  if (!name || !email || !message) return res.status(400).json({ ok: false, error: "Please fill in your name, email and message." });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  // A real person needs a few seconds to fill in the form; instant submits are almost always bots.
  if (typeof b.elapsedMs === "number" && b.elapsedMs < 2500) {
    return res.status(400).json({ ok: false, error: "That was very quick! Please wait a moment and press send again." });
  }
  if (!isDbConfigured()) return res.json({ ok: false, fallback: true });
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: "Too many messages in a short time — please try again in a few minutes." });
  }
  try {
    await query("INSERT INTO messages (name, email, topic, message) VALUES (?, ?, ?, ?)", [name, email, topic, message]);
  } catch (err) {
    console.error("[contact] could not save message:", (err as Error).message);
    return res.json({ ok: false, fallback: true });
  }
  notifyNewMessage({ name, email, topic, message }).catch((err) => console.error("[contact] notification failed:", err.message));
  res.json({ ok: true });
});

/* ── visitor stats ── */

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp|telegram/i;

/**
 * Counts one page view. Privacy: no IP address or cookie is stored — only an anonymous
 * id that changes every day. Bots and the signed-in admin are not counted.
 */
publicRoutes.post("/track", async (req, res) => {
  res.status(204);
  if (!isDbConfigured()) return res.end();
  const ua = req.get("x-client-ua") || req.get("user-agent") || "";
  if (!ua || BOTS.test(ua)) return res.end();
  if (await verifyToken(bearer(req))) return res.end();
  const ip = clientIp(req);
  if (!rateLimit(`track:${ip}`, 60, 10 * 60 * 1000)) return res.end();

  const body = (req.body ?? {}) as { path?: unknown; ref?: unknown };
  const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : "/";
  let referrer = "";
  if (typeof body.ref === "string" && body.ref) {
    try {
      const host = new URL(body.ref).hostname.replace(/^www\./, "");
      const self = (req.get("x-site-host") ?? "").split(":")[0].replace(/^www\./, "");
      if (host && host !== self) referrer = host.slice(0, 120);
    } catch {
      /* not a URL */
    }
  }
  const device = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256")
    .update(`${process.env.SESSION_SECRET ?? process.env.ADMIN_PASSWORD ?? ""}|${day}|${ip}|${ua}`)
    .digest("hex")
    .slice(0, 16);
  try {
    await ensureSchema();
    await query("INSERT INTO page_views (day, path, referrer, device, visitor) VALUES (?, ?, ?, ?, ?)", [day, path, referrer, device, visitor]);
  } catch (e) {
    console.error("[track]", (e as Error).message);
  }
  res.end();
});

/* ── uploaded images ── */

publicRoutes.get("/uploads/:id", async (req, res) => {
  const n = Number(req.params.id);
  if (!isDbConfigured() || !Number.isInteger(n) || n <= 0) return res.status(404).send("Not found");
  try {
    const rows = await query<{ mime: string; data: Buffer }>("SELECT mime, data FROM uploads WHERE id = ?", [n]);
    const row = rows[0];
    if (!row) return res.status(404).send("Not found");
    res.set({
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    });
    res.send(Buffer.from(row.data));
  } catch {
    res.status(404).send("Not found");
  }
});
