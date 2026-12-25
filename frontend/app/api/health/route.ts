import { BACKEND_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Setup status of the frontend and the backend it talks to (yes/no only, never values). */
export async function GET() {
  let backend: Record<string, unknown> = { reachable: false };
  try {
    const r = await fetch(`${BACKEND_URL}/health`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    backend = { reachable: r.ok, ...(await r.json().catch(() => ({}))) };
  } catch {
    /* unreachable */
  }
  return Response.json(
    {
      ok: true,
      service: "frontend",
      environment: process.env.VERCEL_ENV ?? "local",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      backendUrlSet: Boolean(process.env.BACKEND_URL),
      backend,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
