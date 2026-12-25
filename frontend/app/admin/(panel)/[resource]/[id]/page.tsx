import Link from "next/link";
import { notFound } from "next/navigation";
import { Save } from "lucide-react";
import { ApiError } from "@/lib/api";
import { adminApi } from "@/lib/session";
import { getResource, toFormValue } from "@/lib/resources";
import PageHeader from "@/components/admin/PageHeader";
import ImageField from "@/components/admin/ImageField";
import { saveItem } from "../../../actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function ResourceEditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) notFound();

  const isNew = id === "new";
  let row: Record<string, unknown> = {};
  if (!isNew) {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) notFound();
    try {
      row = (await adminApi<{ row: Record<string, unknown> }>(`/admin/resources/${res.key}/${n}`)).row;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) notFound();
      throw e;
    }
  }

  // short fields sit side by side; long ones take the full width
  const wide = (t: string) => t === "textarea" || t === "lines" || t === "blocks" || t === "image";

  return (
    <div>
      <PageHeader
        title={isNew ? `New ${res.singular}` : `Edit ${res.singular}`}
        subtitle={isNew ? `Add a ${res.singular} to your site.` : String(row[res.titleField] ?? "")}
        crumbs={[
          { href: `/admin/${res.key}`, label: res.label },
          { href: `/admin/${res.key}/${id}`, label: isNew ? "New" : "Edit" },
        ]}
      />

      <form action={saveItem.bind(null, res.key)} className="adm-card p-6 md:p-8">
        {!isNew && <input type="hidden" name="id" value={String(row.id)} />}
        <div className="grid md:grid-cols-2 gap-x-6 gap-y-5">
          {res.fields.map((f) => {
            const value = isNew ? (f.name === "sort_order" ? "0" : f.type === "select" ? f.options?.[0] ?? "" : "") : toFormValue(f, row[f.name]);
            if (f.type === "image") {
              return (
                <div key={f.name} className="md:col-span-2">
                  <span className="adm-label">
                    {f.label}
                    {f.required && <span className="text-blue-600"> *</span>}
                  </span>
                  <ImageField name={f.name} defaultValue={value} help={f.help} />
                </div>
              );
            }
            return (
              <label key={f.name} className={`block ${wide(f.type) ? "md:col-span-2" : ""}`}>
                <span className="adm-label">
                  {f.label}
                  {f.required && <span className="text-blue-600"> *</span>}
                </span>
                {f.type === "color" ? (
                  <span className="flex items-center gap-3">
                    <input name={f.name} type="color" defaultValue={value || "#3B82F6"} className="h-11 w-16 cursor-pointer rounded-xl border border-slate-200 bg-white p-1" />
                    <span className="text-xs text-slate-500">Click to pick a colour</span>
                  </span>
                ) : f.type === "select" ? (
                  <select name={f.name} defaultValue={value} className="adm-input cursor-pointer">
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : wide(f.type) ? (
                  <textarea
                    name={f.name}
                    defaultValue={value}
                    required={f.required}
                    maxLength={f.type === "textarea" ? f.max : undefined}
                    rows={f.type === "blocks" ? 16 : f.type === "lines" ? 5 : 4}
                    className={`adm-input resize-y ${f.type === "blocks" ? "font-mono !text-xs leading-relaxed" : ""}`}
                  />
                ) : (
                  <input
                    name={f.name}
                    type={f.type === "number" ? "number" : "text"}
                    defaultValue={value}
                    required={f.required}
                    min={f.type === "number" ? f.min : undefined}
                    max={f.type === "number" ? f.max : undefined}
                    maxLength={f.type !== "number" ? f.max : undefined}
                    className="adm-input"
                  />
                )}
                {f.help && <span className="adm-help">{f.help}</span>}
              </label>
            );
          })}
        </div>
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-3">
          <SubmitButton pendingText={isNew ? "Creating…" : "Saving…"}><Save size={16} /> {isNew ? `Create ${res.singular}` : "Save changes"}</SubmitButton>
          <Link href={`/admin/${res.key}`} className="adm-btn-ghost !px-5">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
