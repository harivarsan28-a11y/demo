import type { Request } from "express";

/**
 * The visitor's IP. Requests normally come through the frontend, which passes the
 * original visitor IP in `x-client-ip`; direct calls fall back to the connection IP.
 */
export function clientIp(req: Request): string {
  const fwd = req.get("x-client-ip") || (req.get("x-forwarded-for") ?? "").split(",")[0];
  return (fwd || req.ip || "unknown").trim().slice(0, 64);
}
