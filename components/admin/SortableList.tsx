"use client";

import Link from "next/link";
import React, { useRef, useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, GripVertical, Pencil, Trash2 } from "lucide-react";
import { deleteItem, reorderItems, setItemVisible } from "@/app/admin/actions";
import { useToast } from "@/components/ToastProvider";
import ConfirmButton from "./ConfirmButton";

export interface ListItem {
  id: number;
  title: string;
  subtitle: string;
  image?: string;
  color?: string;
  short?: string;
  featured?: boolean;
  visible: boolean;
}

/**
 * Admin list you can reorder by dragging (or with the arrow buttons), and where each
 * item can be hidden from the website without deleting it. Changes save straight away.
 */
export default function SortableList({
  resourceKey,
  singular,
  items,
  hasImage,
  hasColor,
}: {
  resourceKey: string;
  singular: string;
  items: ListItem[];
  hasImage: boolean;
  hasColor: boolean;
}) {
  const [list, setList] = useState(items);
  const [dragId, setDragId] = useState<number | null>(null);
  const startOrder = useRef<string>("");
  const [, startTransition] = useTransition();
  const toast = useToast();

  const saveOrder = (next: ListItem[]) => {
    startTransition(async () => {
      const r = await reorderItems(resourceKey, next.map((i) => i.id));
      if (r.ok) toast.show({ kind: "success", title: "Order saved", text: "The website shows the new order." });
      else {
        toast.show({ kind: "error", title: "Order not saved", text: r.error });
        setList(items);
      }
    });
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return list;
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    return next;
  };

  const nudge = (index: number, dir: -1 | 1) => {
    const next = move(index, index + dir);
    if (next === list) return;
    setList(next);
    saveOrder(next);
  };

  const toggle = (item: ListItem) => {
    const visible = !item.visible;
    setList((l) => l.map((i) => (i.id === item.id ? { ...i, visible } : i)));
    startTransition(async () => {
      const r = await setItemVisible(resourceKey, item.id, visible);
      if (r.ok) {
        toast.show({
          kind: "success",
          title: visible ? "Shown on the website" : "Hidden from the website",
          text: visible ? `"${item.title}" is visible again.` : `"${item.title}" is kept here but not shown.`,
        });
      } else {
        toast.show({ kind: "error", title: "Couldn't change it", text: r.error });
        setList((l) => l.map((i) => (i.id === item.id ? { ...i, visible: !visible } : i)));
      }
    });
  };

  const hiddenCount = list.filter((i) => !i.visible).length;

  return (
    <div className="adm-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <GripVertical size={14} /> Drag rows (or use the arrows) to change the order on the site
        </span>
        {hiddenCount > 0 && <span className="adm-badge bg-amber-50 text-amber-700">{hiddenCount} hidden</span>}
      </div>
      <ul className="divide-y divide-slate-100">
        {list.map((row, index) => (
          <li
            key={row.id}
            draggable
            onDragStart={(e) => {
              setDragId(row.id);
              startOrder.current = list.map((i) => i.id).join(",");
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragId === null || dragId === row.id) return;
              const from = list.findIndex((i) => i.id === dragId);
              setList(move(from, index));
            }}
            onDragEnd={() => {
              setDragId(null);
              if (list.map((i) => i.id).join(",") !== startOrder.current) saveOrder(list);
            }}
            className={`adm-sort-row group flex items-center gap-3 px-3 py-3 md:px-4 ${dragId === row.id ? "is-dragging" : ""} ${row.visible ? "" : "is-hidden"}`}
          >
            <span className="cursor-grab text-slate-300 group-hover:text-slate-500 active:cursor-grabbing" title="Drag to reorder" aria-hidden>
              <GripVertical size={18} />
            </span>
            <span className="w-6 shrink-0 text-center font-mono text-xs text-slate-400">{index + 1}</span>

            {hasImage &&
              (row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.image} alt="" className="adm-sort-thumb w-14 h-10 shrink-0 rounded-lg object-cover border border-slate-200" />
              ) : (
                <span className="w-14 h-10 shrink-0 rounded-lg bg-slate-100" />
              ))}
            {hasColor && (
              <span className="adm-sort-thumb grid place-items-center w-10 h-10 shrink-0 rounded-xl font-mono text-xs font-bold text-white" style={{ background: row.color }}>
                {row.short}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900">{row.title}</p>
              {row.subtitle && <p className="truncate text-xs text-slate-500">{row.subtitle}</p>}
            </div>

            {row.featured && <span className="adm-badge bg-blue-50 text-blue-700 hidden sm:inline-flex">Most popular</span>}
            {!row.visible && <span className="adm-badge bg-amber-50 text-amber-700">Hidden</span>}

            <span className="hidden md:inline-flex flex-col">
              <button type="button" onClick={() => nudge(index, -1)} disabled={index === 0} className="adm-arrow" aria-label="Move up">
                <ChevronUp size={14} />
              </button>
              <button type="button" onClick={() => nudge(index, 1)} disabled={index === list.length - 1} className="adm-arrow" aria-label="Move down">
                <ChevronDown size={14} />
              </button>
            </span>

            <button
              type="button"
              onClick={() => toggle(row)}
              className={`adm-btn-ghost adm-icon-btn ${row.visible ? "" : "!text-amber-600"}`}
              title={row.visible ? "Hide from the website" : "Show on the website"}
              aria-label={row.visible ? `Hide ${row.title}` : `Show ${row.title}`}
            >
              {row.visible ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
            <Link href={`/admin/${resourceKey}/${row.id}`} className="adm-btn-ghost">
              <Pencil size={14} /> <span className="hidden sm:inline">Edit</span>
            </Link>
            <form action={deleteItem.bind(null, resourceKey, row.id)}>
              <ConfirmButton message={`Delete this ${singular}? This can't be undone — use the eye button to just hide it.`} className="adm-btn-ghost adm-btn-danger adm-icon-btn">
                <Trash2 size={15} />
                <span className="sr-only">Delete</span>
              </ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
