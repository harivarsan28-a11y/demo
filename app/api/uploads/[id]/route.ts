import { isDbConfigured, query } from "@/lib/db";

/** Serves an image uploaded from the admin. Uploads never change, so browsers may cache them for a year. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!isDbConfigured() || !Number.isInteger(n) || n <= 0) return new Response("Not found", { status: 404 });
  try {
    const rows = await query<{ mime: string; data: Buffer }>("SELECT mime, data FROM uploads WHERE id = ?", [n]);
    const row = rows[0];
    if (!row) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(row.data), {
      headers: {
        "Content-Type": row.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
