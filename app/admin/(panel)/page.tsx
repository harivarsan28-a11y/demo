import Link from "next/link";
import {
  ArrowRight, Award, BellRing, Briefcase, Database, FileText, FolderKanban, GraduationCap, Inbox, Layers, ListOrdered,
  MailOpen, MessageSquareQuote, Plus, Sparkles, Tag, UserCog, Wrench, type LucideIcon,
} from "lucide-react";
import { isDbConfigured, query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { resources } from "@/lib/resources";
import { getSettings } from "@/lib/content";
import { loadStarterContent, setupDatabase } from "../actions";
import CountUp from "@/components/admin/CountUp";
import Spotlight from "@/components/admin/Spotlight";
import VisitorsPanel from "@/components/admin/VisitorsPanel";
import { getVisitorStats } from "@/lib/stats";
import { ensureSchema } from "@/lib/migrate";

export const dynamic = "force-dynamic";

const tileIcon: Record<string, LucideIcon> = {
  projects: FolderKanban, tools: Wrench, timeline: Briefcase, skills: GraduationCap, certifications: Award,
  services: Layers, plans: Tag, process: ListOrdered, posts: FileText, testimonials: MessageSquareQuote,
};

async function tableCounts() {
  const tables = ["messages", "settings", ...resources.map((r) => r.table)];
  const out: Record<string, number | null> = {};
  const hidden: Record<string, number> = {};
  for (const t of tables) {
    try {
      const rows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM \`${t}\``);
      out[t] = Number(rows[0].n);
    } catch {
      out[t] = null; // table missing
      continue;
    }
    if (resources.some((r) => r.table === t)) {
      try {
        const h = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM \`${t}\` WHERE visible = 0`);
        hidden[t] = Number(h[0].n);
      } catch {
        hidden[t] = 0;
      }
    }
  }
  return { out, hidden };
}

interface MsgRow { id: number; name: string; topic: string; message: string; is_read: number; created_at: Date }

export default async function AdminDashboard() {
  await requireAdmin();
  const s = await getSettings();
  const dbOk = isDbConfigured();
  let counts: Record<string, number | null> = {};
  let hiddenCounts: Record<string, number> = {};
  let dbError = "";
  if (dbOk) {
    try {
      await query("SELECT 1");
      await ensureSchema().catch(() => {});
      const c = await tableCounts();
      counts = c.out;
      hiddenCounts = c.hidden;
    } catch (e) {
      dbError = (e as Error).message;
    }
  }
  const ready = dbOk && !dbError;
  const tablesMissing = ready && Object.values(counts).some((n) => n === null);
  const contentEmpty = ready && !tablesMissing && resources.every((r) => counts[r.table] === 0);
  let unread = 0;
  let recent: MsgRow[] = [];
  if (ready && !tablesMissing) {
    unread = Number((await query<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"))[0].n);
    recent = await query<MsgRow>("SELECT id, name, topic, message, is_read, created_at FROM messages ORDER BY created_at DESC LIMIT 5");
  }
  const emailOn = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_EMAIL);
  const totalItems = resources.reduce((sum, r) => sum + (counts[r.table] ?? 0) - (hiddenCounts[r.table] ?? 0), 0);
  const stats = ready ? await getVisitorStats() : null;
  const metrics = [
    { label: "Messages", value: counts.messages ?? 0, icon: Inbox, href: "/admin/messages", badge: unread ? `${unread} new` : "" },
    { label: "Unread", value: unread, icon: MailOpen, href: "/admin/messages", badge: "" },
    { label: "Projects", value: counts.projects ?? 0, icon: FolderKanban, href: "/admin/projects", badge: "" },
    { label: "Items on site", value: totalItems, icon: Sparkles, href: "/admin", badge: "" },
  ];
  const maxMetric = Math.max(1, ...metrics.map((m) => m.value));
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="adm-hero adm-in rounded-3xl p-7 md:p-9 text-white">
        <span aria-hidden className="adm-hero__orb w-72 h-72 -left-20 -bottom-32 bg-sky-300/30" />
        <span aria-hidden className="adm-hero__orb w-56 h-56 right-40 -top-24 bg-white/15" style={{ animationDelay: "-5s" }} />
        <span aria-hidden className="adm-hero__ring" />
        <span aria-hidden className="adm-hero__shine" />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-sm text-white/75">{greet},</p>
            <h1 className="mt-1 text-3xl md:text-4xl font-bold tracking-tight">{s.shortName} 👋</h1>
            <p className="mt-2 max-w-lg text-sm text-white/80">
              {unread > 0
                ? `You have ${unread} unread message${unread === 1 ? "" : "s"} waiting.`
                : "Everything is up to date. Here's an overview of your portfolio."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/projects/new" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-lg hover:-translate-y-0.5 transition">
              <Plus size={16} /> New project
            </Link>
            <Link href="/admin/posts/new" className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm font-semibold backdrop-blur hover:bg-white/25 transition">
              <Plus size={16} /> New post
            </Link>
          </div>
        </div>
      </section>

      {/* Key metrics */}
      {ready && !tablesMissing && (
        <Spotlight className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((m, i) => (
            <Link
              key={m.label}
              href={m.href}
              data-spot
              className="adm-card adm-metric adm-in p-5"
              style={{ animationDelay: `${120 + i * 90}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="adm-metric__icon grid place-items-center w-11 h-11 rounded-2xl"><m.icon size={19} /></span>
                {m.badge && <span className="adm-badge bg-blue-50 text-blue-700">{m.badge}</span>}
              </div>
              <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900">
                <CountUp to={m.value} delay={200 + i * 90} />
              </p>
              <p className="mt-0.5 text-sm text-slate-500">{m.label}</p>
              <div className="adm-metric__bar mt-4">
                <span style={{ width: `${Math.max(6, (m.value / maxMetric) * 100)}%`, animationDelay: `${300 + i * 90}ms` }} />
              </div>
            </Link>
          ))}
        </Spotlight>
      )}

      {/* Status */}
      <section className="grid sm:grid-cols-3 gap-4">
        <Status i={0} icon={Database} ok={ready} label="Database" text={!dbOk ? "Not connected" : dbError ? "Cannot connect" : "Connected"} />
        <Status i={1} icon={Layers} ok={ready && !tablesMissing} label="Tables" text={tablesMissing ? "Not created yet" : ready ? "Ready" : "—"} />
        <Status i={2} icon={BellRing} ok={emailOn} label="Email alerts" text={emailOn ? "On" : "Off — add RESEND_API_KEY"} />
      </section>

      {dbError && <p className="adm-card p-4 text-sm text-red-600 break-words">Database error: {dbError}</p>}

      {stats && <VisitorsPanel stats={stats} />}

      {!dbOk && (
        <section className="adm-card p-6 text-sm text-slate-600 leading-relaxed">
          <h2 className="text-lg font-semibold text-slate-900">Connect a database</h2>
          <p className="mt-2">
            The website is showing its built-in content and the contact form opens the visitor&apos;s email app. Add{" "}
            <code className="text-slate-900">DATABASE_URL</code> to <code className="text-slate-900">.env.local</code> (or your Vercel
            environment variables) to save messages and edit content here.
          </p>
          <pre className="mt-3 rounded-xl bg-slate-100 p-3 text-xs text-slate-800 overflow-x-auto">DATABASE_URL=mysql://USER:PASSWORD@localhost:3306/portfolio</pre>
        </section>
      )}

      {ready && (tablesMissing || contentEmpty) && (
        <section className="adm-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Set up the database</h2>
            <p className="mt-1 text-sm text-slate-500">
              {tablesMissing
                ? "Creates the missing tables and copies the current website content into them."
                : "Your tables are empty. Copy the current website content into them."}
            </p>
          </div>
          <form action={tablesMissing ? setupDatabase : loadStarterContent}>
            <button className="adm-btn">{tablesMissing ? "Set up database" : "Load starter content"}</button>
          </form>
        </section>
      )}

      {ready && !tablesMissing && (
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6 [&>*]:min-w-0">
          {/* Recent messages */}
          <section className="adm-card adm-in p-6" style={{ animationDelay: "420ms" }}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <Inbox size={18} className="text-blue-600" /> Recent messages
              </h2>
              <Link href="/admin/messages" className="text-xs font-semibold text-blue-600 hover:underline">View all</Link>
            </div>
            {recent.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                <Inbox size={28} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">No messages yet. They&apos;ll appear here when visitors use your contact form.</p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {recent.map((m, i) => (
                  <li key={m.id} className="adm-msg-row" style={{ animationDelay: `${520 + i * 80}ms` }}>
                    <Link href="/admin/messages" className="flex items-start gap-3 py-3 rounded-xl hover:bg-slate-50 px-2 -mx-2">
                      <span className="grid place-items-center w-9 h-9 shrink-0 rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                        {m.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={`truncate text-sm ${m.is_read ? "text-slate-700" : "font-semibold text-slate-900"}`}>{m.name}</span>
                          {!m.is_read && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                          <span className="ml-auto shrink-0 text-[11px] text-slate-400">
                            {new Date(m.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </span>
                        </span>
                        <span className="block truncate text-xs text-slate-500">{m.topic} — {m.message}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Profile shortcut */}
          <Link href="/admin/settings" className="adm-card adm-card-link adm-in p-6 flex flex-col" style={{ animationDelay: "500ms" }}>
            <span className="grid place-items-center w-11 h-11 rounded-2xl bg-blue-50 text-blue-600"><UserCog size={20} /></span>
            <h2 className="mt-4 font-semibold text-slate-900">Profile &amp; settings</h2>
            <p className="mt-1 text-sm text-slate-500">Name, photo, headline, about text, contact details, social links and SEO.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <Fact label="Email" value={s.email} />
              <Fact label="Location" value={s.location} />
              <Fact label="Experience" value={s.statYears} />
              <Fact label="Freelance" value={s.freelanceStatus} />
            </div>
            <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
              Edit details <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      )}

      {ready && !tablesMissing && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Content</h2>
              <p className="text-xs text-slate-500">{totalItems} items across {resources.length} sections of your site</p>
            </div>
          </div>
          <Spotlight className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {resources.map((r, i) => {
              const Icon = tileIcon[r.key] ?? Sparkles;
              const n = counts[r.table] ?? 0;
              return (
                <Link
                  key={r.key}
                  href={`/admin/${r.key}`}
                  data-spot
                  className="adm-card adm-tile adm-in p-5"
                  style={{ animationDelay: `${600 + i * 60}ms` }}
                >
                  <Icon aria-hidden size={96} strokeWidth={1.2} className="adm-tile__ghost" />
                  <span className="adm-tile__icon grid place-items-center w-10 h-10 rounded-xl">
                    <Icon size={18} />
                  </span>
                  <p className="mt-auto pt-6 text-3xl font-bold tracking-tight text-slate-900">
                    <CountUp to={n} delay={700 + i * 60} />
                  </p>
                  <p className="text-xs font-medium text-slate-500">{r.label}</p>
                  <span className="adm-tile__go mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                    {n === 0 ? "Add first" : "Manage"} <ArrowRight size={13} />
                  </span>
                </Link>
              );
            })}
          </Spotlight>
        </section>
      )}
    </div>
  );
}

function Status({ i, icon: Icon, ok, label, text }: { i: number; icon: LucideIcon; ok: boolean; label: string; text: string }) {
  return (
    <div className="adm-card adm-status adm-in p-4 flex items-center gap-3" style={{ animationDelay: `${60 + i * 80}ms` }}>
      <span className={`grid place-items-center w-10 h-10 rounded-xl ${ok ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-900">{text}</p>
      </div>
      <span className="adm-dot ml-auto shrink-0" data-ok={ok} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-slate-400">{label}</p>
      <p className="truncate font-semibold text-slate-700">{value || "—"}</p>
    </div>
  );
}
