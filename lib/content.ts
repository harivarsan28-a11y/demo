import "server-only";
import { cache } from "react";
import { isDbConfigured, query } from "./db";
import { ensureSchema } from "./migrate";
import {
  defaultCertifications, defaultPlans, defaultPosts, defaultProcess, defaultProjects, defaultServices, defaultSkills,
  defaultTestimonials, defaultTimeline, defaultTools,
} from "./defaults";
import { mergeSettings, defaultSettings, type SiteSettings } from "./settings";
import type { SiteContent } from "./types";

type Row = Record<string, unknown>;

const str = (v: unknown) => (v == null ? "" : String(v));
const arr = <T,>(v: unknown): T[] => {
  if (Array.isArray(v)) return v as T[];
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

/**
 * Reads one table. If it is missing (not created yet) or the query fails, the built-in
 * content for that part of the site is used instead, so the page never breaks.
 */
async function load<T>(table: string, map: (r: Row) => T, fallback: T[]): Promise<{ items: T[]; fromDb: boolean }> {
  try {
    const rows = await query<Row>(`SELECT * FROM \`${table}\` WHERE visible = 1 ORDER BY sort_order ASC, id ASC`);
    return { items: rows.map(map), fromDb: true };
  } catch (err) {
    console.error(`[content] ${table}: using built-in content —`, (err as Error).message);
    return { items: fallback, fromDb: false };
  }
}

const defaults: SiteContent = {
  projects: defaultProjects,
  timeline: defaultTimeline,
  skills: defaultSkills,
  certifications: defaultCertifications,
  testimonials: defaultTestimonials,
  posts: defaultPosts,
  services: defaultServices,
  plans: defaultPlans,
  process: defaultProcess,
  tools: defaultTools,
};

/** All list content on the public page (MySQL, or built-in content when the database is not set up). */
export const getSiteContent = cache(async (): Promise<SiteContent & { source: "database" | "defaults" }> => {
  if (!isDbConfigured()) return { ...defaults, source: "defaults" };
  try {
    await ensureSchema();
  } catch (err) {
    console.error("[content] schema check failed —", (err as Error).message);
  }

  const [projects, timeline, skills, certifications, testimonials, posts, services, plans, process, tools] = await Promise.all([
    load("projects", (r) => ({
      id: Number(r.id),
      title: str(r.title),
      category: str(r.category),
      subCategory: str(r.sub_category),
      image: str(r.image),
      description: str(r.description),
      fullDetails: str(r.full_details),
      tags: arr<string>(r.tags),
      liveUrl: str(r.live_url) || undefined,
      githubUrl: str(r.github_url) || undefined,
    }), defaults.projects),
    load("timeline", (r) => ({
      id: `t-${r.id}`,
      type: r.type === "education" ? ("education" as const) : ("experience" as const),
      period: str(r.period),
      title: str(r.title),
      subtitle: str(r.subtitle),
      description: str(r.description),
      highlights: arr<string>(r.highlights),
    }), defaults.timeline),
    load("skills", (r) => ({ name: str(r.name), level: Number(r.level) || 0 }), defaults.skills),
    load("certifications", (r) => ({
      title: str(r.title), issuer: str(r.issuer), year: str(r.year),
      image: str(r.image), credentialId: str(r.credential_id),
      link: /^https?:\/\//i.test(str(r.link)) ? str(r.link) : "",
    }), defaults.certifications),
    load("testimonials", (r) => ({ quote: str(r.quote), name: str(r.name), role: str(r.role), rating: Number(r.rating) || 5 }), defaults.testimonials),
    load("posts", (r) => ({
      slug: str(r.slug),
      title: str(r.title),
      excerpt: str(r.excerpt),
      date: str(r.date_label),
      readTime: str(r.read_time),
      tag: str(r.tag),
      image: str(r.image),
      content: arr<{ heading?: string; text: string }>(r.content),
    }), defaults.posts),
    load("services", (r) => ({ icon: str(r.icon), title: str(r.title), description: str(r.description), points: arr<string>(r.points) }), defaults.services),
    load("plans", (r) => ({
      name: str(r.name), price: str(r.price), note: str(r.note), features: arr<string>(r.features), featured: r.featured === "yes",
    }), defaults.plans),
    load("process_steps", (r) => ({ icon: str(r.icon), title: str(r.title), text: str(r.text) }), defaults.process),
    load("tools", (r) => ({ name: str(r.name), short: str(r.short), color: str(r.color), note: str(r.note), group: str(r.group_name) }), defaults.tools),
  ]);

  const all = [projects, timeline, skills, certifications, testimonials, posts, services, plans, process, tools];
  return {
    source: all.every((x) => x.fromDb) ? "database" : "defaults",
    projects: projects.items,
    timeline: timeline.items,
    skills: skills.items,
    certifications: certifications.items,
    testimonials: testimonials.items,
    posts: posts.items,
    services: services.items,
    plans: plans.items,
    process: process.items,
    tools: tools.items,
  };
});

/** Site settings (profile, hero, contact…), merged over the defaults. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isDbConfigured()) return defaultSettings;
  try {
    const rows = await query<{ data: unknown }>("SELECT data FROM settings WHERE id = 1");
    const raw = rows[0]?.data;
    return mergeSettings(typeof raw === "string" ? JSON.parse(raw) : raw);
  } catch (err) {
    console.error("[settings] using built-in settings —", (err as Error).message);
    return defaultSettings;
  }
});
