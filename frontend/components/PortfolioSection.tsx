"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Code2, ExternalLink, X } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import type { Project } from "@/lib/types";
import { defaultProjects } from "@/lib/defaults";

const pad = (n: number) => String(n).padStart(2, "0");


/** Screenshot shown inside a small browser window. On hover the page "scrolls" inside it. */
function BrowserFrame({ project, big = false }: { project: Project; big?: boolean }) {
  const host = project.liveUrl
    ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "")
    : `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "")}.app`;
  return (
    <div className={`wk-frame ${big ? "wk-frame--big" : ""}`}>
      <div className="wk-frame__bar">
        <span className="wk-dot" />
        <span className="wk-dot" />
        <span className="wk-dot" />
        <span className="wk-frame__url">{host}</span>
      </div>
      <div className="wk-frame__screen">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            unoptimized
            sizes={big ? "(min-width: 1024px) 600px, 100vw" : "(min-width: 1024px) 360px, 100vw"}
            className="wk-shot object-cover"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-4xl font-black text-white/80" style={{ background: "var(--accent-gradient)" }}>
            {project.title.charAt(0)}
          </span>
        )}
      </div>
    </div>
  );
}

function Tags({ tags, max }: { tags: string[]; max?: number }) {
  const shown = max ? tags.slice(0, max) : tags;
  const more = tags.length - shown.length;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((t, i) => (
        <li key={`${t}-${i}`} className="wk-tag">{t}</li>
      ))}
      {more > 0 && <li className="wk-tag wk-tag--more">+{more}</li>}
    </ul>
  );
}

export default function PortfolioSection({ projects = defaultProjects }: { projects?: Project[] }) {
  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState<Project | null>(null);
  const filtered = category === "All" ? projects : projects.filter((p) => p.category === category);
  const stackRef = useRef<HTMLDivElement>(null);
  const count = (c: string) => (c === "All" ? projects.length : projects.filter((p) => p.category === c).length);

  // Close the details with Escape, and stop the page scrolling behind them
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // As the next card slides over, the one beneath shrinks back and dims; cards reveal on entry
  useEffect(() => {
    const root = stackRef.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".ws-card"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")),
      { threshold: 0.25 },
    );
    cards.forEach((c) => io.observe(c));
    let raf = 0;
    const update = () => {
      raf = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        const inner = card.firstElementChild as HTMLElement | null;
        if (!inner) return;
        if (!next) { inner.style.setProperty("--p", "0"); return; }
        const a = card.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height)));
        inner.style.setProperty("--p", p.toFixed(3));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [category, projects]);

  // soft light that follows the mouse across a card
  const onCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section id="work" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="04" section="Work" />
        </Reveal>

        {/* Filters */}
        <Reveal>
          <div className="mb-10 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects">
            {categories.map((c) => {
              const on = category === c;
              return (
                <button key={c} role="tab" aria-selected={on} onClick={() => setCategory(c)} className={`wk-filter ${on ? "is-on" : ""}`}>
                  {c}
                  <span className="wk-filter__count">{count(c)}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Stacking project cards */}
        <div ref={stackRef} key={category} className="ws-stack">
          {filtered.map((p, i) => (
            <article
              key={p.id}
              className="ws-card"
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="ws-card__inner" onMouseMove={onCardMove}>
                <span className="ws-card__glow" aria-hidden />
                <span className="ws-card__shade" aria-hidden />

                <div className="ws-card__body">
                  <div className="flex items-center gap-3">
                    <span className="ws-card__num">{pad(i + 1)}<small>/{pad(filtered.length)}</small></span>
                    <span className="ws-card__chip">{p.category}</span>
                  </div>
                  <h3 className="ws-card__title">
                    {p.title.split(" ").map((w, k) => (
                      <span key={k} className="ws-word"><span style={{ transitionDelay: `${0.15 + k * 0.07}s` }}>{w}</span></span>
                    ))}
                  </h3>
                  <p className="ws-card__sub">{p.subCategory}</p>
                  <p className="ws-card__desc">{p.description}</p>
                  <Tags tags={p.tags} max={4} />
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setOpen(p)} className="btn-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                      View case study <ArrowUpRight size={16} />
                    </button>
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                        <ExternalLink size={15} /> Live site
                      </a>
                    )}
                  </div>
                </div>

                <button type="button" onClick={() => setOpen(p)} className="ws-card__media" aria-label={`Open ${p.title}`}>
                  <span className="ws-card__img">
                    {p.image ? (
                      <Image src={p.image} alt={p.title} fill unoptimized sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center text-7xl font-black text-white/80" style={{ background: "var(--accent-gradient)" }}>
                        {p.title.charAt(0)}
                      </span>
                    )}
                  </span>
                  <span className="ws-card__badge">View <ArrowUpRight size={16} /></span>
                </button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && <p className="py-16 text-center text-muted">No projects in this category yet.</p>}
        </div>

        <div className="mt-10 flex items-center justify-between gap-4 flex-wrap">
          <p className="font-mono text-[11px] text-muted">
            {pad(filtered.length)} projects · scroll to flip through · click a card to open
          </p>
          <a href="#contact" className="btn-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm">
            Start a project <ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      {/* Project details */}
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up" onClick={() => setOpen(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-line shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="relative p-5 md:p-7 pb-0 md:pb-0"
              style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--accent) 12%, transparent), transparent)" }}
            >
              <button
                onClick={() => setOpen(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 grid place-items-center rounded-full bg-surface border border-line text-foreground hover:text-accent cursor-pointer shadow"
                aria-label="Close"
              >
                <X size={18} />
              </button>
              <BrowserFrame project={open} big />
            </div>
            <div className="p-7 md:p-8">
              <span className="wk-chip">{open.category}</span>
              <h3 className="mt-4 text-3xl font-bold tracking-tight text-foreground">{open.title}</h3>
              <p className="mt-1 text-sm text-muted">{open.subCategory}</p>
              <p className="mt-5 leading-relaxed text-foreground/75">{open.fullDetails}</p>

              <p className="eyebrow mt-7 mb-3 !text-muted">Tech stack</p>
              <Tags tags={open.tags} />

              <div className="mt-8 pt-6 border-t border-line flex flex-wrap gap-3">
                {open.liveUrl && (
                  <a href={open.liveUrl} target="_blank" rel="noreferrer" className="btn-gradient inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold">
                    <ExternalLink size={16} /> Live project
                  </a>
                )}
                {open.githubUrl && (
                  <a href={open.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold">
                    <Code2 size={16} /> Source code
                  </a>
                )}
                <button onClick={() => setOpen(null)} className="btn-ghost ml-auto px-5 py-3 rounded-full text-sm cursor-pointer">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
