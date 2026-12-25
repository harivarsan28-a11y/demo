import express, { Router } from "express";
import { getPool, isDbConfigured, query } from "../db";
import { ensureSchema } from "../schema-runtime";
import { hashPassword } from "../password";
import { checkPassword, requireAdmin, signToken, TOKEN_MAX_AGE } from "../auth";
import { rateLimit } from "../rate-limit";
import { clientIp } from "../client";
import { getVisitorStats } from "../stats";
import { getSettings } from "../content";
import { adminAuthTable, contentTables, schemaStatements } from "../../../database/schema";
import { starterRows } from "../../../database/seed";
import { getResource, linesToArray, resources, slugify, textToBlocks } from "../../../shared/resources";
import { defaultSettings, settingsGroups } from "../../../shared/settings";

export const adminRoutes = Router();
adminRoutes.use("/admin", requireAdmin);

const fail = (res: express.Response, status: number, error: string) => res.status(status).json({ ok: false, error });
const isContentTable = (t: string) => (contentTables as readonly string[]).includes(t);

/* ── dashboard ── */

adminRoutes.get("/admin/overview", async (_req, res) => {
  const dbOk = isDbConfigured();
  const counts: Record<string, number | null> = {};
  const hidden: Record<string, number> = {};
  let dbError = "";
  let unread = 0;
  let recent: unknown[] = [];
  if (dbOk) {
    try {
      await query("SELECT 1");
      await ensureSchema().catch(() => {});
      for (const t of ["messages", "settings", ...resources.map((r) => r.table)]) {
        try {
          counts[t] = Number((await query<{ n: number }>(`SELECT COUNT(*) AS n FROM \`${t}\``))[0].n);
        } catch {
          counts[t] = null; // table missing
          continue;
        }
        if (resources.some((r) => r.table === t)) {
          try {
            hidden[t] = Number((await query<{ n: number }>(`SELECT COUNT(*) AS n FROM \`${t}\` WHERE visible = 0`))[0].n);
          } catch {
            hidden[t] = 0;
          }
        }
      }
      if (counts.messages != null) {
        unread = Number((await query<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"))[0].n);
        recent = await query("SELECT id, name, topic, message, is_read, created_at FROM messages ORDER BY created_at DESC LIMIT 5");
      }
    } catch (e) {
      dbError = (e as Error).message;
    }
  }
  const stats = dbOk && !dbError ? await getVisitorStats() : null;
  res.json({
    dbOk,
    dbError,
    counts,
    hidden,
    unread,
    recent,
    stats,
    emailOn: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_EMAIL),
  });
});

adminRoutes.get("/admin/unread", async (_req, res) => {
  if (!isDbConfigured()) return res.json({ unread: 0 });
  try {
    res.json({ unread: Number((await query<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"))[0].n) });
  } catch {
    res.json({ unread: 0 });
  }
});

/* ── database setup ── */

/** Fills every content table that is still empty with the built-in content. */
async function seedEmptyTables() {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    for (const [table, rows] of Object.entries(starterRows())) {
      if (!isContentTable(table) || rows.length === 0) continue;
      const [cnt] = await conn.query(`SELECT COUNT(*) AS n FROM \`${table}\``);
      if (Number((cnt as { n: number }[])[0].n) > 0) continue;
      const cols = Object.keys(rows[0]);
      for (const row of rows) {
        await conn.query(
          `INSERT INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
          cols.map((c) => row[c]),
        );
      }
    }
    await conn.query("INSERT IGNORE INTO settings (id, data) VALUES (1, ?)", [JSON.stringify(defaultSettings)]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/** Creates any missing tables, then copies the built-in content into the empty ones. */
adminRoutes.post("/admin/setup", async (_req, res) => {
  if (!isDbConfigured()) return fail(res, 400, "No database is connected to the backend (DATABASE_URL is not set).");
  try {
    for (const sql of schemaStatements) await query(sql);
    await ensureSchema(true);
    await seedEmptyTables();
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

adminRoutes.post("/admin/seed", async (_req, res) => {
  try {
    await seedEmptyTables();
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

/* ── site settings ── */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

adminRoutes.get("/admin/settings", async (_req, res) => res.json(await getSettings()));

adminRoutes.put("/admin/settings", async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  try {
    const data: Record<string, string | string[]> = {};
    for (const group of settingsGroups) {
      for (const f of group.fields) {
        const raw = String(body[f.key] ?? "").trim();
        if (f.required && !raw) throw new Error(`${f.label} is required`);
        if (f.max && raw.length > f.max) throw new Error(`${f.label} is too long (max ${f.max})`);
        if (f.type === "email" && raw && !EMAIL_RE.test(raw)) throw new Error(`${f.label} is not a valid email`);
        if ((f.type === "url" || f.type === "image") && raw && !/^(https?:\/\/|\/)/i.test(raw)) {
          throw new Error(`${f.label} must start with https:// or /`);
        }
        data[f.key] = f.type === "lines" ? linesToArray(raw) : raw;
      }
    }
    await query("INSERT INTO settings (id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)", [JSON.stringify(data)]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 400, (e as Error).message);
  }
});

/* ── password ── */

adminRoutes.post("/admin/password", async (req, res) => {
  if (!rateLimit(`pw:${clientIp(req)}`, 5, 15 * 60 * 1000)) return fail(res, 429, "Too many attempts. Try again in 15 minutes.");
  const { current = "", next = "", confirm = "" } = (req.body ?? {}) as Record<string, string>;
  if (!isDbConfigured()) return fail(res, 400, "Connect a database first — the new password is saved there.");
  if (!(await checkPassword(String(current)))) return res.status(400).json({ ok: false, error: "Your current password is not correct.", field: "current" });
  const n = String(next);
  if (n.length < 10) return res.status(400).json({ ok: false, error: "Use at least 10 characters for the new password.", field: "next" });
  if (n.length > 128) return res.status(400).json({ ok: false, error: "That password is too long (max 128 characters).", field: "next" });
  if (!/[a-zA-Z]/.test(n) || !/\d/.test(n)) return res.status(400).json({ ok: false, error: "Use both letters and numbers in the new password.", field: "next" });
  if (n === current) return res.status(400).json({ ok: false, error: "The new password must be different from the current one.", field: "next" });
  if (n !== confirm) return res.status(400).json({ ok: false, error: "The two new passwords don't match.", field: "confirm" });
  try {
    await query(adminAuthTable);
    await query(
      `INSERT INTO admin_auth (id, password_hash, session_version) VALUES (1, ?, 1)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), session_version = session_version + 1`,
      [await hashPassword(n)],
    );
  } catch (e) {
    return fail(res, 500, `Could not save the new password: ${(e as Error).message}`);
  }
  // a fresh token keeps the current browser signed in with the new session version
  res.json({ ok: true, token: await signToken(), maxAge: TOKEN_MAX_AGE });
});

/* ── generic content (projects, posts, tools…) ── */

function contentResource(key: string) {
  const r = getResource(key);
  return r && isContentTable(r.table) ? r : null;
}

adminRoutes.get("/admin/resources/:key", async (req, res) => {
  const r = contentResource(req.params.key);
  if (!r) return fail(res, 404, "Unknown content type");
  try {
    await ensureSchema();
    res.json({ rows: await query(`SELECT * FROM \`${r.table}\` ORDER BY sort_order ASC, id ASC`) });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

adminRoutes.get("/admin/resources/:key/:id", async (req, res) => {
  const r = contentResource(req.params.key);
  const id = Number(req.params.id);
  if (!r || !Number.isInteger(id) || id <= 0) return fail(res, 404, "Not found");
  try {
    const rows = await query(`SELECT * FROM \`${r.table}\` WHERE id = ?`, [id]);
    if (!rows[0]) return fail(res, 404, "Not found");
    res.json({ row: rows[0] });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

/** Validates the form values (strings, as typed in the admin) into database values. */
function toRowValues(r: NonNullable<ReturnType<typeof contentResource>>, body: Record<string, unknown>) {
  const values: Record<string, unknown> = {};
  for (const f of r.fields) {
    const raw = String(body[f.name] ?? "").trim();
    if (f.required && !raw) throw new Error(`${f.label} is required`);
    if (f.max && f.type !== "number" && raw.length > f.max) throw new Error(`${f.label} is too long`);
    if (f.name === "link" && raw && !/^https?:\/\//i.test(raw)) throw new Error(`${f.label} must start with https://`);
    switch (f.type) {
      case "number": {
        let n = raw === "" ? 0 : Number(raw);
        if (!Number.isFinite(n)) throw new Error(`${f.label} must be a number`);
        if (f.min != null) n = Math.max(f.min, n);
        if (f.max != null) n = Math.min(f.max, n);
        values[f.name] = Math.round(n);
        break;
      }
      case "select":
        if (!f.options?.includes(raw)) throw new Error(`${f.label} has an invalid value`);
        values[f.name] = raw;
        break;
      case "image":
        if (raw && !/^(https?:\/\/|\/)/i.test(raw)) throw new Error(`${f.label} must be an uploaded image or a link starting with https:// or /`);
        values[f.name] = raw;
        break;
      case "color":
        if (!/^#[0-9a-f]{6}$/i.test(raw)) throw new Error(`${f.label} must be a colour like #3B82F6`);
        values[f.name] = raw.toUpperCase();
        break;
      case "lines":
        values[f.name] = JSON.stringify(linesToArray(raw));
        break;
      case "blocks":
        values[f.name] = JSON.stringify(textToBlocks(raw));
        break;
      default:
        values[f.name] = raw === "" && f.name.endsWith("_url") ? null : raw;
    }
  }
  if (r.key === "posts") values.slug = slugify(String(values.slug || values.title)) || `post-${Date.now()}`;
  return values;
}

const friendly = (msg: string) => (/Duplicate entry/i.test(msg) ? "Another item already uses that slug — choose a different one." : msg);

adminRoutes.post("/admin/resources/:key", async (req, res) => {
  const r = contentResource(req.params.key);
  if (!r) return fail(res, 404, "Unknown content type");
  try {
    const values = toRowValues(r, req.body ?? {});
    const cols = Object.keys(values);
    await query(
      `INSERT INTO \`${r.table}\` (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      cols.map((c) => values[c]),
    );
    res.json({ ok: true });
  } catch (e) {
    fail(res, 400, friendly((e as Error).message));
  }
});

adminRoutes.put("/admin/resources/:key/:id", async (req, res) => {
  const r = contentResource(req.params.key);
  const id = Number(req.params.id);
  if (!r || !Number.isInteger(id) || id <= 0) return fail(res, 404, "Not found");
  try {
    const values = toRowValues(r, req.body ?? {});
    const cols = Object.keys(values);
    await query(`UPDATE \`${r.table}\` SET ${cols.map((c) => `\`${c}\` = ?`).join(", ")} WHERE id = ?`, [...cols.map((c) => values[c]), id]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 400, friendly((e as Error).message));
  }
});

adminRoutes.delete("/admin/resources/:key/:id", async (req, res) => {
  const r = contentResource(req.params.key);
  if (!r) return fail(res, 404, "Unknown content type");
  try {
    await query(`DELETE FROM \`${r.table}\` WHERE id = ?`, [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

/** New order for a list (ids in display order). */
adminRoutes.post("/admin/resources/:key/reorder", async (req, res) => {
  const r = contentResource(req.params.key);
  if (!r) return fail(res, 404, "Unknown content type");
  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter((n: number) => Number.isInteger(n) && n > 0);
  if (ids.length === 0 || ids.length > 500) return fail(res, 400, "Nothing to reorder");
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < ids.length; i++) await conn.query(`UPDATE \`${r.table}\` SET sort_order = ? WHERE id = ?`, [(i + 1) * 10, ids[i]]);
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    fail(res, 500, (e as Error).message);
  } finally {
    conn.release();
  }
});

/** Show or hide one item on the website without deleting it. */
adminRoutes.patch("/admin/resources/:key/:id/visible", async (req, res) => {
  const r = contentResource(req.params.key);
  if (!r) return fail(res, 404, "Unknown content type");
  try {
    await ensureSchema();
    await query(`UPDATE \`${r.table}\` SET visible = ? WHERE id = ?`, [req.body?.visible ? 1 : 0, Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

/* ── messages ── */

adminRoutes.get("/admin/messages", async (_req, res) => {
  try {
    res.json({ rows: await query("SELECT * FROM messages ORDER BY created_at DESC LIMIT 200") });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

adminRoutes.patch("/admin/messages/:id", async (req, res) => {
  try {
    await query("UPDATE messages SET is_read = ? WHERE id = ?", [req.body?.read ? 1 : 0, Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

adminRoutes.delete("/admin/messages/:id", async (req, res) => {
  try {
    await query("DELETE FROM messages WHERE id = ?", [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});

/* ── image uploads (raw bytes; the frontend forwards the file) ── */

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB (the admin shrinks big photos before sending)

/** Recognises the image type from the first bytes (the browser's label is not trusted). SVG is refused. */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /avif|avis/.test(ascii(8, 12))) return "image/avif";
  return null;
}

adminRoutes.post("/admin/uploads", express.raw({ type: () => true, limit: MAX_BYTES + 1024 }), async (req, res) => {
  if (!isDbConfigured()) return fail(res, 400, "Connect a database first.");
  if (!rateLimit("upload", 60, 10 * 60 * 1000)) return fail(res, 429, "Too many uploads — wait a few minutes.");
  const bytes = Buffer.isBuffer(req.body) ? new Uint8Array(req.body) : new Uint8Array();
  if (bytes.length === 0) return fail(res, 400, "Choose an image to upload.");
  if (bytes.length > MAX_BYTES) return fail(res, 413, "That image is larger than 3 MB.");
  const mime = sniff(bytes);
  if (!mime) return fail(res, 415, "Use a JPG, PNG, WebP, GIF or AVIF image.");
  const name = decodeURIComponent(req.get("x-file-name") ?? "image").slice(0, 200);
  try {
    await ensureSchema();
    const result = (await query("INSERT INTO uploads (mime, name, size, data) VALUES (?, ?, ?, ?)", [
      mime, name, bytes.length, Buffer.from(bytes),
    ])) as unknown as { insertId: number };
    // the frontend serves images from its own /api/uploads/… address (it relays to this backend)
    res.json({ url: `/api/uploads/${result.insertId}`, size: bytes.length });
  } catch (e) {
    fail(res, 500, (e as Error).message);
  }
});
