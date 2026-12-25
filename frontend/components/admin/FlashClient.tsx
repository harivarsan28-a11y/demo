"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ToastProvider";
import type { Flash } from "@/lib/flash";

const shown = new Set<string>();

export default function FlashClient({ flash }: { flash: Flash }) {
  const toast = useToast();
  useEffect(() => {
    document.cookie = "flash=; Max-Age=0; path=/; SameSite=Lax";
    if (shown.has(flash.id)) return; // dev double-render / repeated RSC payloads
    shown.add(flash.id);
    toast.show({ kind: flash.kind, title: flash.title, text: flash.text });
  }, [flash, toast]);
  return null;
}
