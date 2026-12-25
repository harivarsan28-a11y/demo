"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { iconOf } from "@/lib/icons";
import type { Service } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const AUTOPLAY = 4500;

/**
 * Services as a 3D carousel: the centre card faces you, the neighbours turn
 * away and sit behind. Plays by itself, pauses on hover, and can be moved with
 * the arrows, the dots, the keyboard, or by dragging/swiping.
 */
export default function ServicesCarousel({ services }: { services: Service[] }) {
  const n = services.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [drag, setDrag] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);

  const go = useCallback((d: number) => setActive((a) => (a + d + n) % n), [n]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(1), AUTOPLAY);
    return () => window.clearTimeout(id);
  }, [active, paused, visible, n, go]);

  // drag / swipe
  const onDown = (e: React.PointerEvent) => { start.current = e.clientX; };
  const onMoveP = (e: React.PointerEvent) => { if (start.current !== null) setDrag(e.clientX - start.current); };
  const onUp = () => {
    if (start.current === null) return;
    if (Math.abs(drag) > 60) go(drag < 0 ? 1 : -1);
    start.current = null;
    setDrag(0);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };

  const onCardMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  if (n === 0) return null;
  const Current = services[active];

  return (
    <div
      ref={root}
      className={`sc ${visible ? "is-visible" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); onUp(); }}
      onKeyDown={onKey}
      role="region"
      aria-roledescription="carousel"
      aria-label="Services"
    >
      <div
        className={`sc-stage ${drag !== 0 ? "is-dragging" : ""}`}
        onPointerDown={onDown}
        onPointerMove={onMoveP}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {services.map((s, i) => {
          let off = (i - active + n) % n;
          if (off > n / 2) off -= n;
          const Icon = iconOf(s.icon);
          const on = off === 0;
          const far = Math.abs(off) > 1;
          return (
            <article
              key={`${s.title}-${i}`}
              className={`sc-card ${on ? "is-on" : ""} ${far ? "is-far" : ""}`}
              style={{ "--off": off, "--drag": `${drag}px` } as React.CSSProperties}
              aria-hidden={!on}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${s.title}`}
              onClick={() => !on && setActive(i)}
              onMouseMove={onCardMove}
            >
              <span className="sc-card__glow" aria-hidden />
              <span className="sc-card__ring" aria-hidden />
              <Icon aria-hidden strokeWidth={0.7} className="sc-card__ghost" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="sc-card__icon"><Icon size={26} /></span>
                <span className="sc-card__tag">Service {pad(i + 1)}</span>
              </div>
              <h3 className="sc-card__title">{s.title}</h3>
              <p className="sc-card__desc">{s.description}</p>
              <ul className="sc-card__points">
                {s.points.map((p, j) => (
                  <li key={`${p}-${j}`} style={{ transitionDelay: on ? `${0.25 + j * 0.08}s` : "0s" }}>
                    <span className="sc-check"><Check size={11} strokeWidth={3} /></span>{p}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="sc-card__cta" tabIndex={on ? 0 : -1} onClick={(e) => e.stopPropagation()}>
                Start a project <span><ArrowUpRight size={15} /></span>
              </a>
            </article>
          );
        })}
      </div>

      {/* controls */}
      <div className="sc-controls">
        <button type="button" className="sc-arrow" onClick={() => go(-1)} aria-label="Previous service"><ArrowLeft size={18} /></button>
        <div className="sc-dots" role="tablist" aria-label="Choose a service">
          {services.map((s, i) => (
            <button
              key={`${s.title}-dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={s.title}
              className={`sc-dot ${i === active ? "is-on" : ""}`}
              onClick={() => setActive(i)}
            >
              {i === active && <span key={`${active}-${paused}-${visible}`} className={`sc-dot__fill ${paused || !visible ? "is-paused" : ""}`} />}
            </button>
          ))}
        </div>
        <button type="button" className="sc-arrow" onClick={() => go(1)} aria-label="Next service"><ArrowRight size={18} /></button>
      </div>
      <p className="sc-caption" aria-live="polite">
        <span>{pad(active + 1)}</span> / {pad(n)} · {Current.title}
      </p>
    </div>
  );
}
