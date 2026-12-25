"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, Mail, MapPin, Phone, Send } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import Reveal from "./Reveal";
import { sendContactMessage } from "@/app/actions/contact";
import { useToast } from "./ToastProvider";

const topics = ["Web design", "UI/UX design", "Development", "Redesign", "Something else"];

const headline = ["Let's", "build", "something", "great", "together."];

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  max?: number;
};

/** Input with a label that floats up on focus, and an animated underline. */
function Field({ label, value, onChange, type = "text", required, textarea, max }: FieldProps) {
  const filled = value.length > 0;
  const common = {
    value,
    required,
    placeholder: " ",
    maxLength: max,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    className: `cf-input w-full bg-transparent text-foreground outline-none ${textarea ? "min-h-[8.5rem] resize-y pt-7" : "h-14 pt-5"}`,
  };
  return (
    <label className={`cf-field relative block ${filled ? "is-filled" : ""}`}>
      {textarea ? <textarea rows={4} {...common} /> : <input type={type} {...common} />}
      <span className="cf-label">
        {label}
        {required && <span className="text-accent"> *</span>}
      </span>
      <span aria-hidden className="cf-line" />
      {max && (
        <span className="absolute right-4 bottom-2 font-mono text-[10px] text-muted tabular-nums">
          {value.length}/{max}
        </span>
      )}
    </label>
  );
}

export default function ContactSection() {
  const st = useSettings();
  const EMAIL = st.email;
  const details = [
    { icon: Mail, title: "Email", value: EMAIL, link: `mailto:${EMAIL}`, copy: true },
    ...(st.phone ? [{ icon: Phone, title: "Phone", value: st.phone, link: `tel:${st.phone.replace(/[^\d+]/g, "")}`, copy: false }] : []),
    ...(st.location ? [{ icon: MapPin, title: "Location", value: st.location, link: undefined, copy: false }] : []),
    ...(st.workingHours ? [{ icon: Clock, title: "Working hours", value: st.workingHours, link: undefined, copy: false }] : []),
  ];
  const panelRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState({ fullName: "", email: "", message: "" });
  const [topic, setTopic] = useState(topics[0]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto">("idle");
  const [error, setError] = useState("");
  const toast = useToast();
  const openedAt = useRef(0); // when the form appeared — very fast submits are treated as bots
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const [copied, setCopied] = useState(false);

  const onPanelMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", `${e.clientX - r.left}px`);
    el.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      toast.show({ kind: "success", title: "Email copied", text: EMAIL, duration: 2500 });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  // Saves the message on the server (database + email alert). If the server has no
  // database set up yet, falls back to opening the visitor's email app.
  const openMailto = () => {
    const subject = `${topic} — enquiry from ${form.fullName}`;
    const body = `${form.message}\n\n— ${form.fullName}\n${form.email}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.message) return;
    setError("");
    setStatus("sending");
    const tid = toast.show({ kind: "loading", title: "Sending your message…", text: "This only takes a moment." });
    const started = Date.now();
    let res: Awaited<ReturnType<typeof sendContactMessage>>;
    try {
      res = await sendContactMessage({
        name: form.fullName,
        email: form.email,
        topic,
        message: form.message,
        elapsedMs: openedAt.current ? Date.now() - openedAt.current : 0,
      });
    } catch {
      res = { ok: false, fallback: true };
    }
    // let the paper plane finish flying
    await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started))));
    if (res.ok) {
      setStatus("sent");
      toast.update(tid, {
        kind: "success",
        title: "Message sent!",
        text: `Thanks, ${form.fullName.split(" ")[0]} — I'll reply to ${form.email} within 24 hours.`,
      });
    } else if ("fallback" in res && res.fallback) {
      openMailto();
      setStatus("mailto");
      toast.update(tid, { kind: "info", title: "Opening your email app…", text: "Your message is ready there — just press send." });
    } else {
      const msg = "error" in res && res.error ? res.error : "Something went wrong. Please try again.";
      setError(msg);
      setStatus("idle");
      toast.update(tid, { kind: "error", title: "Message not sent", text: msg });
    }
  };

  const reset = () => {
    setForm({ fullName: "", email: "", message: "" });
    setTopic(topics[0]);
    setStatus("idle");
    setError("");
  };

  return (
    <section id="contact" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal variant="zoom">
          <div
            ref={panelRef}
            onMouseMove={onPanelMove}
            className="contact-panel relative overflow-hidden rounded-[2.5rem] p-7 sm:p-10 md:p-14"
            style={{ color: "var(--on-accent)" }}
          >
            {/* Decorations */}
            <span aria-hidden className="cp-blob cp-blob--a" />
            <span aria-hidden className="cp-blob cp-blob--b" />
            <span aria-hidden className="cp-spot" />
            <div aria-hidden className="absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(120deg,#000,transparent_60%)]" />
            <span aria-hidden className="cp-hello">HELLO</span>

            <div className="relative grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-start [&>*]:min-w-0">
              {/* ── Left: pitch + details ── */}
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] opacity-75">06 — Contact</p>
                <h2 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight leading-[1.08]">
                  {headline.map((w, i) => (
                    <span key={w} className="cp-word-mask">
                      <span className="cp-word" style={{ transitionDelay: `${150 + i * 90}ms` }}>
                        {w === "great" ? (
                          <span className="relative font-serif italic font-normal">
                            great
                            <svg aria-hidden viewBox="0 0 200 20" preserveAspectRatio="none" className="cp-scribble absolute left-0 -bottom-1 w-full h-3">
                              <path d="M3 14 C 40 4, 80 4, 110 10 S 170 18, 197 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                            </svg>
                          </span>
                        ) : (
                          w
                        )}
                      </span>{" "}
                    </span>
                  ))}
                </h2>
                <p className="cp-fade mt-5 max-w-md opacity-80 leading-relaxed" style={{ transitionDelay: "650ms" }}>
                  Have a project in mind, a collaboration idea or a freelance opportunity? Send a message — I usually reply
                  within a day.
                </p>

                <ul className="mt-10 space-y-3">
                  {details.map((d, i) => {
                    const Icon = d.icon;
                    const inner = (
                      <>
                        <span className="cp-detail__icon w-12 h-12 rounded-2xl grid place-items-center flex-shrink-0">
                          <Icon size={19} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs opacity-70">{d.title}</span>
                          <span className="block font-semibold [overflow-wrap:anywhere] sm:truncate">{d.value}</span>
                        </span>
                      </>
                    );
                    return (
                      <li
                        key={d.title}
                        className="cp-fade cp-detail group flex items-center gap-2 rounded-2xl p-3"
                        style={{ transitionDelay: `${750 + i * 110}ms` }}
                      >
                        {d.link ? (
                          <a href={d.link} className="flex flex-1 min-w-0 items-center gap-4">{inner}</a>
                        ) : (
                          <div className="flex flex-1 min-w-0 items-center gap-4">{inner}</div>
                        )}
                        {d.copy && (
                          <button
                            type="button"
                            onClick={copyEmail}
                            className="cp-copy relative w-10 h-10 rounded-xl grid place-items-center cursor-pointer flex-shrink-0"
                            aria-label="Copy email address"
                          >
                            {copied ? <Check size={16} /> : <Copy size={16} />}
                            <span className={`cp-copy__tip ${copied ? "is-on" : ""}`}>Copied!</span>
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <p className="cp-fade mt-10 inline-flex items-center gap-2 rounded-full border border-current/25 bg-current/10 px-4 py-2 text-sm font-medium" style={{ transitionDelay: "1100ms" }}>
                  <span className="relative flex w-2 h-2">
                    <span className="absolute inset-0 rounded-full bg-current animate-ping opacity-60" />
                    <span className="relative w-2 h-2 rounded-full bg-current" />
                  </span>
                  Open to new projects
                </p>
              </div>

              {/* ── Right: form card ── */}
              <div className="cp-form-wrap relative">
                <span aria-hidden className="cp-form-ring" />
                <div className="cp-form relative rounded-3xl bg-surface text-foreground p-6 md:p-8 overflow-hidden">
                  {status === "sent" || status === "mailto" ? (
                    <div className="cp-done flex flex-col items-center text-center py-10">
                      <svg viewBox="0 0 80 80" className="w-24 h-24" aria-hidden>
                        <circle cx="40" cy="40" r="36" className="cp-done__circle" />
                        <path d="M24 41 L35 52 L57 29" className="cp-done__tick" />
                      </svg>
                      {status === "sent" ? (
                        <>
                          <p className="mt-6 text-2xl font-bold">Message sent!</p>
                          <p className="mt-2 max-w-xs text-sm text-muted">
                            Thanks, {form.fullName.split(" ")[0]}. I&apos;ve got your message and usually reply within 24 hours.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="mt-6 text-2xl font-bold">Almost there!</p>
                          <p className="mt-2 max-w-xs text-sm text-muted">
                            Your email app should have opened with the message ready — just press send. If nothing opened,
                            email me at <a href={`mailto:${EMAIL}`} className="text-accent font-semibold">{EMAIL}</a>.
                          </p>
                        </>
                      )}
                      <button onClick={reset} className="btn-ghost mt-8 px-5 py-2.5 rounded-full text-sm cursor-pointer">
                        Write another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-semibold">Send a message</p>
                        <span className="text-xs text-muted">* required</span>
                      </div>

                      {/* topic chips */}
                      <div>
                        <p className="mb-2.5 text-xs font-medium text-muted">I&apos;m interested in…</p>
                        <div className="flex flex-wrap gap-2">
                          {topics.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setTopic(t)}
                              aria-pressed={topic === t}
                              className={`cp-chip rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${topic === t ? "is-on" : ""}`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Full name" required value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
                        <Field label="Email address" type="email" required value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
                      </div>
                      <Field label="Tell me about your project" textarea required max={600} value={form.message} onChange={(v) => setForm({ ...form, message: v })} />

                      <button
                        type="submit"
                        disabled={status === "sending"}
                        className={`cp-send btn-gradient w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm cursor-pointer overflow-hidden ${
                          status === "sending" ? "is-sending" : ""
                        }`}
                      >
                        <span>{status === "sending" ? "Sending…" : "Send message"}</span>
                        <Send size={16} className="cp-send__plane" />
                      </button>
                      {error && (
                        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">{error}</p>
                      )}
                      <p className="text-center text-[11px] text-muted">I reply to every message, usually within 24 hours.</p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
