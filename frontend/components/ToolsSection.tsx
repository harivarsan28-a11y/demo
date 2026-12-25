"use client";

import React, { useState } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import ToolsCarousel3D from "./ToolsCarousel3D";
import type { Tool } from "@/lib/types";

type Effect = "flip" | "tilt" | "glow" | "shine";

// Each row of four shows all four effects; rows are shifted so columns differ too.
const effects: Effect[] = ["flip", "tilt", "glow", "shine"];
type ToolWithEffect = Tool & { effect: Effect };

/** Gives each tool its hover effect: every row of four shows all four, rows shifted. */
const withEffects = (tools: Tool[]): ToolWithEffect[] => {
  const groupIndex = new Map<string, number>();
  const seen = new Map<string, number>();
  return tools.map((t) => {
    if (!groupIndex.has(t.group)) groupIndex.set(t.group, groupIndex.size);
    const ti = seen.get(t.group) ?? 0;
    seen.set(t.group, ti + 1);
    return { ...t, effect: effects[(ti + groupIndex.get(t.group)!) % 4] };
  });
};

const effectLabel: Record<Effect, string> = { flip: "Flip", tilt: "Tilt", glow: "Glow", shine: "Shine" };

function Badge({ short }: { short: string }) {
  return (
    <span className="tc-badge relative w-14 h-14 rounded-2xl grid place-items-center font-mono text-xl font-bold">
      {short}
    </span>
  );
}

function ToolCard({ tool, index }: { tool: ToolWithEffect; index: number }) {
  const [flipped, setFlipped] = useState(false);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool.effect !== "tilt" && tool.effect !== "glow") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--tx", `${(0.5 - y) * 20}deg`);
    el.style.setProperty("--ty", `${(x - 0.5) * 20}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--tx", "0deg");
    e.currentTarget.style.setProperty("--ty", "0deg");
  };

  const front = (
    <>
      <div className="flex items-start justify-between">
        <Badge short={tool.short} />
        <span className="font-mono text-[10px] text-muted">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="mt-auto">
        <p className="tc-group font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{tool.group}</p>
        <p className="tc-name mt-1 text-lg font-bold text-foreground">{tool.name}</p>
        <p className="tc-note text-sm text-muted">{tool.note}</p>
      </div>
    </>
  );

  return (
    <div
      className={`tool-card tc-${tool.effect} ${flipped ? "is-flipped" : ""}`}
      style={{ "--brand": tool.color, "--i": index } as React.CSSProperties}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={() => tool.effect === "flip" && setFlipped((f) => !f)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (tool.effect === "flip" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
      aria-label={`${tool.name} — ${tool.note}`}
    >
      {tool.effect === "flip" ? (
        <div className="tc-flipper relative h-full">
          <div className="tc-face card absolute inset-0 p-5 flex flex-col">{front}</div>
          <div className="tc-face tc-back absolute inset-0 rounded-[inherit] p-5 flex flex-col justify-between">
            <span className="font-mono text-4xl font-black opacity-90">{tool.short}</span>
            <div>
              <p className="text-lg font-bold">{tool.name}</p>
              <p className="text-sm opacity-85">{tool.note}</p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{tool.group}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="tc-body card relative h-full p-5 flex flex-col overflow-hidden">
          {tool.effect === "glow" && <span aria-hidden className="tc-ring" />}
          {tool.effect === "shine" && <span aria-hidden className="tc-sweep" />}
          {tool.effect === "tilt" && <span aria-hidden className="tc-glare" />}
          <span aria-hidden className="tc-ghost font-mono font-black">{tool.short}</span>
          <div className="relative flex flex-col h-full">{front}</div>
        </div>
      )}
      <span className="sr-only">{effectLabel[tool.effect]} effect</span>
    </div>
  );
}

export default function ToolsSection({ tools: list }: { tools: Tool[] }) {
  const tools = withEffects(list);
  return (
    <section id="tools" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="✦" section="Tools" />
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {tools.map((t, i) => (
            <Reveal key={`${t.name}-${i}`} delay={(i % 4) * 90 + Math.floor(i / 4) * 60} variant={i % 2 ? "flip" : "tilt"}>
              <ToolCard tool={t} index={i} />
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center font-mono text-[11px] text-muted">Hover the cards — each one moves differently ✦</p>
      </div>

      {/* Tools ring: 3D carousel that spins like a marquee */}
      <div className="mx-auto max-w-6xl px-6">
        <ToolsCarousel3D tools={tools} />
      </div>
    </section>
  );
}
