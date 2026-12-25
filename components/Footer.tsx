"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { useToast } from "./ToastProvider";
import LogoMark from "./LogoMark";
import SocialIcons from "./SocialIcons";
import { socialKeys, socialLabels } from "@/lib/settings";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#resume", label: "Resume" },
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

/** Live time in India, shown after mount so server and browser markup match. */
function useIndiaTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
    const tick = () => setT(fmt.format(new Date()).toUpperCase());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

export default function Footer() {
  const st = useSettings();
  const toast = useToast();
  const time = useIndiaTime();
  const [copied, setCopied] = useState(false);
  const cta = useRef<HTMLDivElement>(null);
  const giant = useRef<HTMLDivElement>(null);
  const [giantIn, setGiantIn] = useState(false);

  // letters of the giant name rise in when it scrolls into view
  useEffect(() => {
    const el = giant.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGiantIn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const socials = socialKeys.filter((k) => st[k]).map((k) => ({ key: k, href: st[k], label: socialLabels[k] }));
  const bio = st.aboutText.split(/(?<=\.)\s/)[0] || st.title;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(st.email);
      setCopied(true);
      toast.show({ kind: "success", title: "Email copied", text: st.email });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${st.email}`;
    }
  };

  // spotlight that follows the mouse across the call-to-action card
  const onMove = (e: React.MouseEvent) => {
    const el = cta.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${e.clientX - r.left}px`);
    el.style.setProperty("--fy", `${e.clientY - r.top}px`);
  };

  return (
    <footer className="ft relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-24">
        {/* ── Call to action card ── */}
        <div ref={cta} onMouseMove={onMove} className="ft-cta">
          <span className="ft-cta__grid" aria-hidden />
          <span className="ft-cta__orb ft-cta__orb--a" aria-hidden />
          <span className="ft-cta__orb ft-cta__orb--b" aria-hidden />
          <span className="ft-cta__spot" aria-hidden />

          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <span className="ft-pill">
                <span className="ft-pill__dot" /> {st.availabilityText ? st.availabilityText.charAt(0).toUpperCase() + st.availabilityText.slice(1) : "Open to new projects"}
              </span>
              <h2 className="mt-6 text-4xl sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight leading-[1.02] text-white">
                Have a project in mind?<br />
                Let&apos;s build it <span className="font-serif italic font-normal ft-cta__accent">together</span>.
              </h2>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <a href={`mailto:${st.email}`} className="ft-cta__btn group">
                Start a project
                <span className="ft-cta__btn-icon"><ArrowUpRight size={18} /></span>
              </a>
              <button type="button" onClick={copy} className="ft-cta__mail group" aria-label={`Copy ${st.email}`}>
                <Mail size={15} className="opacity-80" />
                <span className="truncate">{st.email}</span>
                <span className="ft-cta__copy">{copied ? <Check size={14} /> : <Copy size={14} />}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Columns ── */}
        <div className="grid gap-12 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_1fr]">
          <div>
            <Link href="/#home" className="group inline-flex items-center gap-3">
              <LogoMark initials={st.shortName} size={44} />
              <span>
                <span className="block font-bold text-foreground">{st.fullName}</span>
                <span className="block text-xs text-muted">{st.title}</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">{bio}</p>
            <SocialIcons items={socials} />
          </div>

          <div>
            <p className="ft-head">Explore</p>
            <ul className="mt-5 grid gap-2.5">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="ft-link">
                    <span className="ft-link__arrow" aria-hidden>→</span>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="ft-head">Get in touch</p>
            <ul className="mt-5 grid gap-4 text-sm">
              <li>
                <a href={`mailto:${st.email}`} className="ft-info group">
                  <span className="ft-info__icon"><Mail size={15} /></span>
                  <span className="break-all">{st.email}</span>
                </a>
              </li>
              {st.phone && (
                <li>
                  <a href={`tel:${st.phone.replace(/\s+/g, "")}`} className="ft-info group">
                    <span className="ft-info__icon"><Phone size={15} /></span>
                    {st.phone}
                  </a>
                </li>
              )}
              {st.location && (
                <li className="ft-info">
                  <span className="ft-info__icon"><MapPin size={15} /></span>
                  {st.location}
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="ft-head">Local time</p>
            <div className="ft-clock mt-5">
              <span className="ft-clock__icon"><Clock size={16} /></span>
              <div>
                <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">{time || "— : —"}</p>
                <p className="text-xs text-muted">India (IST)</p>
              </div>
            </div>
            {st.workingHours && <p className="mt-4 text-xs text-muted">{st.workingHours}</p>}
          </div>
        </div>
      </div>

      {/* ── Giant name ── */}
      <div ref={giant} className={`ft-giant ${giantIn ? "is-in" : ""}`} aria-hidden>
        {[...st.shortName].map((ch, i) => (
          <span key={i} className="ft-ch" style={{ "--i": i } as React.CSSProperties}>{ch}</span>
        ))}
      </div>

      {/* ── Bottom bar ── */}
      <div className="relative border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} {st.fullName}. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Designed &amp; built with <span className="ft-heart" aria-label="love">♥</span> in {st.location?.split(",")[0] || "India"}
          </p>
          <Link href="/#home" className="ft-top group" aria-label="Back to top">
            Back to top
            <span className="ft-top__icon"><ArrowUp size={14} /></span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
