import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getResource } from "@/lib/resources";
import SortableList, { type ListItem } from "@/components/admin/SortableList";
import { ensureSchema } from "@/lib/migrate";
import PageHeader from "@/components/admin/PageHeader";

export const dynamic = "force-dynamic";

export default async function ResourceListPage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  await requireAdmin();
  const { resource } = await params;
  const res = getResource(resource);
  if (!res) notFound();

  let rows: Record<string, unknown>[] = [];
  let error = "";
  try {
    await ensureSchema();
    rows = await query(`SELECT * FROM \`${res.table}\` ORDER BY sort_order ASC, id ASC`);
  } catch (e) {
    error = (e as Error).message;
  }
  const hasImage = res.fields.some((f) => f.name === "image");
  const hasColor = res.fields.some((f) => f.type === "color");

  return (
    <div>
      <PageHeader
        title={res.label}
        subtitle={`${rows.length} ${rows.length === 1 ? res.singular : `${res.singular}s`} · drag to reorder · use the eye to hide one`}
        crumbs={[{ href: `/admin/${res.key}`, label: res.label }]}
        action={
          <Link href={`/admin/${res.key}/new`} className="adm-btn">
            <Plus size={16} /> New {res.singular}
          </Link>
        }
      />
      {error && <p className="adm-card p-4 text-sm text-red-600">Could not load: {error}. Set up the database on the dashboard first.</p>}

      {!error && rows.length === 0 && (
        <div className="adm-card p-12 text-center">
          <p className="font-semibold text-slate-900">No {res.singular}s yet</p>
          <p className="mt-1 text-sm text-slate-500">This part of the site is hidden until you add one.</p>
          <Link href={`/admin/${res.key}/new`} className="adm-btn mt-5"><Plus size={16} /> Add the first {res.singular}</Link>
        </div>
      )}

      {rows.length > 0 && (
        <SortableList
          key={rows.map((r) => `${r.id}:${r.visible}:${r.sort_order}`).join(",")}
          resourceKey={res.key}
          singular={res.singular}
          hasImage={hasImage}
          hasColor={hasColor}
          items={rows.map(
            (row): ListItem => ({
              id: Number(row.id),
              title: String(row[res.titleField] ?? ""),
              subtitle: res.subtitleField ? String(row[res.subtitleField] ?? "") : "",
              image: hasImage ? String(row.image ?? "") : undefined,
              color: hasColor ? String(row.color ?? "") : undefined,
              short: hasColor ? String(row.short ?? "") : undefined,
              featured: row.featured === "yes",
              visible: row.visible === undefined ? true : Number(row.visible) === 1,
            }),
          )}
        />
      )}
    </div>
  );
}
