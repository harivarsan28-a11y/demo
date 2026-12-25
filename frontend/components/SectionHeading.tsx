"use client";

import React from "react";
import { useSettings } from "./SettingsProvider";
import type { SiteSettings } from "@/lib/settings";

export type SectionKey = "About" | "Resume" | "Services" | "Work" | "Tools" | "Testimonials" | "Blog";

interface SectionHeadingProps {
  index: string;
  /** Which section's label, heading and subtitle to use (edited in Admin → Settings → Section headings). */
  section: SectionKey;
}

/** "Selected *work*." → "Selected <gradient>work</gradient>." */
function withAccent(text: string): React.ReactNode {
  return text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("*") && part.endsWith("*") ? (
        <span key={i} className="text-gradient">
          {part.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    );
}

export default function SectionHeading({ index, section }: SectionHeadingProps) {
  const s = useSettings();
  const eyebrow = s[`sec${section}Eyebrow` as keyof SiteSettings] as string;
  const title = s[`sec${section}Title` as keyof SiteSettings] as string;
  const subtitle = s[`sec${section}Subtitle` as keyof SiteSettings] as string;
  return (
    <div className="mb-12 md:mb-16">
      <div className="flex items-center gap-3 mb-4">
        <span className="eyebrow">{index}</span>
        <span className="h-px w-10" style={{ background: "var(--accent-gradient)" }} />
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      </div>
      <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">{withAccent(title)}</h2>
      {subtitle && <p className="mt-4 max-w-2xl text-muted text-base md:text-lg">{subtitle}</p>}
    </div>
  );
}
