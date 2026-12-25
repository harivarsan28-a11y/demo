"use client";

import React, { useEffect, useRef } from "react";

/** Fixed page-wide backdrop: drifting aurora blobs, film grain, and a glow that follows the cursor. */
export default function Atmosphere() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    let frame = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`;
        el.style.opacity = "1";
        // Card spotlight: tell the hovered card where the cursor is
        const card = (e.target as Element | null)?.closest?.(".card") as HTMLElement | null;
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="aurora-blob animate-drift-1 -top-48 -left-40 w-[640px] h-[640px]" style={{ background: "var(--accent-3)" }} />
      <div className="aurora-blob animate-drift-2 top-1/3 -right-52 w-[600px] h-[600px]" style={{ background: "var(--accent-2)" }} />
      <div className="aurora-blob animate-drift-3 -bottom-56 left-1/4 w-[700px] h-[520px]" style={{ background: "var(--accent-3)" }} />
      <div className="aurora-blob animate-drift-2 top-[55%] left-[8%] w-[420px] h-[420px]" style={{ background: "var(--accent-2)" }} />
      <div className="aurora-blob animate-drift-1 top-[12%] left-[55%] w-[380px] h-[380px]" style={{ background: "#22d3ee" }} />
      <div
        ref={glowRef}
        className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full opacity-0 transition-opacity duration-700"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent-2) 14%, transparent), transparent 65%)" }}
      />
      <div className="noise absolute inset-0" />
    </div>
  );
}
