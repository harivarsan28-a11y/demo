"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Award, Briefcase, Check, Download, Eye, GraduationCap } from "lucide-react";
import CertificateViewer from "./CertificateViewer";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useSettings } from "./SettingsProvider";
import type { Certification, Skill, TimelineItem } from "@/lib/types";
import { defaultCertifications, defaultSkills, defaultTimeline } from "@/lib/defaults";





const filters = [
  { id: "all", label: "All" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
] as const;
type Filter = (typeof filters)[number]["id"];

interface ResumeProps {
  timeline?: TimelineItem[];
  skills?: Skill[];
  certifications?: Certification[];
}

export default function ResumeSection({
  timeline = defaultTimeline,
  skills = defaultSkills,
  certifications = defaultCertifications,
}: ResumeProps) {
  const st = useSettings();
  const [filter, setFilter] = useState<Filter>("all");
  const [cert, setCert] = useState<Certification | null>(null);
  const [active, setActive] = useState(0);
  const items = timeline.filter((t) => filter === "all" || t.type === filter);
  const current = items[Math.min(active, items.length - 1)];

  /* ── filter tabs: sliding highlight ── */
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tab, setTab] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const place = () => {
      const el = tabRefs.current[filter];
      if (el) setTab({ left: el.offsetLeft, width: el.offsetWidth });
    };
    place();
    const t = setTimeout(place, 300);
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", place);
    };
  }, [filter]);

  /* ── timeline: line fills as you scroll, entries light up when reached ── */
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const ol = listRef.current;
      if (!ol) return;
      const mark = window.innerHeight * 0.55;
      const r = ol.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      ol.style.setProperty("--p", String(p));
      let idx = 0;
      ol.querySelectorAll<HTMLElement>("[data-step]").forEach((li, i) => {
        const reached = li.getBoundingClientRect().top < mark;
        li.dataset.reached = String(reached);
        if (reached) idx = i;
      });
      setActive((a) => (a === idx ? a : idx));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [filter]);

  const jumpTo = (i: number) => {
    const el = listRef.current?.querySelectorAll<HTMLElement>("[data-step]")[i];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3, behavior: "smooth" });
  };

  return (
    <section id="resume" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {/* ── Header ── */}
        <Reveal>
          <div className="text-center flex flex-col items-center">
            <div className="[&>div]:mb-8 [&_h2]:text-center [&>div>div]:justify-center">
              <SectionHeading index="02" section="Resume" />
            </div>
            <div className="flex flex-wrap justify-center items-center gap-3 mb-16">
              <div className="glass-panel relative flex rounded-full p-1.5">
                <span
                  aria-hidden
                  className="resume-tab absolute top-1.5 bottom-1.5 rounded-full"
                  style={{ left: tab.left, width: tab.width }}
                />
                {filters.map((f) => {
                  const count = timeline.filter((t) => f.id === "all" || t.type === f.id).length;
                  const on = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      ref={(el) => {
                        tabRefs.current[f.id] = el;
                      }}
                      onClick={() => {
                        setFilter(f.id);
                        setActive(0);
                      }}
                      className={`relative z-10 flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors duration-300 ${
                        on ? "text-[color:var(--on-accent)]" : "text-muted hover:text-foreground"
                      }`}
                      style={on && !tab.width ? { background: "var(--accent-gradient)" } : undefined}
                    >
                      {f.label}
                      <span
                        className={`text-[10px] font-mono w-5 h-5 rounded-full grid place-items-center transition-colors duration-300 ${
                          on ? "bg-white/25" : "bg-foreground/[0.06]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <a
                href={st.cvUrl || "/cv?print=1"}
                target="_blank"
                rel="noopener noreferrer"
                {...(st.cvUrl?.startsWith("/") && !st.cvUrl.startsWith("/cv") ? { download: "" } : {})}
                className="btn-ghost group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
              >
                <Download size={16} className="text-accent transition-transform duration-300 group-hover:translate-y-0.5 group-hover:animate-bounce" />
                Download CV
              </a>
            </div>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          {/* ── Left: sticky "now reading" panel (desktop) ── */}
          <aside className="hidden lg:block sticky top-32">
            <Reveal variant="left">
              <div className="card p-8 overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="eyebrow !text-muted">Now viewing</span>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    <span className="text-accent font-semibold">{String(Math.min(active, items.length - 1) + 1).padStart(2, "0")}</span>
                    {" / "}
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                {current && (
                  <div key={current.id} className="resume-swap mt-6">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                      {current.type === "experience" ? <Briefcase size={14} /> : <GraduationCap size={14} />}
                      {current.type}
                    </p>
                    <p className="mt-3 font-serif italic text-6xl leading-[0.95] text-gradient">{current.period}</p>
                    <p className="mt-4 text-sm text-muted">{current.subtitle}</p>
                  </div>
                )}

                {/* step list */}
                <ol className="mt-8 pt-6 border-t border-line space-y-1">
                  {items.map((it, i) => {
                    const on = i === Math.min(active, items.length - 1);
                    return (
                      <li key={it.id}>
                        <button
                          onClick={() => jumpTo(i)}
                          className={`group w-full flex items-center gap-3 py-2 text-left cursor-pointer transition-colors ${
                            on ? "text-foreground" : "text-muted hover:text-foreground"
                          }`}
                        >
                          <span
                            className="h-[2px] rounded-full transition-all duration-500"
                            style={{
                              width: on ? 28 : 12,
                              background: on ? "var(--accent-gradient)" : "var(--line)",
                            }}
                          />
                          <span className={`text-sm truncate transition-transform duration-300 ${on ? "font-semibold translate-x-1" : ""}`}>
                            {it.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Reveal>
          </aside>

          {/* ── Right: timeline ── */}
          <ol key={filter} ref={listRef} className="resume-line relative pl-14 md:pl-16">
            {items.map((item, i) => {
              const Icon = item.type === "experience" ? Briefcase : GraduationCap;
              return (
                <li key={item.id} data-step data-reached="false" className="resume-step relative pb-10 last:pb-0">
                  {/* node */}
                  <span className="resume-node absolute left-[-3.5rem] md:left-[-4rem] top-6 w-10 h-10 md:w-11 md:h-11 rounded-full grid place-items-center">
                    <Icon size={16} />
                  </span>

                  <Reveal variant="right" delay={60}>
                    <article className="resume-card card card-hover group relative p-6 md:p-8 overflow-hidden">
                      {/* watermark number */}
                      <span aria-hidden className="resume-num absolute right-5 top-3 font-black text-[5.5rem] leading-none select-none">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="relative flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider bg-accent/10 text-accent">
                          <Icon size={12} /> {item.type}
                        </span>
                        <span className="lg:hidden font-mono text-xs text-muted">{item.period}</span>
                      </div>

                      <h3 className="relative mt-4 text-xl md:text-2xl font-semibold text-foreground leading-snug">{item.title}</h3>
                      <p className="relative mt-1 text-sm font-medium text-accent">{item.subtitle}</p>
                      <p className="relative mt-3 text-sm text-muted leading-relaxed">{item.description}</p>

                      <ul className="relative mt-5 space-y-2.5">
                        {item.highlights.map((h, j) => (
                          <li
                            key={h}
                            className="resume-hl flex gap-3 text-sm text-foreground/85"
                            style={{ transitionDelay: `${250 + j * 120}ms` }}
                          >
                            <span className="resume-check mt-0.5 w-5 h-5 rounded-full grid place-items-center flex-shrink-0">
                              <Check size={12} strokeWidth={3} />
                            </span>
                            {h}
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ── Skills: animated bars ── */}
        <Reveal>
          <h3 className="mt-28 mb-10 text-center text-2xl md:text-3xl font-bold text-foreground">
            Skills &amp; <span className="font-serif italic font-normal text-gradient">expertise</span>
          </h3>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-4">
          {skills.map((s, i) => (
            <Reveal key={s.name} delay={i * 90} variant="up" className={i === skills.length - 1 ? "md:col-span-2" : ""}>
              <div className="card card-hover skill-card group p-5 md:p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-semibold text-foreground">{s.name}</p>
                  <p className="font-mono text-sm text-accent tabular-nums">{s.level}%</p>
                </div>
                <div className="skill-track mt-4 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="skill-fill h-full rounded-full"
                    style={{ "--lv": s.level / 100, transitionDelay: `${200 + i * 90}ms` } as React.CSSProperties}
                  />
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ── Certifications: ticket cards, click to view ── */}
        <div className="mt-6 grid sm:grid-cols-2 gap-4 [&>*]:min-w-0">
          {certifications.map((c, i) => (
            <Reveal key={c.title} delay={i * 100} variant="zoom">
              <button type="button" onClick={() => setCert(c)} className="cert-ticket card group relative flex w-full items-stretch overflow-hidden text-left cursor-pointer" aria-label={`View certificate: ${c.title}`}>
                <div className="flex items-center gap-4 p-5 flex-1 min-w-0">
                  {c.image ? (
                    <span className="cert-thumb relative w-14 h-12 rounded-xl overflow-hidden flex-shrink-0">
                      <Image src={c.image} alt="" fill unoptimized sizes="56px" className="object-cover" />
                    </span>
                  ) : (
                    <span className="btn-gradient w-12 h-12 rounded-2xl grid place-items-center flex-shrink-0 transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110">
                      <Award size={20} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted">Certificate</p>
                    <p className="mt-0.5 font-semibold text-foreground truncate">{c.title}</p>
                    <p className="text-sm text-muted truncate">{c.issuer}</p>
                    <span className="cert-view">View certificate <Eye size={13} /></span>
                  </div>
                </div>
                <div className="cert-stub relative flex items-center justify-center px-6">
                  <span className="font-serif italic text-3xl text-gradient">{c.year}</span>
                </div>
                <span aria-hidden className="cert-shine" />
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {cert && <CertificateViewer cert={cert} owner={st.fullName} onClose={() => setCert(null)} />}
    </section>
  );
}
