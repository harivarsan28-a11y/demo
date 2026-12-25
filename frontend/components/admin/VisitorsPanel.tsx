"use client";

import React, { useState } from "react";
import { Eye, Globe2, Laptop, Smartphone, Table2, Tablet, Users, BarChart3 } from "lucide-react";
import type { VisitorStats } from "@/lib/types";
import CountUp from "./CountUp";

const fmtDay = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });

/** Rounds the chart's top value up to a tidy number so the grid lines read well. */
function niceMax(n: number) {
  if (n <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(n));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= n / 4)! * pow;
  return Math.ceil(n / step) * step;
}

const deviceIcon = { desktop: Laptop, mobile: Smartphone, tablet: Tablet } as Record<string, typeof Laptop>;

/** Dashboard card: visitor totals, a 14-day bar chart with hover details, top referrers and devices. */
export default function VisitorsPanel({ stats }: { stats: VisitorStats }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = niceMax(Math.max(...stats.daily.map((d) => d.views)));
  const grid = [max, max / 2, 0];
  const totalDevices = stats.devices.reduce((s, d) => s + d.views, 0) || 1;
  const topRef = Math.max(1, ...stats.referrers.map((r) => r.views));
  const empty = stats.month.views === 0;

  const tiles = [
    { label: "Today", ...stats.today },
    { label: "Last 7 days", ...stats.week },
    { label: "Last 30 days", ...stats.month },
  ];

  return (
    <section className="adm-card adm-in p-6" style={{ animationDelay: "380ms" }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold text-slate-900">
            <BarChart3 size={18} className="text-blue-600" /> Visitors
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Anonymous counts · your own visits while signed in are not counted</p>
        </div>
        <button type="button" onClick={() => setTable((t) => !t)} className="adm-btn-ghost" aria-pressed={table}>
          {table ? <BarChart3 size={14} /> : <Table2 size={14} />} {table ? "Show chart" : "Show table"}
        </button>
      </div>

      {/* Totals */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">{t.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              <CountUp to={t.views} />
              <span className="ml-1 text-xs font-medium text-slate-500">views</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Users size={12} /> {t.visitors} {t.visitors === 1 ? "visitor" : "visitors"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid lg:grid-cols-[1fr_15rem] gap-6 [&>*]:min-w-0">
        {/* Daily views */}
        <div>
          <p className="mb-3 text-xs font-medium text-slate-500">Page views per day · last 14 days</p>
          {table ? (
            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-100">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Day</th>
                    <th className="px-3 py-2 text-right font-medium">Views</th>
                    <th className="px-3 py-2 text-right font-medium">Visitors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...stats.daily].reverse().map((d) => (
                    <tr key={d.day}>
                      <td className="px-3 py-1.5 text-slate-700">{fmtDay(d.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-slate-900">{d.views}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-slate-600">{d.visitors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="adm-chart" onMouseLeave={() => setHover(null)}>
              {/* y grid + labels */}
              <div className="adm-chart__grid" aria-hidden>
                {grid.map((g) => (
                  <div key={g} className="adm-chart__gridline">
                    <span>{Number.isInteger(g) ? g : g.toFixed(1)}</span>
                  </div>
                ))}
              </div>
              <div className="adm-chart__bars" role="list" aria-label="Page views per day">
                {stats.daily.map((d, i) => (
                  <div
                    key={d.day}
                    role="listitem"
                    tabIndex={0}
                    className={`adm-chart__col ${hover === i ? "is-on" : ""}`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    aria-label={`${fmtDay(d.day, { day: "numeric", month: "short" })}: ${d.views} views, ${d.visitors} visitors`}
                  >
                    <span className="adm-chart__bar" style={{ height: `${(d.views / max) * 100}%`, animationDelay: `${i * 35}ms` }} />
                    {hover === i && (
                      <span className={`adm-chart__tip ${i > 9 ? "is-left" : ""}`}>
                        <strong>{fmtDay(d.day, { weekday: "short", day: "numeric", month: "short" })}</strong>
                        <span>{d.views} views</span>
                        <span>{d.visitors} visitors</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="adm-chart__x" aria-hidden>
                {stats.daily.map((d, i) => (
                  <span key={d.day}>{i % 2 === 1 || i === 13 ? (i === 13 ? "Today" : fmtDay(d.day, { day: "numeric", month: "short" })) : ""}</span>
                ))}
              </div>
              {empty && <p className="adm-chart__empty">No visits yet — numbers appear here as people open your site.</p>}
            </div>
          )}
        </div>

        {/* Referrers + devices */}
        <div className="space-y-5">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Globe2 size={13} /> Top referrers · 30 days
            </p>
            {stats.referrers.length === 0 ? (
              <p className="text-xs text-slate-400">No other sites have sent visitors yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {stats.referrers.map((r) => (
                  <li key={r.name} className="relative overflow-hidden rounded-lg px-2.5 py-1.5 text-xs">
                    <span className="absolute inset-y-0 left-0 rounded-lg bg-blue-50" style={{ width: `${(r.views / topRef) * 100}%` }} />
                    <span className="relative flex justify-between gap-2">
                      <span className="truncate text-slate-700">{r.name}</span>
                      <span className="font-mono text-slate-900">{r.views}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Eye size={13} /> Devices · 30 days
            </p>
            {stats.devices.length === 0 ? (
              <p className="text-xs text-slate-400">—</p>
            ) : (
              <ul className="space-y-1.5">
                {stats.devices.map((d) => {
                  const Icon = deviceIcon[d.name] ?? Laptop;
                  return (
                    <li key={d.name} className="flex items-center gap-2 text-xs text-slate-700">
                      <Icon size={14} className="text-slate-400" />
                      <span className="capitalize flex-1">{d.name}</span>
                      <span className="font-mono text-slate-900">{Math.round((d.views / totalDevices) * 100)}%</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
