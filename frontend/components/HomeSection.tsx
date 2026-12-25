"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import VelocityMarquee from "./VelocityMarquee";
import { useSettings } from "./SettingsProvider";
import { parseHeadline } from "@/lib/settings";
import {
  ArrowRight, Award, Briefcase, Code2, Layers, MapPin, Monitor, Palette, PenTool, Smartphone, Sparkles, Users, Zap,
} from "lucide-react";

// Icons that orbit the portrait
const orbit = [PenTool, Code2, Palette, Monitor, Layers, Smartphone, Zap, Sparkles];

export default function HomeSection() {
  const settings = useSettings();
  const roles = settings.roles.length ? settings.roles : [settings.title];
  const tech = settings.marquee;
  const headline = parseHeadline(settings.heroHeadline);
  const [roleIndex, setRoleIndex] = useState(0);
  const stage = useRef<HTMLElement>(null);

  // Flip to the next role every 2.4s
  useEffect(() => {
    const t = setInterval(() => setRoleIndex((i) => (i + 1) % roles.length), 2400);
    return () => clearInterval(t);
  }, [roles.length]);

  // Mouse parallax: expose cursor position (-1 … 1) as CSS variables on the section
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    let frame = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    el.addEventListener("mousemove", onMove);
    return () => {
      el.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const parallax = (depth: number): React.CSSProperties => ({
    transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`,
    transition: "transform 0.25s ease-out",
  });

  return (
    <section id="home" ref={stage} className="relative pt-32 md:pt-40 pb-10 overflow-hidden">
      {/* Background: dot grid + soft rings */}
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div aria-hidden className="absolute left-1/2 top-[58%] -translate-x-1/2 w-[1100px] h-[1100px] rounded-full border border-line pointer-events-none" style={parallax(-10)} />
      <div aria-hidden className="absolute left-1/2 top-[66%] -translate-x-1/2 w-[760px] h-[760px] rounded-full border border-line pointer-events-none" style={parallax(-18)} />

      <div className="relative mx-auto max-w-6xl px-6 text-center">
        {/* Availability pill */}
        <div className="animate-pop inline-flex items-center gap-2 rounded-full glass-panel px-4 py-2 text-xs font-medium text-foreground/80">
          <span className="relative flex w-2 h-2">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            <span className="relative w-2 h-2 rounded-full bg-emerald-500" />
          </span>
          Hi, I&apos;m <span className="font-semibold text-foreground">{settings.shortName}</span>
          {settings.availabilityText && <> — {settings.availabilityText}</>}
        </div>

        {/* Headline with word-by-word reveal */}
        <h1 className="mt-7 text-5xl sm:text-6xl lg:text-[5.5rem] font-bold tracking-tight leading-[1.02] text-foreground">
          {headline.map((w, i) => (
            <React.Fragment key={i}>
              <span className="word-mask">
                <span className="word" style={{ animationDelay: `${150 + i * 110}ms` }}>
                  {w.accent ? <span className="font-serif italic font-normal text-gradient pr-1">{w.text}</span> : w.text}
                </span>
              </span>
              {w.br ? <br /> : " "}
            </React.Fragment>
          ))}
        </h1>

        {/* Flipping role */}
        <div className="mt-6 flex items-center justify-center gap-3 text-lg md:text-xl text-muted animate-fade-up" style={{ animationDelay: "750ms" }}>
          <span>I&apos;m a</span>
          <span className="relative inline-block h-[1.6em] overflow-hidden align-bottom">
            <span
              className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
              style={{ transform: `translateY(-${roleIndex * 1.6}em)` }}
            >
              {roles.map((r, i) => (
                <span key={`${r}-${i}`} className="h-[1.6em] leading-[1.6em] font-semibold text-gradient whitespace-nowrap text-left">
                  {r}
                </span>
              ))}
            </span>
          </span>
        </div>

        {/* CTAs */}
        <div className="mt-9 flex flex-wrap justify-center gap-3 animate-fade-up" style={{ animationDelay: "900ms" }}>
          <a href="#work" className="btn-gradient group inline-flex items-center gap-2 px-8 py-4 rounded-full text-sm">
            View my work
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#contact" className="btn-ghost inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-sm">
            Let&apos;s talk
          </a>
        </div>

        {/* Portrait stage */}
        <div className="relative mx-auto mt-12 sm:mt-16 w-full max-w-4xl h-[360px] sm:h-[440px] md:h-[480px]">
          {/* Glow */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-3xl opacity-40 animate-pulse"
            style={{ background: "var(--accent-gradient)" }} />

          {/* Orbit ring with icons */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] sm:w-[400px] sm:h-[400px] md:w-[440px] md:h-[440px] animate-pop" style={{ animationDelay: "1s" }}>
            <div className="orbit absolute inset-0 rounded-full border border-dashed border-accent/30 animate-orbit">
              {orbit.map((Icon, i) => {
                const angle = (360 / orbit.length) * i;
                return (
                  <span
                    key={i}
                    className="absolute left-1/2 top-1/2 -ml-5 -mt-5"
                    style={{ transform: `rotate(${angle}deg) translate(var(--orbit-r)) rotate(-${angle}deg)` }}
                  >
                    <span className="animate-orbit-reverse glass-panel w-10 h-10 rounded-xl grid place-items-center text-accent shadow-lg">
                      <Icon size={17} />
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Portrait */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={parallax(14)}>
            <div className="animate-pop" style={{ animationDelay: "700ms" }}>
              <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full p-[4px] shadow-2xl" style={{ background: "var(--accent-gradient)" }}>
                <div className="relative w-full h-full rounded-full overflow-hidden bg-surface ring-8 ring-surface/70">
                  <Image src={settings.photo || "/alex-avatar.jpg"} alt={settings.fullName} fill loading="eager" className="object-cover scale-105" />
                </div>
                <span className="btn-gradient absolute bottom-3 right-3 w-12 h-12 rounded-full grid place-items-center ring-4 ring-background">
                  <Sparkles size={18} />
                </span>
              </div>
            </div>
          </div>

          {/* Floating stat cards (parallax wrapper + float animation) */}
          <div className="hidden sm:block absolute left-0 md:left-4 top-10" style={parallax(-22)}>
            <div className="animate-pop" style={{ animationDelay: "1.1s" }}>
              <div className="animate-float glass-panel rounded-2xl px-5 py-4 flex items-center gap-3 text-left shadow-xl" style={{ animationDelay: "1.1s" }}>
              <span className="btn-gradient w-11 h-11 rounded-xl grid place-items-center"><Briefcase size={18} /></span>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{settings.statYears}</p>
                <p className="text-xs text-muted mt-1">Years experience</p>
              </div>
            </div>
            </div>
          </div>
          <div className="hidden sm:block absolute left-0 md:left-2 bottom-2" style={parallax(-30)}>
            <div className="animate-pop" style={{ animationDelay: "1.25s" }}>
              <div className="animate-float glass-panel rounded-2xl px-5 py-4 flex items-center gap-3 text-left shadow-xl" style={{ animationDelay: "2s" }}>
              <span className="btn-gradient w-11 h-11 rounded-xl grid place-items-center"><Award size={18} /></span>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{settings.statProjects}</p>
                <p className="text-xs text-muted mt-1">Projects completed</p>
              </div>
            </div>
            </div>
          </div>
          <div className="hidden sm:block absolute right-0 md:right-4 top-16" style={parallax(-26)}>
            <div className="animate-pop" style={{ animationDelay: "1.4s" }}>
              <div className="animate-float glass-panel rounded-2xl px-5 py-4 flex items-center gap-3 text-left shadow-xl" style={{ animationDelay: "1s" }}>
              <span className="btn-gradient w-11 h-11 rounded-xl grid place-items-center"><Users size={18} /></span>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{settings.statClients}</p>
                <p className="text-xs text-muted mt-1">Happy clients</p>
              </div>
            </div>
            </div>
          </div>
          <div className="hidden sm:block absolute right-8 md:right-20 bottom-14" style={parallax(-18)}>
            <div className="animate-pop" style={{ animationDelay: "1.55s" }}>
              <div className="animate-float glass-panel rounded-full px-4 py-2.5 flex items-center gap-2 text-sm font-medium text-foreground shadow-xl" style={{ animationDelay: "3s" }}>
              <MapPin size={15} className="text-accent" /> {settings.location}
            </div>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <a href="#about" className="mt-6 inline-flex flex-col items-center gap-2 text-xs text-muted hover:text-foreground transition-colors" aria-label="Scroll to About">
          <span className="w-6 h-10 rounded-full border-2 border-current/40 flex justify-center pt-2">
            <span className="w-1 h-2 rounded-full bg-accent animate-scroll-dot" />
          </span>
          Scroll to explore
        </a>
      </div>

      {/* Creative marquee: two crossing bands that react to scrolling */}
      <div className="hero-marquee relative mt-8 sm:mt-14 h-40 md:h-52">
        {/* back band — dark, small caps, runs the other way */}
        <div className="hm-back absolute -inset-x-10 top-1/2 -translate-y-1/2 rotate-[3deg]">
          <VelocityMarquee speed={40} direction={-1} skew={false} className="py-4">
            {tech.map((t, i) => (
              <span key={i} className="hm-back__item flex items-center gap-6 pr-6 font-mono text-xs uppercase tracking-[0.25em] whitespace-nowrap">
                <span className="hm-back__num">{String(i + 1).padStart(2, "0")}</span>
                {t}
                <span className="w-6 h-px bg-current opacity-40" />
              </span>
            ))}
          </VelocityMarquee>
        </div>

        {/* front band — gradient, big type alternating solid / outline */}
        <div className="hm-front absolute -inset-x-10 top-1/2 -translate-y-1/2 -rotate-[2.5deg]">
          <span aria-hidden className="hm-front__shine" />
          <VelocityMarquee speed={70} className="py-5 md:py-6">
            {tech.map((t, i) => (
              <span key={i} className="flex items-center whitespace-nowrap">
                <span className={`hm-word px-6 md:px-8 text-3xl md:text-5xl font-black tracking-tight ${i % 2 ? "is-outline" : ""}`}>
                  {t}
                </span>
                <Sparkles aria-hidden size={26} className="hm-star shrink-0" />
              </span>
            ))}
          </VelocityMarquee>
        </div>
      </div>
    </section>
  );
}
