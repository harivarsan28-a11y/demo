"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import { adminApi, deleteSession, requireAdmin, saveToken } from "@/lib/session";
import { flash } from "@/lib/flash";
import { getResource } from "@/lib/resources";
import { settingsGroups } from "@/lib/settings";

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));
const cap = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;

/** Refreshes the public site (layout too, since settings live there) and the admin. */
function refreshSite(adminPath = "/admin") {
  revalidatePath("/", "layout");
  revalidatePath(adminPath);
}

/* ── auth ── */

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  try {
    const { token, maxAge } = await api<{ token: string; maxAge: number }>("/auth/login", {
      body: { password: String(formData.get("password") ?? "") },
      forwardClient: true,
    });
    await saveToken(token, maxAge);
  } catch (e) {
    return { error: msg(e) };
  }
  await flash("success", "Welcome back!", "You're signed in to your portfolio admin.");
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  await flash("info", "Signed out", "See you next time.");
  redirect("/admin/login");
}

/* ── password ── */

export type PasswordState = { ok?: boolean; error?: string; field?: "current" | "next" | "confirm" } | undefined;

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  await requireAdmin();
  try {
    const r = await adminApi<{ token: string; maxAge: number }>("/admin/password", {
      body: {
        current: String(formData.get("current") ?? ""),
        next: String(formData.get("next") ?? ""),
        confirm: String(formData.get("confirm") ?? ""),
      },
    });
    await saveToken(r.token, r.maxAge); // keep this browser signed in with the new session version
  } catch (e) {
    const field = e instanceof ApiError ? (e.data.field as "current" | "next" | "confirm" | undefined) : undefined;
    return { error: msg(e), field };
  }
  revalidatePath("/admin/password");
  return { ok: true };
}

/* ── database setup ── */

export async function setupDatabase() {
  try {
    await adminApi("/admin/setup", { body: {} });
    await flash("success", "Database is ready", "Tables created and your current content copied in.");
  } catch (e) {
    await flash("error", "Setup failed", msg(e));
  }
  refreshSite();
}

export async function loadStarterContent() {
  try {
    await adminApi("/admin/seed", { body: {} });
    await flash("success", "Starter content loaded");
  } catch (e) {
    await flash("error", "Could not load content", msg(e));
  }
  refreshSite();
}

/* ── site settings ── */

export async function saveSettings(formData: FormData) {
  const body: Record<string, string> = {};
  for (const group of settingsGroups) for (const f of group.fields) body[f.key] = String(formData.get(f.key) ?? "");
  try {
    await adminApi("/admin/settings", { method: "PUT", body });
  } catch (e) {
    await flash("error", "Settings not saved", msg(e));
    refreshSite("/admin/settings");
    return;
  }
  await flash("success", "Settings saved", "The website is updated.");
  refreshSite("/admin/settings");
  redirect("/admin/settings");
}

/* ── generic content CRUD ── */

export async function saveItem(resourceKey: string, formData: FormData) {
  const res = getResource(resourceKey);
  if (!res) throw new Error("Unknown content type");
  const id = Number(formData.get("id") || 0);
  const body: Record<string, string> = {};
  for (const f of res.fields) body[f.name] = String(formData.get(f.name) ?? "");
  try {
    if (id > 0) await adminApi(`/admin/resources/${res.key}/${id}`, { method: "PUT", body });
    else await adminApi(`/admin/resources/${res.key}`, { method: "POST", body });
  } catch (e) {
    await flash("error", `${cap(res.singular)} not saved`, msg(e));
    refreshSite(`/admin/${res.key}`);
    return;
  }
  await flash("success", id > 0 ? "Changes saved" : `${cap(res.singular)} created`, "The website is updated.");
  refreshSite(`/admin/${res.key}`);
  redirect(`/admin/${res.key}`);
}

export async function deleteItem(resourceKey: string, id: number) {
  const res = getResource(resourceKey);
  if (!res) throw new Error("Unknown content type");
  try {
    await adminApi(`/admin/resources/${res.key}/${Number(id)}`, { method: "DELETE" });
    await flash("success", `${cap(res.singular)} deleted`, "Removed from the website.");
  } catch (e) {
    await flash("error", "Could not delete", msg(e));
  }
  refreshSite(`/admin/${res.key}`);
}

export type ListResult = { ok: boolean; error?: string };

export async function reorderItems(resourceKey: string, ids: number[]): Promise<ListResult> {
  const res = getResource(resourceKey);
  if (!res) return { ok: false, error: "Unknown content type" };
  try {
    await adminApi(`/admin/resources/${res.key}/reorder`, { body: { ids } });
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
  refreshSite(`/admin/${res.key}`);
  return { ok: true };
}

export async function setItemVisible(resourceKey: string, id: number, visible: boolean): Promise<ListResult> {
  const res = getResource(resourceKey);
  if (!res) return { ok: false, error: "Unknown content type" };
  try {
    await adminApi(`/admin/resources/${res.key}/${Number(id)}/visible`, { method: "PATCH", body: { visible } });
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
  refreshSite(`/admin/${res.key}`);
  return { ok: true };
}

/* ── messages ── */

export async function setMessageRead(id: number, read: boolean) {
  try {
    await adminApi(`/admin/messages/${Number(id)}`, { method: "PATCH", body: { read } });
    await flash("success", read ? "Marked as read" : "Marked as unread");
  } catch (e) {
    await flash("error", "Could not update message", msg(e));
  }
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessage(id: number) {
  try {
    await adminApi(`/admin/messages/${Number(id)}`, { method: "DELETE" });
    await flash("success", "Message deleted");
  } catch (e) {
    await flash("error", "Could not delete message", msg(e));
  }
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
