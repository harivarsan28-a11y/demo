import { adminApi, adminStatus } from "@/lib/session";
import { mergeSettings, settingsGroups, type SiteSettings } from "@/lib/settings";
import { saveSettings } from "../../actions";
import PageHeader from "@/components/admin/PageHeader";
import ImageField from "@/components/admin/ImageField";
import { FileText, Save } from "lucide-react";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  // always fresh from the backend (the public site caches settings for a few minutes)
  const [raw, status] = await Promise.all([adminApi<Partial<SiteSettings>>("/admin/settings"), adminStatus()]);
  const settings = mergeSettings(raw);
  const dbReady = Boolean(status?.database);
  const value = (k: keyof SiteSettings) => {
    const v = settings[k];
    return Array.isArray(v) ? v.join("\n") : v;
  };

  return (
    <div>
      <PageHeader
        title="Profile & settings"
        subtitle="Your details and the text used across the whole site."
        crumbs={[{ href: "/admin/settings", label: "Settings" }]}
        action={
          <a href="/cv" target="_blank" rel="noopener noreferrer" className="adm-btn-ghost">
            <FileText size={15} /> Preview CV
          </a>
        }
      />
      {!dbReady && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Connect a database first (see the dashboard) — until then these are the built-in values and can&apos;t be saved.
        </p>
      )}

      <form action={saveSettings} className="space-y-6">
        {settingsGroups.map((g) => (
          <section key={g.title} className="adm-card p-6 md:p-8">
            <h2 className="text-lg font-semibold text-slate-900">{g.title}</h2>
            <p className="text-sm text-slate-500">{g.description}</p>
            <div className="mt-6 grid md:grid-cols-2 gap-5">
              {g.fields.map((f) => {
                const wide = f.type === "textarea" || f.type === "lines";
                if (f.type === "image") {
                  return (
                    <div key={f.key} className="md:col-span-2">
                      <span className="adm-label">{f.label}</span>
                      <ImageField name={f.key} defaultValue={String(value(f.key))} help={f.help} />
                    </div>
                  );
                }
                return (
                  <label key={f.key} className={`block ${wide ? "md:col-span-2" : ""}`}>
                    <span className="adm-label">
                      {f.label}
                      {f.required && <span className="text-blue-600"> *</span>}
                    </span>
                    {wide ? (
                      <textarea
                        name={f.key}
                        defaultValue={value(f.key)}
                        required={f.required}
                        maxLength={f.type === "textarea" ? f.max : undefined}
                        rows={f.type === "lines" ? 5 : 3}
                        className="adm-input resize-y"
                      />
                    ) : (
                      <input
                        name={f.key}
                        type={f.type === "email" ? "email" : "text"}
                        defaultValue={value(f.key)}
                        required={f.required}
                        maxLength={f.max}
                        className="adm-input"
                      />
                    )}
                    {f.help && <span className="adm-help">{f.help}</span>}
                  </label>
                );
              })}
            </div>
          </section>
        ))}
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton disabled={!dbReady} className="adm-btn !px-7 !py-3.5 shadow-xl">
            <Save size={16} /> Save settings
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
