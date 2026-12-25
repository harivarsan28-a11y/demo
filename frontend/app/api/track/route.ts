import { BACKEND_URL } from "@/lib/api";
import { getToken } from "@/lib/session";

/** Passes a page view to the backend (which counts it anonymously). */
export async function POST(request: Request) {
  const token = await getToken(); // signed-in admin visits are not counted
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "";
  try {
    await fetch(`${BACKEND_URL}/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(ip ? { "x-client-ip": ip } : {}),
        "x-client-ua": request.headers.get("user-agent") ?? "",
        "x-site-host": request.headers.get("host") ?? "",
      },
      body: await request.text(),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    /* stats are best-effort */
  }
  return new Response(null, { status: 204 });
}
