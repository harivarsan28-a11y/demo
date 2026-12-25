"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

const R = 26;
const C = 2 * Math.PI * R;

/** Floating back-to-top button with a scroll-progress ring. */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [launch, setLaunch] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, y / max) : 0;
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C * (1 - p));
      if (pctRef.current) pctRef.current.textContent = `${Math.round(p * 100)}%`;
      setVisible((v) => (v === y > 500 ? v : y > 500));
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
  }, []);

  const toTop = () => {
    setLaunch(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setLaunch(false), 900);
  };

  return (
    <button
      onClick={toTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      className={`to-top group fixed right-5 bottom-6 md:right-8 md:bottom-8 z-40 w-16 h-16 rounded-full cursor-pointer ${
        visible ? "is-visible" : ""
      } ${launch ? "is-launching" : ""}`}
    >
      {/* progress ring */}
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="toTopRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-3)" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r={R} fill="none" strokeWidth="3" className="stroke-[color:var(--line)]" />
        <circle
          ref={ringRef}
          cx="32"
          cy="32"
          r={R}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          stroke="url(#toTopRing)"
          strokeDasharray={C}
          strokeDashoffset={C}
          style={{ transition: "stroke-dashoffset 120ms linear" }}
        />
      </svg>

      {/* inner glass disc */}
      <span className="to-top__disc absolute inset-[7px] rounded-full grid place-items-center overflow-hidden">
        <span className="to-top__arrows relative w-5 h-5">
          <ArrowUp size={20} className="to-top__a absolute inset-0" />
          <ArrowUp size={20} className="to-top__b absolute inset-0" />
        </span>
      </span>

      {/* percentage tooltip */}
      <span
        ref={pctRef}
        className="to-top__pct absolute right-full mr-3 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 font-mono text-[11px] glass-panel text-foreground whitespace-nowrap"
      >
        0%
      </span>
    </button>
  );
}
