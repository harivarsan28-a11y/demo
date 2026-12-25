import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Title row used at the top of every admin page. */
export default function PageHeader({
  title,
  subtitle,
  crumbs,
  action,
}: {
  title: string;
  subtitle?: string;
  crumbs?: { href: string; label: string }[];
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-1 text-xs text-slate-400">
          <Link href="/admin" className="hover:text-blue-600">Admin</Link>
          {crumbs?.map((c) => (
            <span key={c.href} className="flex items-center gap-1">
              <ChevronRight size={12} />
              <Link href={c.href} className="hover:text-blue-600">{c.label}</Link>
            </span>
          ))}
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
