"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Tool } from "@/lib/types";

/**
 * A 3D ring of tool tiles that spins like a marquee. The tile facing you comes
 * forward and lights up, tiles at the back dim and show their coloured back.
 * Scroll speeds it up, hovering slows it, and you can drag it to spin by hand.
 */
export default function ToolsCarousel3D({ tools }: { tools: Tool[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);
  const dragRef = useRef<{ x: number; angle: number } | null>(null);
  const angleRef = useRef(0);
  const [front, setFront] = useState(0);
  const n = tools.length;

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring || n === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(ring.querySelectorAll<HTMLElement>(".c3-item"));
    const step = 360 / n;

    let radius = 300;
    const layout = () => {
      const w = stage.clientWidth;
      const tile = w < 640 ? 92 : 118;
      stage.style.setProperty("--tile", `${tile}px`);
      // Ring big enough for the tiles, but never wider than the stage
      radius = Math.min(Math.max(((tile + 78) * n) / (2 * Math.PI), 180), w * 0.42);
      items.forEach((el, i) => (el.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`));
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(stage);

    let last = performance.now();
    let lastY = window.scrollY;
    let vel = 0;
    let mul = 1;
    let shownFront = -1;
    let raf = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      vel += (dy - vel) * 0.1;
      mul += ((hoverRef.current ? 0.12 : 1) - mul) * 0.06;

      if (visible) {
        if (!dragRef.current && !reduce) {
          angleRef.current -= (14 + Math.min(Math.abs(vel) * 3, 90)) * mul * dt;
        }
        const a = angleRef.current;
        ring.style.transform = `translateZ(${-radius}px) rotateY(${a}deg)`;

        // Light each tile by how much it faces the viewer
        let best = 0;
        let bestCos = -2;
        items.forEach((el, i) => {
          const c = Math.cos(((a + i * step) * Math.PI) / 180); // 1 = facing you
          el.style.setProperty("--face", ((c + 1) / 2).toFixed(3));
          if (c > bestCos) {
            bestCos = c;
            best = i;
          }
        });
        if (best !== shownFront) {
          shownFront = best;
          items.forEach((el, i) => el.toggleAttribute("data-front", i === best));
          setFront(best);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [n]);

  // Drag to spin
  const onDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, angle: angleRef.current };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    angleRef.current = dragRef.current.angle + (e.clientX - dragRef.current.x) * 0.35;
  };
  const onUp = () => (dragRef.current = null);

  if (n === 0) return null;
  const current = tools[front];

  return (
    <div className="mt-20">
      <div
        ref={stageRef}
        className="c3-stage"
        onMouseEnter={() => (hoverRef.current = true)}
        onMouseLeave={() => (hoverRef.current = false)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-label="Tools I use, shown on a spinning ring"
        role="img"
      >
        <span aria-hidden className="c3-floor" />
        <div className="c3-tilt">
          <div ref={ringRef} className="c3-ring">
            {tools.map((t, i) => (
              <div key={`${t.name}-${i}`} className="c3-item" style={{ "--brand": t.color } as React.CSSProperties}>
                <div className="c3-card">
                  <div className="c3-face c3-face--front">
                    <span className="c3-icon">
                      <span className="c3-icon__shine" />
                      {t.short}
                    </span>
                    <span className="c3-name">{t.name}</span>
                  </div>
                  <div className="c3-face c3-face--back" aria-hidden>
                    <span>{t.short}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Caption for the tile in front */}
      <div className="mt-2 flex flex-col items-center text-center" aria-live="polite">
        <span className="c3-caption" style={{ "--brand": current.color } as React.CSSProperties} key={front}>
          <span className="c3-caption__dot" />
          <strong>{current.name}</strong>
          <span className="text-muted">— {current.note}</span>
        </span>
        <p className="mt-3 font-mono text-[11px] text-muted">
          {current.group} · drag to spin · {pad(front + 1)} / {pad(n)}
        </p>
      </div>
    </div>
  );
}

const pad = (v: number) => String(v).padStart(2, "0");
