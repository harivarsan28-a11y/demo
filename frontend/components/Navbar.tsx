"use client";

import Link from "next/link";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Mail, Moon, Palette, Sun } from "lucide-react";
import { Mode, ThemeOption, gradientOf } from "./theme";
import { useSettings } from "./SettingsProvider";
import LogoMark from "./LogoMark";

interface NavbarProps {
  theme: ThemeOption;
  options: ThemeOption[];
  onThemeChange: (t: ThemeOption) => void;
  mode: Mode;
  onToggleMode: () => void;
}

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#resume", label: "Resume" },
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

type Box = { left: number; width: number; on: boolean };

/** Text that rolls up to a copy of itself on hover. */
function RollText({ children }: { children: string }) {
  return (
    <span className="roll-text">
      <span className="roll-text__a">{children}</span>
      <span className="roll-text__b" aria-hidden>
        {children}
      </span>
    </span>
  );
}

export default function Navbar({ theme, options, onThemeChange, mode, onToggleMode }: NavbarProps) {
  const st = useSettings();
  const [active, setActive] = useState("/#home");
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [line, setLine] = useState<Box>({ left: 0, width: 0, on: false }); // active underline
  const [hover, setHover] = useState<Box>({ left: 0, width: 0, on: false }); // hover bubble
  const paletteRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Position of a link inside the list. (offsetLeft is unreliable here: the links'
  // entrance animation leaves a transform that changes their offsetParent.)
  const boxOf = (el: HTMLElement) => {
    const ul = listRef.current;
    const r = el.getBoundingClientRect();
    return { left: ul ? r.left - ul.getBoundingClientRect().left : 0, width: r.width };
  };

  // Glass bar after leaving the top + scroll progress for the logo ring
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`/#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((l) => {
      const el = document.getElementById(l.href.slice(2));
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Slide the underline to the active link
  useLayoutEffect(() => {
    const place = () => {
      const el = linkRefs.current[active];
      if (!el) return;
      const b = boxOf(el);
      setLine({ left: b.left + 14, width: b.width - 28, on: true });
    };
    place();
    const t = setTimeout(place, 400);
    const t2 = setTimeout(place, 1200); // after the links' entrance animation
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
      window.removeEventListener("resize", place);
    };
  }, [active, scrolled]);

  // Close the palette on outside click / Escape; close the menu on Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) setPaletteOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const R = 22; // logo progress ring radius
  const C = 2 * Math.PI * R;

  return (
    <>
      <header className="nav-drop fixed inset-x-0 top-0 z-50">
        <div
          className={`mx-auto transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
            scrolled ? "max-w-6xl px-3 pt-3" : "max-w-7xl px-5 pt-5"
          }`}
        >
          <nav
            className={`nav-bar relative flex items-center justify-between gap-3 rounded-[22px] transition-all duration-500 ${
              scrolled ? "is-glass px-3 py-2" : "px-2 py-2"
            }`}
          >
            {/* ── Logo with scroll-progress ring ── */}
            <Link href="/#home" className="group flex items-center gap-3" aria-label={`${st.shortName} — home`}>
              <span className="relative grid place-items-center w-12 h-12">
                <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="24" cy="24" r={R} fill="none" strokeWidth="2" className="stroke-[color:var(--line)]" />
                  <circle
                    cx="24"
                    cy="24"
                    r={R}
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    stroke="url(#navRing)"
                    strokeDasharray={C}
                    strokeDashoffset={C * (1 - progress)}
                    style={{ transition: "stroke-dashoffset 120ms linear" }}
                  />
                  <defs>
                    <linearGradient id="navRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" />
                      <stop offset="100%" stopColor="var(--accent-3)" />
                    </linearGradient>
                  </defs>
                </svg>
                <LogoMark initials={st.shortName} size={36} />
              </span>
              <span className="hidden sm:flex flex-col leading-none">
                <span className="font-bold tracking-tight text-foreground">
                  {st.shortName}<span className="text-accent">.</span>
                </span>
                <span className="mt-1 text-[10px] font-mono uppercase tracking-[0.2em] text-muted">
                  {st.tagline}
                </span>
              </span>
            </Link>

            {/* ── Centre links: hover bubble + sliding underline ── */}
            <ul
              ref={listRef}
              className="relative hidden lg:flex items-center"
              onMouseLeave={() => setHover((h) => ({ ...h, on: false }))}
            >
              <span
                aria-hidden
                className="nav-bubble absolute top-1/2 -translate-y-1/2 h-10 rounded-full"
                style={{ left: hover.left, width: hover.width, opacity: hover.on ? 1 : 0 }}
              />
              <span
                aria-hidden
                className="absolute bottom-0 h-[3px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
                style={{
                  left: line.left,
                  width: line.width,
                  opacity: line.on ? 1 : 0,
                  background: "var(--accent-gradient)",
                  boxShadow: "0 0 12px color-mix(in srgb, var(--accent) 70%, transparent)",
                }}
              />
              {links.map((l, i) => {
                const isActive = active === l.href;
                return (
                  <li key={l.href} className="nav-item" style={{ animationDelay: `${180 + i * 60}ms` }}>
                    <Link
                      ref={(el) => {
                        linkRefs.current[l.href] = el;
                      }}
                      href={l.href}
                      onClick={() => setActive(l.href)}
                      onMouseEnter={(e) =>
                        setHover({ ...boxOf(e.currentTarget), on: true })
                      }
                      className={`relative z-10 block px-[14px] py-3 text-sm font-medium transition-colors duration-300 ${
                        isActive ? "text-accent" : "text-muted hover:text-foreground"
                      }`}
                      aria-current={isActive ? "true" : undefined}
                    >
                      <RollText>{l.label}</RollText>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* ── Actions ── */}
            <div className="flex items-center gap-2">
              {/* Light / dark switch */}
              <button
                onClick={onToggleMode}
                role="switch"
                aria-checked={mode === "dark"}
                aria-label="Toggle dark mode"
                title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                className="mode-switch relative w-[60px] h-8 rounded-full cursor-pointer"
              >
                <Sun size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" />
                <Moon size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
                <span
                  className={`mode-switch__knob absolute top-1 left-1 w-6 h-6 rounded-full grid place-items-center transition-transform duration-500 ease-[cubic-bezier(0.68,-0.5,0.3,1.5)] ${
                    mode === "dark" ? "translate-x-7" : "translate-x-0"
                  }`}
                >
                  {mode === "dark" ? <Moon size={12} /> : <Sun size={12} />}
                </span>
              </button>

              {/* Palette */}
              <div className="relative" ref={paletteRef}>
                <button
                  onClick={() => setPaletteOpen((o) => !o)}
                  className={`btn-ghost w-10 h-10 rounded-full grid place-items-center cursor-pointer ${
                    paletteOpen ? "!text-accent" : ""
                  }`}
                  title="Change theme color"
                  aria-label="Change theme color"
                  aria-expanded={paletteOpen}
                >
                  <Palette size={17} className={`transition-transform duration-500 ${paletteOpen ? "rotate-180" : ""}`} />
                </button>
                {paletteOpen && (
                  <div className="palette-pop absolute right-0 top-full mt-3 w-64 p-4 rounded-3xl glass-panel shadow-2xl">
                    <p className="eyebrow mb-3 !text-muted">Accent color</p>
                    <div className="grid grid-cols-4 gap-2">
                      {options.map((o, i) => (
                        <button
                          key={o.name}
                          onClick={() => {
                            onThemeChange(o);
                            setPaletteOpen(false);
                          }}
                          className="palette-swatch group flex flex-col items-center gap-1.5 cursor-pointer"
                          style={{ animationDelay: `${i * 35}ms` }}
                          title={o.name}
                        >
                          <span
                            className={`w-10 h-10 rounded-full transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12 ${
                              theme.name === o.name ? "ring-2 ring-offset-2 ring-offset-surface ring-accent scale-110" : ""
                            }`}
                            style={{ background: gradientOf(o[mode]) }}
                          />
                          <span className="text-[10px] text-muted">{o.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Hire me — arrow swaps on hover */}
              <Link
                href="/#contact"
                className="btn-gradient group hidden sm:inline-flex items-center gap-2 pl-5 pr-1.5 py-1.5 rounded-full text-sm font-semibold"
              >
                Hire me
                <span className="relative w-7 h-7 rounded-full bg-white/25 overflow-hidden">
                  <ArrowUpRight
                    size={15}
                    className="absolute inset-0 m-auto transition-transform duration-300 group-hover:translate-x-5 group-hover:-translate-y-5"
                  />
                  <ArrowUpRight
                    size={15}
                    className="absolute inset-0 m-auto -translate-x-5 translate-y-5 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0"
                  />
                </span>
              </Link>

              {/* Burger → X */}
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className={`burger grid place-items-center lg:hidden relative z-[90] btn-ghost w-11 h-11 rounded-full cursor-pointer ${
                  menuOpen ? "is-open" : ""
                }`}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
              >
                <span />
                <span />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* ── Mobile menu: circular reveal from the burger ── */}
      <div
        className={`menu-reveal lg:hidden fixed inset-0 z-[45] flex flex-col ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="absolute inset-0 bg-grid opacity-60 pointer-events-none" />
        <nav className="relative flex-1 flex flex-col justify-center px-8 gap-1 pt-24">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => {
                setActive(l.href);
                setMenuOpen(false);
              }}
              className="menu-link group flex items-baseline gap-4 py-1.5"
              style={{ transitionDelay: menuOpen ? `${200 + i * 60}ms` : "0ms" }}
            >
              <span className="font-mono text-xs text-muted w-6">0{i + 1}</span>
              <span
                className={`text-[2.6rem] leading-tight font-bold tracking-tight transition-all duration-300 group-hover:translate-x-2 ${
                  active === l.href ? "text-gradient" : "text-foreground group-hover:text-accent"
                }`}
              >
                {l.label}
              </span>
            </Link>
          ))}
        </nav>
        <div
          className="menu-link relative p-8 flex flex-col gap-3"
          style={{ transitionDelay: menuOpen ? "650ms" : "0ms" }}
        >
          <a
            href={`mailto:${st.email}`}
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent"
          >
            <Mail size={15} /> {st.email}
          </a>
          <Link
            href="/#contact"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="btn-gradient w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full text-sm"
          >
            Hire me <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </>
  );
}
