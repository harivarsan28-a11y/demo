"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Award, Briefcase, FileText, FolderKanban, GraduationCap, Inbox, KeyRound, Layers, LayoutDashboard, ListOrdered, Menu,
  MessageSquareQuote, Sparkles, Tag, UserCog, Wrench, X, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "/admin": LayoutDashboard,
  "/admin/messages": Inbox,
  "/admin/settings": UserCog,
  "/admin/password": KeyRound,
  "/admin/projects": FolderKanban,
  "/admin/tools": Wrench,
  "/admin/timeline": Briefcase,
  "/admin/skills": GraduationCap,
  "/admin/certifications": Award,
  "/admin/services": Layers,
  "/admin/plans": Tag,
  "/admin/process": ListOrdered,
  "/admin/posts": FileText,
  "/admin/testimonials": MessageSquareQuote,
};

export interface NavSection {
  title: string;
  links: { href: string; label: string }[];
}

export default function AdminNav({ sections, unread }: { sections: NavSection[]; unread: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]); // eslint-disable-line react-hooks/set-state-in-effect

  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`));

  const list = (
    <nav className="space-y-6">
      {sections.map((s) => (
        <div key={s.title}>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">{s.title}</p>
          <div className="space-y-0.5">
            {s.links.map((l) => {
              const Icon = icons[l.href] ?? Sparkles;
              return (
                <Link key={l.href} href={l.href} data-active={isActive(l.href)} className="adm-nav-link">
                  <Icon size={17} />
                  <span className="flex-1">{l.label}</span>
                  {l.href === "/admin/messages" && unread > 0 && (
                    <span className="adm-badge bg-blue-600 text-white !px-2 shadow-sm">{unread}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* mobile toggle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        className="lg:hidden grid place-items-center w-10 h-10 rounded-xl border border-[var(--adm-line)] bg-white text-slate-700 cursor-pointer"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      <div className="hidden lg:block mt-8">{list}</div>
      {open && <div className="lg:hidden basis-full mt-4 pb-2">{list}</div>}
    </>
  );
}
