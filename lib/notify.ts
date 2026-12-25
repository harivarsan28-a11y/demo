import "server-only";

/**
 * Emails you about a new contact message using Resend (https://resend.com, free tier).
 * Does nothing unless RESEND_API_KEY and CONTACT_NOTIFY_EMAIL are set.
 */
export async function notifyNewMessage(msg: { name: string; email: string; topic: string; message: string }) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  if (!key || !to) return { sent: false, reason: "not-configured" as const };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: msg.email,
      subject: `New message: ${msg.topic || "Contact"} — ${msg.name}`,
      text: `${msg.message}\n\n— ${msg.name} <${msg.email}>\nTopic: ${msg.topic}`,
    }),
  });
  if (!res.ok) {
    console.error("[notify] Resend error", res.status, await res.text().catch(() => ""));
    return { sent: false, reason: "error" as const };
  }
  return { sent: true as const };
}
