import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "./api";

/** The backend's sign-in token is kept in this cookie (httpOnly: page scripts can't read it). */
const COOKIE = "admin_session";

export async function saveToken(token: string, maxAge: number) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

/** Is the admin set up on the backend? (null = backend unreachable) */
export async function adminStatus(): Promise<{ configured: boolean; database: boolean } | null> {
  try {
    return await api<{ configured: boolean; database: boolean }>("/auth/status", { timeoutMs: 10000 });
  } catch {
    return null;
  }
}

export async function isAdmin(): Promise<boolean> {
  const token = await getToken();
  if (!token) return false;
  try {
    return (await api<{ ok: boolean }>("/auth/me", { token })).ok;
  } catch {
    return false;
  }
}

/** Use at the top of every admin page and admin Server Action. Returns the token for backend calls. */
export async function requireAdmin(): Promise<string> {
  const token = await getToken();
  if (!token || !(await isAdmin())) redirect("/admin/login");
  return token;
}

/** Calls an admin endpoint; a rejected sign-in sends the browser back to the login page. */
export async function adminApi<T = Record<string, unknown>>(
  path: string,
  opts: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = await requireAdmin();
  try {
    return await api<T>(path, { ...opts, token, forwardClient: true });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login");
    throw e;
  }
}
