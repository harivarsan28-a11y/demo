"use client";

import { useId } from "react";

/**
 * The site's one-letter mark, from the first letter of the name. For "H" the
 * crossbar is a rising swoosh and the right stem's top floats off as a dot, so it
 * also reads "Hi". The letter has a 3D extrusion behind it. On load the strokes
 * draw in and the dot drops into place with a ripple; then a glint runs along the
 * swoosh and the dot hops every few seconds. Hover tilts the tile in 3D and
 * deepens the extrusion. Any other first letter is set as bold type.
 */
const STEM_L = "M12 10.5 V29.5";
const SWOOSH = "M12 24.5 C17 24.5 21.5 17.2 28 17.6";
const STEM_R = "M28 17.6 V29.5";

export default function LogoMark({ initials, size = 40, className = "" }: { initials: string; size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const letter = (initials.trim()[0] || "H").toUpperCase();
  const isH = letter === "H";
  return (
    <span className={`logo-mark ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent, #1d4ed8)" />
            <stop offset="55%" stopColor="var(--accent-2, #2563eb)" />
            <stop offset="100%" stopColor="var(--accent-3, #0ea5e9)" />
          </linearGradient>
          <linearGradient id={`gl-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`sh-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`cp-${id}`}>
            <rect x="1" y="1" width="38" height="38" rx="12" />
          </clipPath>
        </defs>

        <g clipPath={`url(#cp-${id})`}>
          <rect x="1" y="1" width="38" height="38" rx="12" fill={`url(#lg-${id})`} />
          {/* soft orb + glass gloss */}
          <circle cx="31" cy="33" r="13" fill="#fff" opacity="0.12" />
          <rect x="1" y="1" width="38" height="18" fill={`url(#gl-${id})`} />
          {/* light sweep (moves on hover) */}
          <rect className="logo-mark__shine" x="-30" y="-5" width="16" height="50" fill={`url(#sh-${id})`} transform="rotate(18 20 20)" />
        </g>
        <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" fill="none" stroke="#fff" strokeOpacity="0.35" />

        {isH ? (
          <>
            {/* 3D extrusion: the same strokes, offset and darker, sit behind the letter */}
            <g className="logo-mark__depth" fill="none" stroke="#0b1f5c" strokeOpacity="0.38" strokeLinecap="round" strokeLinejoin="round">
              <path d={STEM_L} strokeWidth="4.2" />
              <path d={SWOOSH} strokeWidth="3.6" />
              <path d={STEM_R} strokeWidth="4.2" />
              <circle cx="28" cy="10.6" r="2.5" fill="#0b1f5c" fillOpacity="0.38" stroke="none" />
            </g>
            <g className="logo-mark__ink" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
              <path pathLength={1} d={STEM_L} strokeWidth="4.2" />
              {/* the crossbar is a rising swoosh */}
              <path pathLength={1} d={SWOOSH} strokeWidth="3.6" style={{ animationDelay: "0.18s" }} />
              <path pathLength={1} d={STEM_R} strokeWidth="4.2" style={{ animationDelay: "0.34s" }} />
            </g>
            {/* a glint of light that runs along the swoosh now and then */}
            <path className="logo-mark__glint" pathLength={1} d={SWOOSH} fill="none" stroke="var(--accent-3, #7dd3fc)" strokeWidth="2" strokeLinecap="round" />
            {/* the floating dot, with a ripple ring */}
            <circle className="logo-mark__ripple" cx="28" cy="10.6" r="2.5" fill="none" stroke="#fff" strokeWidth="1" />
            <circle className="logo-mark__dot" cx="28" cy="10.6" r="2.5" fill="#fff" />
          </>
        ) : (
          <text x="20" y="27" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily="var(--font-geist-sans), system-ui, sans-serif">
            {letter}
          </text>
        )}

      </svg>
    </span>
  );
}
