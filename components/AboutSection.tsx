"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Briefcase, Cake, Globe2, Mail, MapPin } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useSettings } from "./SettingsProvider";
import { parseAccentParts, parseStat } from "@/lib/settings";
import type { Service } from "@/lib/types";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 3D card that tilts toward the cursor, with a moving glare ── */
function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0..1
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
    el.dataset.active = "true";
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    el.dataset.active = "false";
  };

  return (
    <div ref={ref} className="tilt-stage" onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

/* ── Paragraph whose words light up one by one as you scroll ── */
function ScrollWords({ parts }: { parts: { text: string; accent?: boolean }[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = parts.flatMap((p) => p.text.split(" ").filter(Boolean).map((w) => ({ w, accent: p.accent })));
  const [lit, setLit] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) return setLit(words.length);
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.45)));
      setLit(Math.round(p * words.length));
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
  }, [words.length]);

  return (
    <p ref={ref} className="text-2xl md:text-[2rem] leading-snug font-medium text-foreground tracking-tight">
      {words.map((x, i) => (
        <span
          key={i}
          className={`scroll-word ${i < lit ? "is-lit" : ""} ${x.accent ? "text-gradient font-semibold" : ""}`}
        >
          {x.w}{" "}
        </span>
      ))}
    </p>
  );
}

/* ── Number that counts up the first time it scrolls into view.
      Starts at the real value, so it never shows 0 if animation can't run. ── */
function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    // Only animate numbers that are still below the fold when the page loads
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    let raf = requestAnimationFrame(() => setN(0));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / 1600);
          setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

export default function AboutSection({ services }: { services: Service[] }) {
  const st = useSettings();
  const years = parseStat(st.statYears);
  const chips = [
    { label: "Age", value: st.age, icon: Cake },
    { label: "From", value: st.from, icon: Globe2 },
    { label: "Based in", value: st.basedIn, icon: MapPin },
    { label: "Freelance", value: st.freelanceStatus, icon: Briefcase, live: /avail/i.test(st.freelanceStatus) },
  ].filter((c) => c.value);
  const stats = [
    { ...parseStat(st.statYears), label: "Years experience" },
    { ...parseStat(st.statProjects), label: "Projects done" },
    { ...parseStat(st.statClients), label: "Happy clients" },
    { ...parseStat(st.statAwards), label: "Design awards" },
  ];
  return (
    <section id="about" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="01" section="About" />
        </Reveal>

        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-14 lg:gap-20 items-start">
          {/* ── Left: 3D photo card + info chips ── */}
          <div className="lg:sticky lg:top-28">
            <Reveal variant="flip">
              <TiltCard>
                <div className="tilt-card relative mx-auto max-w-sm">
                  {/* gradient back plate — drifts opposite to the tilt */}
                  <div className="tilt-back absolute inset-0 rounded-[2rem]" style={{ background: "var(--accent-gradient)" }} />

                  <div className="tilt-front relative rounded-[2rem] bg-surface p-3 shadow-2xl shadow-black/10 border border-line">
                    <div className="relative aspect-square rounded-[1.5rem] overflow-hidden bg-foreground/[0.04]">
                      <Image
                        src={st.photo || "/alex-avatar.jpg"}
                        alt={st.fullName}
                        fill
                        sizes="(min-width: 1024px) 360px, 90vw"
                        className="tilt-photo object-cover"
                      />
                    </div>
                    <div className="tilt-pop flex items-center justify-between px-2 pt-4 pb-1">
                      <div>
                        <p className="font-semibold text-foreground">{st.fullName}</p>
                        <p className="text-xs text-muted">{st.title}</p>
                      </div>
                      <span className="btn-gradient w-10 h-10 rounded-full grid place-items-center text-xs font-black">
                        {st.initials}
                      </span>
                    </div>
                    {/* moving glare */}
                    <span aria-hidden className="tilt-glare absolute inset-0 rounded-[2rem] pointer-events-none" />
                  </div>

                  {/* Spinning text badge */}
                  <div className="tilt-badge absolute -top-6 right-0 sm:-top-7 sm:-right-6 w-24 h-24 sm:w-28 sm:h-28">
                    <div className="absolute inset-0 rounded-full bg-surface border border-line shadow-xl" />
                    <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow" aria-hidden>
                      <defs>
                        <path id="aboutBadge" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                      </defs>
                      <text className="fill-[color:var(--muted)] text-[9px] font-mono uppercase">
                        <textPath href="#aboutBadge" textLength="226" lengthAdjust="spacing">Years of design • UI/UX • Web •</textPath>
                      </text>
                    </svg>
                    <p className="absolute inset-0 grid place-items-center text-2xl font-bold text-gradient">
                      <span>
                        <CountUp to={years.value} suffix={years.suffix} />
                      </span>
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-3 max-w-sm mx-auto">
              {chips.map((c, i) => {
                const Icon = c.icon;
                return (
                  <Reveal key={c.label} delay={120 + i * 90} variant="zoom">
                    <div className="card card-hover chip-card group flex items-center gap-3 px-3.5 py-3">
                      <span className="chip-icon grid place-items-center w-9 h-9 rounded-xl flex-shrink-0">
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-muted">{c.label}</p>
                        <p
                          className={`mt-0.5 text-sm font-semibold flex items-center gap-1.5 ${
                            c.live ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"
                          }`}
                        >
                          {c.live && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                          {c.value}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* ── Right: story, stats, services ── */}
          <div>
            <ScrollWords
              parts={parseAccentParts(st.aboutHeadline)}
            />

            <Reveal delay={80} variant="up">
              <p className="mt-6 text-muted leading-relaxed text-lg">
                {st.aboutText}
              </p>
            </Reveal>

            <dl className="mt-12 grid grid-cols-2 sm:grid-cols-4 border-y border-line">
              {stats.map((s, i) => (
                <Reveal
                  key={s.label}
                  delay={i * 110}
                  variant="up"
                  className={`stat-cell group relative py-6 ${i % 2 === 1 ? "pl-6 border-l border-line" : ""} ${
                    i === 2 ? "sm:pl-6 sm:border-l sm:border-line" : ""
                  }`}
                >
                  <dt className="text-4xl font-bold text-gradient transition-transform duration-300 group-hover:-translate-y-1">
                    <CountUp to={s.value} suffix={s.suffix} />
                  </dt>
                  <dd className="mt-1 text-xs text-muted">{s.label}</dd>
                  <span aria-hidden className="stat-bar" />
                </Reveal>
              ))}
            </dl>

            <Reveal delay={80}>
              <h3 className="mt-14 mb-2 eyebrow">What I do</h3>
            </Reveal>
            <ul>
              {services.map((s, i) => (
                <li key={`${s.title}-${i}`}>
                  <Reveal delay={i * 90} variant="right">
                    <a href="#services" className="service-row group relative flex items-start gap-5 md:gap-8 py-6 px-3 -mx-3 rounded-2xl">
                      <span className="service-row__num font-mono text-sm text-muted pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                      <div className="flex-1">
                        <h4 className="text-xl md:text-2xl font-semibold text-foreground transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-2">
                          {s.title}
                        </h4>
                        <p className="mt-1.5 text-sm text-muted leading-relaxed max-w-md transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-2">
                          {s.description}
                        </p>
                      </div>
                      <span className="service-arrow btn-ghost w-11 h-11 rounded-full grid place-items-center flex-shrink-0">
                        <ArrowUpRight size={18} />
                      </span>
                      <span aria-hidden className="service-row__line" />
                    </a>
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal>
              <a
                href={`mailto:${st.email}`}
                className="btn-gradient mt-10 inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm"
              >
                <Mail size={16} /> {st.email}
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
