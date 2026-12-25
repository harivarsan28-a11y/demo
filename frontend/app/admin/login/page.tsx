import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FolderKanban, Inbox, ShieldCheck, UserCog } from "lucide-react";
import LoginForm from "@/components/admin/LoginForm";
import LogoMark from "@/components/LogoMark";
import FlashToaster from "@/components/admin/FlashToaster";
import { adminStatus } from "@/lib/session";
import { getSettings } from "@/lib/content";
import "../admin.css";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const [s, status] = await Promise.all([getSettings(), adminStatus()]);
  const perks = [
    { icon: Inbox, text: "Read and reply to contact messages" },
    { icon: FolderKanban, text: "Add projects, posts and tools" },
    { icon: UserCog, text: "Update your profile and site text" },
  ];
  return (
    <main className="adm grid lg:grid-cols-[1.05fr_1fr]">
      <FlashToaster />
      {/* Brand panel */}
      <section className="adm-brand relative hidden lg:flex flex-col justify-between overflow-hidden p-12 text-white">
        <div aria-hidden className="adm-brand-grid absolute inset-0" />
        <span aria-hidden className="adm-orb w-72 h-72 -top-10 -left-10" style={{ background: "#7dd3fc" }} />
        <span aria-hidden className="adm-orb w-80 h-80 bottom-0 right-0" style={{ background: "#93c5fd", animationDelay: "-6s" }} />

        <div className="relative flex items-center gap-3">
          <span className="rounded-[14px] bg-white/15 p-1 border border-white/25 backdrop-blur"><LogoMark initials={s.shortName} size={44} /></span>
          <div>
            <p className="font-bold leading-none">{s.fullName}</p>
            <p className="mt-1 text-xs text-white/60">{s.title}</p>
          </div>
        </div>

        <div className="relative max-w-md adm-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80">
            <ShieldCheck size={14} /> Private admin area
          </p>
          <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight">
            Your portfolio,
            <br />
            <span className="font-serif italic font-normal text-sky-100">
              all in one place.
            </span>
          </h1>
          <ul className="mt-10 space-y-4">
            {perks.map((p, i) => (
              <li key={p.text} className="flex items-center gap-3 text-sm text-white/80 adm-rise" style={{ animationDelay: `${200 + i * 120}ms` }}>
                <span className="grid place-items-center w-9 h-9 rounded-xl bg-white/10 border border-white/15">
                  <p.icon size={16} />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">© {new Date().getFullYear()} {s.shortName}</p>
      </section>

      {/* Form */}
      <section className="flex min-h-screen items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm adm-rise">
          <div className="flex items-center gap-3 lg:hidden">
            <LogoMark initials={s.shortName} size={44} />
            <p className="font-bold">{s.fullName}</p>
          </div>
          <h2 className="mt-8 lg:mt-0 text-3xl font-bold tracking-tight">Welcome back 👋</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage your portfolio.</p>

          {status?.configured ? (
            <LoginForm />
          ) : (
            <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {status === null ? (
                <>
                  <b>The backend server can&apos;t be reached.</b> The admin signs in through the separate backend API.
                  {process.env.VERCEL ? (
                    <> In Vercel open <b>Settings → Environment Variables</b>, set <code>BACKEND_URL</code> to your backend&apos;s address (e.g. <code>https://portfolio-api.onrender.com</code>), then <b>Redeploy</b>. If it&apos;s set, the backend may be waking up — try again in a minute.</>
                  ) : (
                    <> Start it with <code>npm run dev</code> in the <code>backend</code> folder, or set <code>BACKEND_URL</code> in <code>frontend/.env.local</code>.</>
                  )}
                </>
              ) : (
                <>
                  <b>Admin is not set up on the backend yet.</b> Add <code>ADMIN_PASSWORD</code> to the backend server&apos;s environment variables
                  {process.env.VERCEL ? " (on Render/Railway, not on Vercel)" : " (backend/.env)"}, then restart or redeploy the backend.
                </>
              )}
              {process.env.VERCEL_ENV && (
                <span className="mt-2 block text-xs text-amber-700/80">
                  This deployment: {process.env.VERCEL_ENV}
                  {process.env.VERCEL_GIT_COMMIT_SHA ? ` · ${process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)}` : ""}
                </span>
              )}
            </div>
          )}

          <Link href="/" className="mt-10 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600">
            <ArrowLeft size={15} /> Back to website
          </Link>
        </div>
      </section>
    </main>
  );
}
