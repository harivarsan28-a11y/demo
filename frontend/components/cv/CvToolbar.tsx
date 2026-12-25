"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";

/**
 * Screen-only bar above the CV. "Download PDF" opens the browser's print dialog,
 * where "Save as PDF" makes the file. With ?print=1 the dialog opens by itself.
 */
export default function CvToolbar({ autoPrint }: { autoPrint: boolean }) {
  useEffect(() => {
    if (!autoPrint) return;
    // wait for the photo and fonts so the PDF isn't missing anything
    const go = () => setTimeout(() => window.print(), 350);
    Promise.all([document.fonts?.ready, ...Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r))))]).then(go);
  }, [autoPrint]);

  return (
    <div className="cv-toolbar">
      <Link href="/#resume" className="cv-toolbar__back">
        <ArrowLeft size={16} /> Back to site
      </Link>
      <p className="cv-toolbar__hint">Tip: in the print window choose <strong>Save as PDF</strong>, paper <strong>A4</strong>, and turn on <strong>Background graphics</strong>.</p>
      <button type="button" onClick={() => window.print()} className="cv-toolbar__btn">
        <Printer size={16} /> Download PDF
      </button>
    </div>
  );
}
