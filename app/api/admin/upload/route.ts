import { isDbConfigured, query } from "@/lib/db";
import { ensureSchema } from "@/lib/migrate";
import { isAdmin } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB (the admin shrinks big photos before sending)

/** Recognises the image type from the file's first bytes (the browser's label is not trusted). SVG is refused. */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /avif|avis/.test(ascii(8, 12))) return "image/avif";
  return null;
}

/** Uploads one image from the admin and stores it in the database. Returns its address. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (!isDbConfigured()) return Response.json({ error: "Connect a database first." }, { status: 400 });
  if (!rateLimit("upload", 60, 10 * 60 * 1000)) return Response.json({ error: "Too many uploads — wait a few minutes." }, { status: 429 });

  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    return Response.json({ error: "The upload could not be read." }, { status: 400 });
  }
  if (!file || file.size === 0) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "That image is larger than 3 MB." }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return Response.json({ error: "Use a JPG, PNG, WebP, GIF or AVIF image." }, { status: 415 });

  try {
    await ensureSchema();
    const result = (await query("INSERT INTO uploads (mime, name, size, data) VALUES (?, ?, ?, ?)", [
      mime,
      file.name.slice(0, 200),
      bytes.length,
      Buffer.from(bytes),
    ])) as unknown as { insertId: number };
    return Response.json({ url: `/api/uploads/${result.insertId}`, size: bytes.length });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
