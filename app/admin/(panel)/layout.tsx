import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/session";
import { resourceGroups, resources } from "@/lib/resources";
import { getSettings } from "@/lib/content";
import { isDbConfigured, query } from "@/lib/db";
import AdminNav, { type NavSection } from "@/components/admin/AdminNav";
import { logout } from "../actions";
import FlashToaster from "@/components/admin/FlashToaster";
import "../admin.css";
import LogoMark from "@/components/LogoMark";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

async function unreadCount() {
  if (!isDbConfigured()) return 0;
  try {
    return Number((await query<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"))[0].n);
  } catch {
    return 0;
  }
}

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [s, unread] = await Promise.all([getSettings(), unreadCount()]);
  const sections: NavSection[] = [
    { title: "Overview", links: [{ href: "/admin", label: "Dashboard" }, { href: "/admin/messages", label: "Messages" }] },
    { title: "Site", links: [{ href: "/admin/settings", label: "Profile & settings" }, { href: "/admin/password", label: "Password & security" }] },
    ...resourceGroups.map((g) => ({
      title: g,
      links: resources.filter((r) => r.group === g).map((r) => ({ href: `/admin/${r.key}`, label: r.label })),
    })),
  ];

  return (
    <div className="adm lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="adm-side lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto px-4 py-5 lg:py-7 flex flex-wrap lg:flex-nowrap lg:flex-col items-center lg:items-stretch justify-between gap-y-2">
        <Link href="/admin" className="group flex items-center gap-3 px-1">
          <LogoMark initials={s.shortName} size={40} />
          <span>
            <span className="block font-bold text-slate-900 leading-none">Portfolio admin</span>
            <span className="mt-1 block text-xs text-slate-500">{s.shortName}</span>
          </span>
        </Link>
        <AdminNav sections={sections} unread={unread} />
        <div className="hidden lg:block mt-auto pt-8">
          <div className="rounded-2xl border border-[var(--adm-line)] bg-gradient-to-br from-blue-50 to-sky-50 p-3">
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-sky-400 text-xs font-bold text-white">
                {s.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{s.fullName}</p>
                <p className="truncate text-xs text-slate-500">Administrator</p>
              </div>
            </div>
            <form action={logout} className="mt-3">
              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white border border-[var(--adm-line)] px-3 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:text-blue-700 cursor-pointer">
                <LogOut size={14} /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-[var(--adm-line)] bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 md:px-10 py-3.5">
            <p className="text-sm text-slate-500">
              Signed in as <span className="font-semibold text-slate-800">{s.shortName}</span>
            </p>
            <div className="flex items-center gap-2">
              <Link href="/" target="_blank" className="adm-btn-ghost">
                <ExternalLink size={14} /> View site
              </Link>
              <form action={logout} className="lg:hidden">
                <button className="adm-btn-ghost adm-icon-btn" aria-label="Sign out"><LogOut size={15} /></button>
              </form>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-5 md:px-10 py-8 md:py-10">{children}</main>
        <FlashToaster />
      </div>
    </div>
  );
}
