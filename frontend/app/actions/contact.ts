"use server";

import { api, ApiError } from "@/lib/api";

export type ContactResult =
  | { ok: true }
  | { ok: false; fallback: true } // backend not set up → the form opens the email app instead
  | { ok: false; error: string };

/** Sends the contact form to the backend, which saves it and emails you. */
export async function sendContactMessage(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
  elapsedMs?: number; // time between the form appearing and being sent
}): Promise<ContactResult> {
  try {
    return await api<ContactResult>("/contact", { body: input, forwardClient: true });
  } catch (e) {
    if (e instanceof ApiError && e.status >= 400 && e.status < 500) return { ok: false, error: e.message };
    console.error("[contact] backend unavailable:", (e as Error).message);
    return { ok: false, fallback: true };
  }
}
