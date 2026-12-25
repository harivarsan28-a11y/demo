import "server-only";
import { isDbConfigured, query } from "./db";
import { ensureSchema } from "./migrate";

export interface DayStat {
  day: string; // YYYY-MM-DD
  views: number;
  visitors: number;
}

export interface VisitorStats {
  today: { views: number; visitors: number };
  week: { views: number; visitors: number };
  month: { views: number; visitors: number };
  daily: DayStat[]; // last 14 days, oldest first, missing days filled with 0
  referrers: { name: string; views: number }[];
  devices: { name: string; views: number }[];
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Visitor numbers for the admin dashboard (null when there is no database yet). */
export async function getVisitorStats(): Promise<VisitorStats | null> {
  if (!isDbConfigured()) return null;
  try {
    await ensureSchema();
    const now = new Date();
    const daysAgo = (n: number) => iso(new Date(now.getTime() - n * 86400000));

    const total = async (from: string) => {
      const r = await query<{ views: number; visitors: number }>(
        "SELECT COUNT(*) AS views, COUNT(DISTINCT day, visitor) AS visitors FROM page_views WHERE day >= ?",
        [from],
      );
      return { views: Number(r[0]?.views ?? 0), visitors: Number(r[0]?.visitors ?? 0) };
    };

    const [today, week, month, rows, referrers, devices] = await Promise.all([
      total(daysAgo(0)),
      total(daysAgo(6)),
      total(daysAgo(29)),
      query<{ d: string; views: number; visitors: number }>(
        "SELECT DATE_FORMAT(day, '%Y-%m-%d') AS d, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM page_views WHERE day >= ? GROUP BY day",
        [daysAgo(13)],
      ),
      query<{ name: string; views: number }>(
        "SELECT referrer AS name, COUNT(*) AS views FROM page_views WHERE day >= ? AND referrer <> '' GROUP BY referrer ORDER BY views DESC LIMIT 5",
        [daysAgo(29)],
      ),
      query<{ name: string; views: number }>(
        "SELECT device AS name, COUNT(*) AS views FROM page_views WHERE day >= ? GROUP BY device ORDER BY views DESC",
        [daysAgo(29)],
      ),
    ]);

    const byDay = new Map(
      rows.map((r) => [String(r.d), { views: Number(r.views), visitors: Number(r.visitors) }]),
    );
    const daily: DayStat[] = [];
    for (let i = 13; i >= 0; i--) {
      const day = daysAgo(i);
      daily.push({ day, ...(byDay.get(day) ?? { views: 0, visitors: 0 }) });
    }
    return {
      today,
      week,
      month,
      daily,
      referrers: referrers.map((r) => ({ name: r.name, views: Number(r.views) })),
      devices: devices.map((r) => ({ name: r.name, views: Number(r.views) })),
    };
  } catch (e) {
    console.error("[stats]", (e as Error).message);
    return null;
  }
}
