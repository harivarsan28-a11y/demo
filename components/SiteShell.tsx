"use client";

import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Atmosphere from "./Atmosphere";
import ScrollProgress from "./ScrollProgress";
import BackToTop from "./BackToTop";
import { Mode, gradientOf, themeOptions, type ThemeOption } from "./theme";
import { useToast } from "./ToastProvider";

/** Shared frame for every page: theme + light/dark state, background, navbar and footer. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState(themeOptions[0]);
  const [mode, setMode] = useState<Mode>("light");
  const toast = useToast();

  // Light by default; restore the visitor's own choice if they switched before
  useEffect(() => {
    const saved = localStorage.getItem("mode") as Mode | null;
    if (saved === "dark") setMode("dark"); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  // Apply to <html> so body background, scrollbar and modals follow the mode
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  // Mirror the theme colours on <html> too, so notifications (rendered into <body>) match
  useEffect(() => {
    const p = theme[mode];
    const r = document.documentElement.style;
    r.setProperty("--accent", p.value);
    r.setProperty("--accent-2", p.mid);
    r.setProperty("--accent-3", p.to);
    r.setProperty("--accent-gradient", gradientOf(p));
    r.setProperty("--on-accent", p.ink);
  }, [theme, mode]);

  const changeTheme = (t: ThemeOption) => {
    setTheme(t);
    toast.show({ kind: "info", title: `${t.name} theme`, text: "Colours updated across the site.", duration: 2500 });
  };

  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    localStorage.setItem("mode", next);
    toast.show({ kind: "info", title: next === "dark" ? "Dark mode on" : "Light mode on", duration: 2000 });
  };

  const p = theme[mode];
  const d = theme.dark; // bright tones used inside navy sections

  return (
    <div
      className="relative isolate min-h-screen flex flex-col text-foreground"
      style={
        {
          "--accent": p.value,
          "--accent-2": p.mid,
          "--accent-3": p.to,
          "--accent-gradient": gradientOf(p),
          "--on-accent": p.ink,
          "--accent-d": d.value,
          "--accent-2-d": d.mid,
          "--accent-3-d": d.to,
          "--on-accent-d": d.ink,
        } as React.CSSProperties
      }
    >
      <ScrollProgress />
      <Atmosphere />
      <Navbar theme={theme} options={themeOptions} onThemeChange={changeTheme} mode={mode} onToggleMode={toggleMode} />
      <main className="flex-1">{children}</main>
      <Footer />
      <BackToTop />
    </div>
  );
}
