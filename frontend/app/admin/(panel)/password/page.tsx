import { Clock, ShieldCheck, Smartphone } from "lucide-react";
import { api } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import PageHeader from "@/components/admin/PageHeader";
import PasswordForm from "@/components/admin/PasswordForm";

export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  const token = await requireAdmin();
  const info = await api<{ custom: boolean; updatedAt: string | null; database: boolean }>("/auth/info", { token }).catch(
    () => ({ custom: false, updatedAt: null, database: false }),
  );
  const rec = info.custom && info.updatedAt ? { updated_at: new Date(info.updatedAt) } : null;
  const dbReady = info.database;

  return (
    <div>
      <PageHeader
        title="Password & security"
        subtitle="Change the password you use to sign in to this admin."
        crumbs={[{ href: "/admin/password", label: "Password" }]}
      />

      {!dbReady && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Connect a database first — the new password is stored there (as a secure hash, never as plain text).
        </p>
      )}

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start [&>*]:min-w-0">
        <PasswordForm dbReady={dbReady} />

        <aside className="space-y-4">
          <div className="adm-card p-5">
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck size={18} /></span>
              <div>
                <p className="text-xs text-slate-500">Current password</p>
                <p className="text-sm font-semibold text-slate-900">
                  {rec ? "Set from this admin" : "From the server settings (.env.local)"}
                </p>
              </div>
            </div>
            {rec && (
              <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <Clock size={13} /> Last changed{" "}
                {new Date(rec.updated_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            )}
          </div>

          <div className="adm-card p-5 text-sm text-slate-600 leading-relaxed">
            <p className="flex items-center gap-2 font-semibold text-slate-900"><Smartphone size={16} className="text-blue-600" /> Good to know</p>
            <ul className="mt-3 space-y-2 list-disc pl-5">
              <li>Your password is stored only as a secure hash — nobody can read it back, not even from the database.</li>
              <li>Changing it signs out every other browser or phone that was signed in.</li>
              <li>Use a password manager to create and remember a long, unique password.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
