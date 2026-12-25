import { isDbConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Setup status for troubleshooting a deployment: yes/no only, never any values. */
export function GET() {
  return Response.json(
    {
      ok: true,
      environment: process.env.VERCEL_ENV ?? "local",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      adminPassword: Boolean(process.env.ADMIN_PASSWORD),
      sessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32),
      database: isDbConfigured(),
      emailAlerts: Boolean(process.env.RESEND_API_KEY),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
