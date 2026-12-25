"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getPool, isDbConfigured, query } from "@/lib/db";
import { adminAuthTable, contentTables, schemaStatements } from "@/lib/schema";
import { hashPassword } from "@/lib/password";
import { checkPassword, createSession, deleteSession, isAdminConfigured, requireAdmin } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { flash } from "@/lib/flash";
import { getResource, linesToArray, slugify, textToBlocks } from "@/lib/resources";
import { starterRows } from "@/lib/seed";
import { ensureSchema } from "@/lib/migrate";
import { defaultSettings, settingsGroups } from "@/lib/settings";

/* ── auth ── */

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  if (!isAdminConfigured()) return { error: "Admin is not configured. Set ADMIN_PASSWORD (in .env.local, or in Vercel → Settings → Environment Variables)." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!rateLimit(`login:${ip}`, 5, 15 * 60 * 1000)) return { error: "Too many attempts. Try again in 15 minutes." };

  const password = String(formData.get("password") ?? "");
  if (!(await checkPassword(password))) return { error: "Wrong password." };
  await createSession();
  await flash("success", "Welcome back!", "You're signed in to your portfolio admin.");
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  await flash("info", "Signed out", "See you next time.");
  redirect("/admin/login");
}

/* ── password ── */

export type PasswordState = { ok?: boolean; error?: string; field?: "current" | "next" | "confirm" } | undefined;

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  await requireAdmin();
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!rateLimit(`pw:${ip}`, 5, 15 * 60 * 1000)) return { error: "Too many attempts. Try again in 15 minutes." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!isDbConfigured()) return { error: "Connect a database first — the new password is saved there." };
  if (!(await checkPassword(current))) return { error: "Your current password is not correct.", field: "current" };
  if (next.length < 10) return { error: "Use at least 10 characters for the new password.", field: "next" };
  if (next.length > 128) return { error: "That password is too long (max 128 characters).", field: "next" };
  if (!/[a-zA-Z]/.test(next) || !/\d/.test(next)) return { error: "Use both letters and numbers in the new password.", field: "next" };
  if (next === current) return { error: "The new password must be different from the current one.", field: "next" };
  if (next !== confirm) return { error: "The two new passwords don't match.", field: "confirm" };

  try {
    await query(adminAuthTable);
    const hash = await hashPassword(next);
    await query(
      `INSERT INTO admin_auth (id, password_hash, session_version) VALUES (1, ?, 1)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), session_version = session_version + 1`,
      [hash],
    );
  } catch (e) {
    return { error: `Could not save the new password: ${(e as Error).message}` };
  }
  await createSession(); // keep this browser signed in with the new session version
  revalidatePath("/admin/password");
  return { ok: true };
}

/* ── database setup ── */

/** Refreshes the public site (layout too, since settings live there) and the admin. */
function refreshSite(adminPath = "/admin") {
  revalidatePath("/", "layout");
  revalidatePath(adminPath);
}

/** Fills every content table that is still empty with the built-in content. */
async function seedEmptyTables() {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    for (const [table, rows] of Object.entries(starterRows())) {
      if (!(contentTables as readonly string[]).includes(table) || rows.length === 0) continue;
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
export async function setupDatabase() {
  await requireAdmin();
  try {
    if (!isDbConfigured()) throw new Error("DATABASE_URL is not set");
    for (const sql of schemaStatements) await query(sql);
    await ensureSchema(true);
    await seedEmptyTables();
    await flash("success", "Database is ready", "Tables created and your current content copied in.");
  } catch (e) {
    await flash("error", "Setup failed", (e as Error).message);
  }
  refreshSite();
}

/** Copies the built-in content into every content table that is still empty. */
export async function loadStarterContent() {
  await requireAdmin();
  try {
    await seedEmptyTables();
    await flash("success", "Starter content loaded");
  } catch (e) {
    await flash("error", "Could not load content", (e as Error).message);
  }
  refreshSite();
}

/* ── site settings ── */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  try {
    const data: Record<string, string | string[]> = {};
    for (const group of settingsGroups) {
      for (const f of group.fields) {
        const raw = String(formData.get(f.key) ?? "").trim();
        if (f.required && !raw) throw new Error(`${f.label} is required`);
        if (f.max && raw.length > f.max) throw new Error(`${f.label} is too long (max ${f.max})`);
        if (f.type === "email" && raw && !EMAIL_RE.test(raw)) throw new Error(`${f.label} is not a valid email`);
        if ((f.type === "url" || f.type === "image") && raw && !/^(https?:\/\/|\/)/i.test(raw)) {
          throw new Error(`${f.label} must start with https:// or /`);
        }
        data[f.key] = f.type === "lines" ? linesToArray(raw) : raw;
      }
    }
    await query(
      "INSERT INTO settings (id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
      [JSON.stringify(data)],
    );
  } catch (e) {
    await flash("error", "Settings not saved", (e as Error).message);
    refreshSite("/admin/settings");
    return;
  }
  await flash("success", "Settings saved", "The website is updated.");
  refreshSite("/admin/settings");
  redirect("/admin/settings");
}

/* ── generic content CRUD ── */

export async function saveItem(resourceKey: string, formData: FormData) {
  await requireAdmin();
  const res = getResource(resourceKey);
  if (!res || !(contentTables as readonly string[]).includes(res.table)) throw new Error("Unknown content type");

  const id = Number(formData.get("id") || 0);
  try {
  const values: Record<string, unknown> = {};
  for (const f of res.fields) {
    const raw = String(formData.get(f.name) ?? "").trim();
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
        values[f.name] = raw === "" && (f.name.endsWith("_url")) ? null : raw;
    }
  }
  if (res.key === "posts") values.slug = slugify(String(values.slug || values.title)) || `post-${Date.now()}`;

  const cols = Object.keys(values);
  if (id > 0) {
    await query(`UPDATE \`${res.table}\` SET ${cols.map((c) => `\`${c}\` = ?`).join(", ")} WHERE id = ?`, [...cols.map((c) => values[c]), id]);
  } else {
    await query(
      `INSERT INTO \`${res.table}\` (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      cols.map((c) => values[c]),
    );
  }
  } catch (e) {
    const msg = (e as Error).message;
    await flash(
      "error",
      `${res.singular[0].toUpperCase()}${res.singular.slice(1)} not saved`,
      /Duplicate entry/i.test(msg) ? "Another item already uses that slug — choose a different one." : msg,
    );
    refreshSite(`/admin/${res.key}`);
    return;
  }
  await flash("success", id > 0 ? "Changes saved" : `${res.singular[0].toUpperCase()}${res.singular.slice(1)} created`, "The website is updated.");
  refreshSite(`/admin/${res.key}`);
  redirect(`/admin/${res.key}`);
}

export async function deleteItem(resourceKey: string, id: number) {
  await requireAdmin();
  const res = getResource(resourceKey);
  if (!res || !(contentTables as readonly string[]).includes(res.table)) throw new Error("Unknown content type");
  try {
    await query(`DELETE FROM \`${res.table}\` WHERE id = ?`, [Number(id)]);
    await flash("success", `${res.singular[0].toUpperCase()}${res.singular.slice(1)} deleted`, "Removed from the website.");
  } catch (e) {
    await flash("error", "Could not delete", (e as Error).message);
  }
  refreshSite(`/admin/${res.key}`);
}

export type ListResult = { ok: boolean; error?: string };

function contentResource(resourceKey: string) {
  const res = getResource(resourceKey);
  if (!res || !(contentTables as readonly string[]).includes(res.table)) throw new Error("Unknown content type");
  return res;
}

/** Saves a new order for a list (ids in the order they should appear). */
export async function reorderItems(resourceKey: string, ids: number[]): Promise<ListResult> {
  await requireAdmin();
  const res = contentResource(resourceKey);
  const clean = ids.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (clean.length === 0 || clean.length > 500) return { ok: false, error: "Nothing to reorder" };
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < clean.length; i++) {
      await conn.query(`UPDATE \`${res.table}\` SET sort_order = ? WHERE id = ?`, [(i + 1) * 10, clean[i]]);
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    return { ok: false, error: (e as Error).message };
  } finally {
    conn.release();
  }
  refreshSite(`/admin/${res.key}`);
  return { ok: true };
}

/** Shows or hides one item on the website without deleting it. */
export async function setItemVisible(resourceKey: string, id: number, visible: boolean): Promise<ListResult> {
  await requireAdmin();
  const res = contentResource(resourceKey);
  try {
    await ensureSchema();
    await query(`UPDATE \`${res.table}\` SET visible = ? WHERE id = ?`, [visible ? 1 : 0, Number(id)]);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  refreshSite(`/admin/${res.key}`);
  return { ok: true };
}

/* ── messages ── */

export async function setMessageRead(id: number, read: boolean) {
  await requireAdmin();
  await query("UPDATE messages SET is_read = ? WHERE id = ?", [read ? 1 : 0, Number(id)]);
  await flash("success", read ? "Marked as read" : "Marked as unread");
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await query("DELETE FROM messages WHERE id = ?", [Number(id)]);
  await flash("success", "Message deleted");
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
