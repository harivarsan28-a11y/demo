"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { iconOf } from "@/lib/icons";
import type { ProcessStep } from "@/lib/types";

const LOOP_MS = 11000; // one full journey along the road
const TOP = 230; // px above the road band (room for the upper cards)
const BAND = 200; // px height of the road band (SVG viewBox height)

/**
 * The process as a winding road. A glowing comet travels along it, the trail draws
 * in behind it, and each step lights up as the comet reaches its stop. Cards sit
 * alternately above and below the road. Hover a card to jump the comet there.
 */
export default function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  const n = steps.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const cometRef = useRef<HTMLSpanElement>(null);
  const holdRef = useRef<number | null>(null);
  const [active, setActive] = useState(0);

  // Node positions (viewBox 1000 x 200) and a smooth path through them
  const { nodes, d } = useMemo(() => {
    const pts = steps.map((_, i) => ({ x: ((i + 0.5) / n) * 1000, y: i % 2 ? 160 : 40 }));
    const gap = 1000 / Math.max(n, 1) / 2;
    let path = `M0,100 C${gap * 0.6},100 ${(pts[0]?.x ?? 0) - gap * 0.6},${pts[0]?.y ?? 100} ${pts[0]?.x ?? 0},${pts[0]?.y ?? 100}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      path += ` C${a.x + gap},${a.y} ${b.x - gap},${b.y} ${b.x},${b.y}`;
    }
    const last = pts[pts.length - 1];
    if (last) path += ` C${last.x + gap * 0.6},${last.y} ${1000 - gap * 0.6},100 1000,100`;
    return { nodes: pts, d: path };
  }, [steps, n]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const trail = trailRef.current;
    const comet = cometRef.current;
    if (!wrap || !trail || !comet || n === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const L = trail.getTotalLength();
    trail.style.strokeDasharray = `${L}`;
    // Where along the road each stop sits (fraction 0..1)
    const stops = nodes.map((p) => {
      let best = 0;
      let bestD = Infinity;
      for (let s = 0; s <= 400; s++) {
        const q = trail.getPointAtLength((s / 400) * L);
        const dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
        if (dd < bestD) {
          bestD = dd;
          best = s / 400;
        }
      }
      return best;
    });

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.25 });
    io.observe(wrap);

    let t = 0;
    let last = performance.now();
    let shown = -1;
    let raf = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      if (holdRef.current !== null) {
        t += (stops[holdRef.current] - t) * 0.12; // glide to the hovered stop
      } else if (visible && !reduce) {
        t = (t + dt / LOOP_MS) % 1;
      } else if (reduce) {
        t = 1;
      }
      const p = trail.getPointAtLength(t * L);
      comet.style.left = `${p.x / 10}%`;
      comet.style.top = `${TOP + p.y}px`;
      trail.style.strokeDashoffset = `${L * (1 - t)}`;

      let idx = 0;
      stops.forEach((s, i) => {
        if (t >= s - 0.005) idx = i;
      });
      if (idx !== shown) {
        shown = idx;
        setActive(idx);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [nodes, n]);

  // Small screens show the vertical list (road hidden): step through it on a timer
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || n === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (wrap.offsetParent === null) setActive((a) => (a + 1) % n);
    }, 2600);
    return () => window.clearInterval(id);
  }, [n]);

  if (n === 0) return null;

  return (
    <div className="mt-16">
      {/* Desktop: winding road */}
      <div ref={wrapRef} className="pr-road hidden lg:block" style={{ height: TOP * 2 + BAND }}>
        <svg className="pr-svg" style={{ top: TOP, height: BAND }} viewBox={`0 0 1000 ${BAND}`} preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="prTrail" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="60%" stopColor="var(--accent-2)" />
              <stop offset="100%" stopColor="var(--accent-3)" />
            </linearGradient>
          </defs>
          <path d={d} className="pr-path-base" vectorEffect="non-scaling-stroke" />
          <path d={d} className="pr-path-dash" vectorEffect="non-scaling-stroke" />
          <path ref={trailRef} d={d} className="pr-path-trail" stroke="url(#prTrail)" vectorEffect="non-scaling-stroke" />
        </svg>

        <span ref={cometRef} className="pr-comet" aria-hidden>
          <span />
        </span>

        {steps.map((s, i) => {
          const Icon = iconOf(s.icon);
          const up = i % 2 === 0;
          const node = nodes[i];
          const state = i === active ? "active" : i < active ? "done" : "next";
          return (
            <div key={`${s.title}-${i}`} data-state={state}>
              {/* stop on the road */}
              <span className="pr-node" style={{ left: `${node.x / 10}%`, top: TOP + node.y }}>
                <span className="pr-node__ring" />
                <span className="pr-node__ring pr-node__ring--2" />
                <Icon size={20} />
                <span className="pr-node__num">{i + 1}</span>
              </span>
              {/* stem from card to stop */}
              <span className="pr-stem" style={{ left: `${node.x / 10}%`, top: up ? TOP - 14 : TOP + node.y + 30, height: up ? node.y - 16 : BAND - node.y - 16 }} />
              {/* card */}
              <article
                className="pr-card"
                style={{
                  left: `${node.x / 10}%`,
                  width: `min(300px, ${150 / n}%)`,
                  ...(up ? { bottom: `calc(100% - ${TOP - 14}px)` } : { top: TOP + BAND + 14 }),
                }}
                onMouseEnter={() => (holdRef.current = i)}
                onMouseLeave={() => (holdRef.current = null)}
              >
                <span className="pr-card__big" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <p className="pr-card__step">Step {String(i + 1).padStart(2, "0")}</p>
                <h4 className="pr-card__title">{s.title}</h4>
                <p className="pr-card__text">{s.text}</p>
              </article>
            </div>
          );
        })}
      </div>

      {/* Phones and tablets: vertical road */}
      <ol className="pr-list lg:hidden">
        {steps.map((s, i) => {
          const Icon = iconOf(s.icon);
          const state = i === active ? "active" : i < active ? "done" : "next";
          return (
            <li key={`${s.title}-${i}`} data-state={state} className="pr-list__item">
              <span className="pr-node pr-node--static">
                <span className="pr-node__ring" />
                <Icon size={18} />
                <span className="pr-node__num">{i + 1}</span>
              </span>
              <article className="pr-card pr-card--static">
                <p className="pr-card__step">Step {String(i + 1).padStart(2, "0")}</p>
                <h4 className="pr-card__title">{s.title}</h4>
                <p className="pr-card__text">{s.text}</p>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
