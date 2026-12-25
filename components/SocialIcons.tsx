"use client";

import React from "react";
import type { socialKeys } from "@/lib/settings";

type Key = (typeof socialKeys)[number];

const brand: Record<Key, { bg: string; glow: string }> = {
  linkedin: { bg: "#0A66C2", glow: "#0A66C2" },
  github: { bg: "linear-gradient(135deg, #24292f, #57606a)", glow: "#57606a" },
  instagram: { bg: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)", glow: "#d6249f" },
  dribbble: { bg: "#EA4C89", glow: "#EA4C89" },
  behance: { bg: "#1769FF", glow: "#1769FF" },
  twitter: { bg: "linear-gradient(135deg, #0f1419, #3a3f45)", glow: "#3a3f45" },
};

function Glyph({ k }: { k: Key }) {
  switch (k) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "dribbble":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8.6 3.2c3.5 4.6 5.5 9.3 7.1 17.4M3 10.4c5.3.4 10.6-.6 15.4-4.6M5.6 19c3.2-4.2 7.8-6 15.6-4.3" />
        </svg>
      );
    case "behance":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M8.3 11.2c1-.5 1.6-1.3 1.6-2.5 0-2.3-1.7-2.9-3.7-2.9H.8v12.4h5.6c2.1 0 4.1-1 4.1-3.4 0-1.5-.7-2.6-2.2-3.6zM3.3 7.9h2.4c.9 0 1.7.3 1.7 1.3s-.6 1.4-1.5 1.4H3.3V7.9zm2.7 8.2H3.3v-3.4H6c1.1 0 1.8.5 1.8 1.7s-.8 1.7-1.8 1.7zM15.4 6.7h5.1v1.4h-5.1V6.7zm2.6 2.6c-3 0-4.6 2.3-4.6 5 0 2.8 1.7 4.9 4.6 4.9 2.2 0 3.6-1 4.3-3.1h-2.2c-.3.8-1.2 1.2-2 1.2-1.5 0-2.3-.9-2.3-2.4h6.6c.1-3-1.5-5.6-4.4-5.6zm-2.2 4c.1-1.2.9-2 2.1-2 1.3 0 1.9.8 2 2h-4.1z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" />
        </svg>
      );
  }
}

/**
 * Round social buttons: each floats gently, leans toward the cursor (magnetic),
 * and on hover fills with the network's own colours, spins its icon and shows a label.
 */
export default function SocialIcons({ items }: { items: { key: Key; href: string; label: string }[] }) {
  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.35;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
    el.style.setProperty("--tx", `${x}px`);
    el.style.setProperty("--ty", `${y}px`);
  };
  const onLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty("--tx", "0px");
    e.currentTarget.style.setProperty("--ty", "0px");
  };

  if (items.length === 0) return null;
  return (
    <div className="si">
      <p className="si-label">Follow me</p>
      <ul className="si-list">
        {items.map((s, i) => (
          <li key={s.key} style={{ "--i": i, "--brand": brand[s.key].bg, "--glow": brand[s.key].glow } as React.CSSProperties}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="si-btn" aria-label={s.label} onMouseMove={onMove} onMouseLeave={onLeave}>
              <span className="si-fill" aria-hidden />
              <span className="si-ring" aria-hidden />
              <span className="si-icon"><Glyph k={s.key} /></span>
              <span className="si-tip">{s.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
