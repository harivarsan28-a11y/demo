"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Award, Download, ExternalLink, Maximize2, ShieldCheck, X } from "lucide-react";
import type { Certification } from "@/lib/types";

/**
 * Full-screen viewer for one certificate. Shows the uploaded certificate image in a
 * framed mat (tilts toward the mouse, click to zoom); without an image it shows a
 * styled summary card with the details entered in the admin.
 */
export default function CertificateViewer({ cert, owner, onClose }: { cert: Certification; owner: string; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoom) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  if (typeof document === "undefined") return null; // only opened after a click, so always in the browser

  return createPortal(
    <div className="cv-modal" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Certificate: ${cert.title}`}>
      <div className="cv-modal__panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} className="cv-modal__close" aria-label="Close"><X size={18} /></button>

        <div className="cv-modal__stage" onMouseMove={onMove} onMouseLeave={onLeave}>
          {cert.image ? (
            <button type="button" className={`cv-frame ${zoom ? "is-zoom" : ""}`} onClick={() => setZoom((z) => !z)} aria-label={zoom ? "Zoom out" : "Zoom in"}>
              <span className="cv-frame__mat">
                <span className="cv-frame__img">
                  <Image src={cert.image} alt={`${cert.title} certificate`} fill unoptimized sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />
                </span>
              </span>
              <span className="cv-frame__glare" aria-hidden />
              <span className="cv-frame__hint"><Maximize2 size={13} /> {zoom ? "Click to fit" : "Click to zoom"}</span>
            </button>
          ) : (
            <div className="cv-summary">
              <span className="cv-summary__corner cv-summary__corner--tl" aria-hidden />
              <span className="cv-summary__corner cv-summary__corner--br" aria-hidden />
              <span className="cv-summary__seal"><Award size={30} /></span>
              <p className="cv-summary__eyebrow">Certificate summary</p>
              <h3 className="cv-summary__title">{cert.title}</h3>
              <p className="cv-summary__by">Earned by <b>{owner}</b></p>
              <div className="cv-summary__meta">
                <span><small>Issued by</small>{cert.issuer || "—"}</span>
                <span><small>Year</small>{cert.year || "—"}</span>
                {cert.credentialId && <span><small>Credential ID</small>{cert.credentialId}</span>}
              </div>
              <p className="cv-summary__note">The certificate image hasn&apos;t been added yet.</p>
            </div>
          )}
        </div>

        <div className="cv-modal__info">
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-accent">Certificate · {cert.year}</p>
            <h3 className="mt-1 text-xl md:text-2xl font-bold tracking-tight text-foreground truncate">{cert.title}</h3>
            <p className="text-sm text-muted">
              {cert.issuer}
              {cert.credentialId && <span className="font-mono"> · ID {cert.credentialId}</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {cert.link && (
              <a href={cert.link} target="_blank" rel="noopener noreferrer" className="btn-gradient inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                <ShieldCheck size={16} /> Verify
              </a>
            )}
            {cert.image && (
              <>
                <a href={cert.image} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                  <ExternalLink size={15} /> Full size
                </a>
                <a href={cert.image} download={`${cert.title}.jpg`} className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                  <Download size={15} /> Download
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
