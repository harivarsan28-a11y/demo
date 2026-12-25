"use server";

import { headers } from "next/headers";
import { isDbConfigured, query } from "@/lib/db";
import { notifyNewMessage } from "@/lib/notify";
import { rateLimit } from "@/lib/rate-limit";

export type ContactResult =
  | { ok: true }
  | { ok: false; fallback: true } // backend not set up → the form opens the email app instead
  | { ok: false; error: string };

const TOPICS = ["Web design", "UI/UX design", "Development", "Redesign", "Something else"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function sendContactMessage(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
  elapsedMs?: number; // time between the form appearing and being sent
}): Promise<ContactResult> {
  const name = String(input.name ?? "").trim().slice(0, 120);
  const email = String(input.email ?? "").trim().slice(0, 200);
  const topic = TOPICS.includes(input.topic) ? input.topic : "Something else";
  const message = String(input.message ?? "").trim().slice(0, 5000);


  if (!name || !email || !message) return { ok: false, error: "Please fill in your name, email and message." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  // A real person needs a few seconds to fill in the form; instant submits are almost always bots.
  if (typeof input.elapsedMs === "number" && input.elapsedMs < 2500) {
    return { ok: false, error: "That was very quick! Please wait a moment and press send again." };
  }

  if (!isDbConfigured()) return { ok: false, fallback: true };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)) {
    return { ok: false, error: "Too many messages in a short time — please try again in a few minutes." };
  }

  try {
    await query("INSERT INTO messages (name, email, topic, message) VALUES (?, ?, ?, ?)", [name, email, topic, message]);
  } catch (err) {
    console.error("[contact] could not save message:", (err as Error).message);
    return { ok: false, fallback: true };
  }

  try {
    await notifyNewMessage({ name, email, topic, message });
  } catch (err) {
    console.error("[contact] notification failed:", (err as Error).message);
  }
  return { ok: true };
}
