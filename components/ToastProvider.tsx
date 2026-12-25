"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, WifiOff, X } from "lucide-react";

export type ToastKind = "loading" | "success" | "error" | "info" | "offline";

export interface ToastInput {
  kind?: ToastKind;
  title: string;
  text?: string;
  /** ms before it closes by itself; loading toasts stay until updated. 0 = stay. */
  duration?: number;
}
interface ToastItem extends Required<Omit<ToastInput, "text">> {
  id: number;
  text?: string;
  closing?: boolean;
}

interface ToastApi {
  /** Shows a notification and returns its id. */
  show: (t: ToastInput) => number;
  /** Replaces an existing notification (e.g. "Sending…" → "Sent!"). */
  update: (id: number, t: ToastInput) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const MAX = 4;
const defaultDuration = (k: ToastKind) => (k === "loading" || k === "offline" ? 0 : k === "error" ? 7000 : 5000);

/** Site-wide notifications (bottom-right), shared by the public site and the admin. */
export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((list) => list.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 280);
  }, []);

  const schedule = useCallback(
    (id: number, duration: number) => {
      clearTimeout(timers.current.get(id));
      if (duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), duration));
    },
    [dismiss],
  );

  const show = useCallback(
    (t: ToastInput) => {
      const id = nextId.current++;
      const kind = t.kind ?? "info";
      const duration = t.duration ?? defaultDuration(kind);
      setItems((list) => [...list.slice(-(MAX - 1)), { id, kind, title: t.title, text: t.text, duration }]);
      schedule(id, duration);
      return id;
    },
    [schedule],
  );

  const update = useCallback(
    (id: number, t: ToastInput) => {
      const kind = t.kind ?? "info";
      const duration = t.duration ?? defaultDuration(kind);
      setItems((list) => list.map((x) => (x.id === id ? { id, kind, title: t.title, text: t.text, duration } : x)));
      schedule(id, duration);
    },
    [schedule],
  );

  const api = useMemo(() => ({ show, update, dismiss }), [show, update, dismiss]);

  // Mount flag for the portal, plus a global offline / back-online notice.
  useEffect(() => {
    setMounted(true); // eslint-disable-line react-hooks/set-state-in-effect
    let offlineId = 0;
    const off = () => {
      offlineId = show({ kind: "offline", title: "You're offline", text: "Check your internet connection." });
    };
    const on = () => {
      if (offlineId) dismiss(offlineId);
      offlineId = 0;
      show({ kind: "success", title: "Back online", text: "Your connection is restored.", duration: 3000 });
    };
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    const t = timers.current;
    return () => {
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
      t.forEach(clearTimeout);
    };
  }, [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
          <div className="toast-zone" aria-live="polite" role="status">
            {items.map((t) => (
              <div key={`${t.id}-${t.kind}`} className={`toast toast--${t.kind} ${t.closing ? "is-closing" : ""}`}>
                <span className="toast__icon">
                  {t.kind === "loading" ? (
                    <span className="toast__spinner" />
                  ) : t.kind === "success" ? (
                    <CheckCircle2 size={20} />
                  ) : t.kind === "error" ? (
                    <AlertCircle size={20} />
                  ) : t.kind === "offline" ? (
                    <WifiOff size={20} />
                  ) : (
                    <Info size={20} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="toast__title">{t.title}</p>
                  {t.text && <p className="toast__text">{t.text}</p>}
                </div>
                {t.kind !== "loading" && (
                  <button type="button" onClick={() => dismiss(t.id)} className="toast__close" aria-label="Close notification">
                    <X size={15} />
                  </button>
                )}
                {t.kind === "loading" ? (
                  <span aria-hidden className="toast__bar toast__bar--loading" />
                ) : t.duration > 0 ? (
                  <span aria-hidden className="toast__bar" style={{ animationDuration: `${t.duration}ms` }} />
                ) : null}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
