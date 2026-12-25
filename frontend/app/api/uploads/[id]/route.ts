import { BACKEND_URL } from "@/lib/api";

/** Serves an uploaded image by relaying it from the backend (keeps image links on this site). */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const r = await fetch(`${BACKEND_URL}/uploads/${id}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return new Response("Not found", { status: 404 });
    return new Response(r.body, {
      headers: {
        "Content-Type": r.headers.get("content-type") ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
