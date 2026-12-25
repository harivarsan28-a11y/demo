import "server-only";
import { headers } from "next/headers";

/**
 * Address of the backend API. Set BACKEND_URL (e.g. https://portfolio-api.onrender.com);
 * on your computer it defaults to http://localhost:4000.
 */
export const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");
export const isBackendSet = () => Boolean(process.env.BACKEND_URL) || process.env.NODE_ENV !== "production";

export class ApiError extends Error {
  constructor(message: string, public status: number, public data: Record<string, unknown> = {}) {
    super(message);
  }
}

/** The visitor's IP and browser, passed on so the backend can rate-limit and count visits fairly. */
export async function clientHeaders(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "";
    return {
      ...(ip ? { "x-client-ip": ip } : {}),
      ...(h.get("user-agent") ? { "x-client-ua": h.get("user-agent")! } : {}),
      ...(h.get("host") ? { "x-site-host": h.get("host")! } : {}),
    };
  } catch {
    return {}; // called outside a request (e.g. while building)
  }
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string;
  /** seconds to cache (public content); omit for always-fresh admin data */
  revalidate?: number;
  timeoutMs?: number;
  forwardClient?: boolean;
}

/** Calls the backend and returns its JSON. Throws ApiError on failure. */
export async function api<T = Record<string, unknown>>(path: string, opts: ApiOptions = {}): Promise<T> {
  const init: RequestInit & { next?: { revalidate: number } } = {
    method: opts.method ?? (opts.body === undefined ? "GET" : "POST"),
    headers: {
      Accept: "application/json",
      ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      ...(opts.forwardClient ? await clientHeaders() : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
  };
  if (opts.revalidate !== undefined) init.next = { revalidate: opts.revalidate };
  else init.cache = "no-store";

  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}${path}`, init);
  } catch (e) {
    const reason = (e as Error).name === "TimeoutError" ? "took too long to answer" : "could not be reached";
    throw new ApiError(`The backend server ${reason}. Check BACKEND_URL and that the backend is running.`, 0);
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ApiError(String(data.error ?? `Backend error (${res.status})`), res.status, data);
  return data as T;
}
