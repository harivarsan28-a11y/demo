import { createHash } from "node:crypto";
import { isDbConfigured, query } from "@/lib/db";
import { ensureSchema } from "@/lib/migrate";
import { isAdmin } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp|telegram/i;

/**
 * Counts one page view. Privacy: no IP address or cookie is stored — only an
 * anonymous id that changes every day, so a visitor can't be followed over time.
 * Your own visits while signed in to the admin, and bots, are not counted.
 */
export async function POST(request: Request) {
  if (!isDbConfigured()) return new Response(null, { status: 204 });
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOTS.test(ua)) return new Response(null, { status: 204 });
  if (await isAdmin()) return new Response(null, { status: 204 });

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
  if (!rateLimit(`track:${ip}`, 60, 10 * 60 * 1000)) return new Response(null, { status: 204 });

  let body: { path?: unknown; ref?: unknown } = {};
  try {
    body = JSON.parse(await request.text());
  } catch {
    /* empty or invalid body: still count the visit */
  }
  const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : "/";

  // Only keep the referring site's name, and only when it's another site
  let referrer = "";
  if (typeof body.ref === "string" && body.ref) {
    try {
      const host = new URL(body.ref).hostname.replace(/^www\./, "");
      const self = (request.headers.get("host") ?? "").split(":")[0].replace(/^www\./, "");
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
  return new Response(null, { status: 204 });
}
