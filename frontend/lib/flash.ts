import "server-only";
import { cookies } from "next/headers";

export type FlashKind = "success" | "error" | "info";
export interface Flash {
  id: string;
  kind: FlashKind;
  title: string;
  text?: string;
}

const NAME = "flash";

/** Queues a notification for the next admin page render (used by server actions). */
export async function flash(kind: FlashKind, title: string, text?: string) {
  const value: Flash = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kind, title, text };
  (await cookies()).set(NAME, encodeURIComponent(JSON.stringify(value)), {
    path: "/",
    maxAge: 30,
    sameSite: "lax",
    httpOnly: false, // the browser reads and clears it once shown
  });
}

/** Reads the pending notification, if any (rendered by <FlashToaster />). */
export async function readFlash(): Promise<Flash | null> {
  const raw = (await cookies()).get(NAME)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Flash;
    return v && typeof v.title === "string" ? v : null;
  } catch {
    return null;
  }
}
