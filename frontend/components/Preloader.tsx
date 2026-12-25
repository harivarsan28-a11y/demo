"use client";

import { useEffect, useRef, useState } from "react";
import LogoMark from "./LogoMark";
import { useSettings } from "./SettingsProvider";

const DURATION = 2700; // counting time, ms; the exit adds ~0.7s for about 3.4s in all
const EXIT = 750;

/**
 * Full-screen loading screen shown when the site opens: the logo draws itself
 * inside a filling ring, the name rises letter by letter and a counter runs to
 * 100, then the screen lifts away like a curtain.
 */
export default function Preloader() {
  const st = useSettings();
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<"load" | "exit" | "done">("load");
  const raf = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduce ? 600 : DURATION;
    document.documentElement.classList.add("is-preloading");
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - t, 3); // fast start, gentle finish
      setPct(Math.round(eased * 100));
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else {
        setPhase("exit");
        document.documentElement.classList.remove("is-preloading");
        window.setTimeout(() => setPhase("done"), reduce ? 200 : EXIT);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      document.documentElement.classList.remove("is-preloading");
    };
  }, []);

  if (phase === "done") return null;

  const R = 74;
  const C = 2 * Math.PI * R;
  const name = st.shortName || "Portfolio";

  return (
    <div className={`pl ${phase === "exit" ? "pl--exit" : ""}`} role="status" aria-live="polite" aria-label={`Loading ${pct}%`}>
      <span className="pl__panel pl__panel--a" aria-hidden />
      <span className="pl__panel pl__panel--b" aria-hidden />
      <div className="pl__glow" aria-hidden />

      <div className="pl__center">
        <div className="pl__mark">
          <svg className="pl__ring" viewBox="0 0 170 170" aria-hidden>
            <defs>
              <linearGradient id="plRing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--accent, #1d4ed8)" />
                <stop offset="100%" stopColor="var(--accent-3, #0ea5e9)" />
              </linearGradient>
            </defs>
            <circle cx="85" cy="85" r={R} fill="none" stroke="var(--line)" strokeWidth="2" />
            <circle cx="85" cy="85" r={R + 10} fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 7" className="pl__orbit" />
            <circle
              cx="85" cy="85" r={R} fill="none" stroke="url(#plRing)" strokeWidth="3.5" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 85 85)"
            />
            {/* comet at the head of the ring */}
            <circle className="pl__head" r="5" fill="var(--accent-3, #0ea5e9)"
              cx={85 + R * Math.cos((pct / 100) * 2 * Math.PI - Math.PI / 2)}
              cy={85 + R * Math.sin((pct / 100) * 2 * Math.PI - Math.PI / 2)} />
          </svg>
          <LogoMark initials={name} size={96} className="pl__logo" />
        </div>

        <p className="pl__name" aria-hidden>
          {[...name].map((ch, i) => (
            <span key={i} style={{ animationDelay: `${0.55 + i * 0.06}s` }}>{ch}</span>
          ))}
          <span className="pl__dot" style={{ animationDelay: `${0.55 + name.length * 0.06}s` }}>.</span>
        </p>
        <p className="pl__tag">{st.tagline}</p>
      </div>

      <div className="pl__foot" aria-hidden>
        <span className="pl__hint">{pct < 40 ? "Warming up" : pct < 80 ? "Drawing the pixels" : "Almost there"}</span>
        <span className="pl__count">{String(pct).padStart(3, "0")}<small>%</small></span>
      </div>
      <div className="pl__bar" aria-hidden><span style={{ transform: `scaleX(${pct / 100})` }} /></div>
    </div>
  );
}
