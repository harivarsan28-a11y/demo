"use client";

import React, { useEffect, useRef } from "react";

interface Props {
  children: React.ReactNode;
  /** base speed in px per second */
  speed?: number;
  /** 1 = moves left, -1 = moves right */
  direction?: 1 | -1;
  /** slant the track while the page is scrolling fast */
  skew?: boolean;
  className?: string;
  trackClassName?: string;
}

/**
 * Infinite marquee that reacts to page scrolling: it speeds up with scroll velocity,
 * reverses when you scroll up, slants while moving fast, and slows down on hover.
 */
export default function VelocityMarquee({
  children,
  speed = 60,
  direction = 1,
  skew = true,
  className = "",
  trackClassName = "",
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let velocity = 0; // smoothed px per frame of scroll
    let scrollDir = 1;
    let hoverMul = 1;
    let visible = true;
    let raf = 0;

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      velocity += (dy - velocity) * 0.12;
      if (Math.abs(dy) > 0.5) scrollDir = dy > 0 ? 1 : -1;

      hoverMul += ((hoverRef.current ? 0.15 : 1) - hoverMul) * 0.08;

      if (visible) {
        const half = track.scrollWidth / 2;
        const boost = 1 + Math.min(Math.abs(velocity) * 0.25, 5);
        x -= speed * boost * hoverMul * direction * scrollDir * dt;
        if (half > 0) {
          if (x <= -half) x += half;
          if (x > 0) x -= half;
        }
        const slant = skew ? Math.max(-10, Math.min(10, -velocity * 0.4)) : 0;
        track.style.transform = `translate3d(${x}px,0,0) skewX(${slant}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [speed, direction, skew]);

  return (
    <div
      ref={rootRef}
      className={`overflow-hidden ${className}`}
      onMouseEnter={() => (hoverRef.current = true)}
      onMouseLeave={() => (hoverRef.current = false)}
    >
      <div ref={trackRef} className={`flex w-max will-change-transform ${trackClassName}`}>
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
