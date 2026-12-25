"use client";

import { useEffect } from "react";

/** Sends one anonymous page-view ping per visit (skipped when the browser asks not to be tracked). */
export default function VisitTracker() {
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    const body = JSON.stringify({ path: location.pathname, ref: document.referrer });
    const blob = new Blob([body], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/track", blob)) {
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  }, []);
  return null;
}
