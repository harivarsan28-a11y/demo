"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

const MAX_SIDE = 2000;

/** Shrinks large photos in the browser (to WebP, max 2000px) so uploads stay small and fast. */
async function prepare(file: File): Promise<Blob> {
  if (file.type === "image/gif" || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.2 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/**
 * Image picker for admin forms: drop or choose a file to upload it, or paste a link.
 * The chosen address is sent with the form in a field called `name`.
 */
export default function ImageField({ name, defaultValue = "", help }: { name: string; defaultValue?: string; help?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.show({ kind: "error", title: "Not an image", text: "Choose a JPG, PNG, WebP, GIF or AVIF file." });
      return;
    }
    setBusy(true);
    const id = toast.show({ kind: "loading", title: "Uploading image…", text: file.name });
    try {
      const blob = await prepare(file);
      const body = new FormData();
      body.append("file", blob, file.name.replace(/\.\w+$/, "") + (blob.type === "image/webp" && blob !== file ? ".webp" : ""));
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; size?: number };
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setValue(data.url);
      toast.update(id, {
        kind: "success",
        title: "Image uploaded",
        text: `${kb(data.size ?? blob.size)}${blob !== file ? ` (shrunk from ${kb(file.size)})` : ""} — remember to save.`,
      });
    } catch (e) {
      toast.update(id, { kind: "error", title: "Upload failed", text: (e as Error).message });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div
        className={`adm-drop ${over ? "is-over" : ""} ${value ? "has-image" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files?.[0]);
        }}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="adm-drop__img" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-center text-slate-500">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
              <UploadCloud size={22} />
            </span>
            <p className="text-sm">
              <span className="font-semibold text-slate-800">Drop an image here</span> or choose a file
            </p>
            <p className="text-xs">JPG, PNG, WebP, GIF or AVIF · big photos are shrunk automatically</p>
          </div>
        )}
        {busy && (
          <span className="adm-drop__busy">
            <Loader2 size={22} className="animate-spin" />
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="adm-btn-ghost">
          <ImagePlus size={15} /> {value ? "Replace image" : "Choose image"}
        </button>
        <button type="button" onClick={() => setShowLink((s) => !s)} className="adm-btn-ghost">
          <Link2 size={15} /> Use a link
        </button>
        {value && (
          <button type="button" onClick={() => setValue("")} className="adm-btn-ghost adm-btn-danger">
            <Trash2 size={15} /> Remove
          </button>
        )}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {showLink && (
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value.trim())}
          placeholder="https://… or /my-image.jpg"
          maxLength={500}
          className="adm-input mt-3"
        />
      )}
      {help && <span className="adm-help">{help}</span>}
    </div>
  );
}
