import { BACKEND_URL } from "@/lib/api";
import { getToken } from "@/lib/session";

const MAX_BYTES = 3 * 1024 * 1024;

/** Receives an image from the admin and passes it to the backend, which stores it. */
export async function POST(request: Request) {
  const token = await getToken();
  if (!token) return Response.json({ error: "Please sign in again." }, { status: 401 });

  let file: File | null = null;
  try {
    const f = (await request.formData()).get("file");
    file = f instanceof File ? f : null;
  } catch {
    return Response.json({ error: "The upload could not be read." }, { status: 400 });
  }
  if (!file || file.size === 0) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "That image is larger than 3 MB." }, { status: 413 });

  try {
    const r = await fetch(`${BACKEND_URL}/admin/uploads`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/octet-stream",
        "X-File-Name": encodeURIComponent(file.name),
      },
      body: new Uint8Array(await file.arrayBuffer()),
      signal: AbortSignal.timeout(30000),
    });
    const data = await r.json().catch(() => ({ error: "The backend gave an unexpected answer." }));
    return Response.json(data, { status: r.status });
  } catch {
    return Response.json({ error: "The backend server could not be reached." }, { status: 502 });
  }
}
