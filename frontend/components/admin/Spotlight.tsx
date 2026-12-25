"use client";

/** Wraps dashboard cards so a soft light follows the cursor (sets --mx / --my). */
export default function Spotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={className}
      onMouseMove={(e) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-spot]");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}
