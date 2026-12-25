"use client";

import React, { useEffect, useRef } from "react";

/** Thin gradient bar at the top of the window showing how far the page is scrolled. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="fixed top-0 inset-x-0 z-[70] h-[3px]">
      <div ref={bar} className="h-full origin-left" style={{ background: "var(--accent-gradient)", transform: "scaleX(0)" }} />
    </div>
  );
}
