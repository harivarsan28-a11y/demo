import "server-only";
import { cache } from "react";
import { api } from "./api";
import {
  defaultCertifications, defaultPlans, defaultPosts, defaultProcess, defaultProjects, defaultServices, defaultSkills,
  defaultTestimonials, defaultTimeline, defaultTools,
} from "./defaults";
import { defaultSettings, mergeSettings, type SiteSettings } from "./settings";
import type { SiteContent } from "./types";

type Loaded = SiteContent & { settings: SiteSettings; source: "database" | "defaults" | "offline" };

const builtIn: Loaded = {
  settings: defaultSettings,
  source: "offline",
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

/**
 * Everything the public site shows, from the backend (cached for 5 minutes, refreshed straight
 * away when you save in the admin). If the backend can't be reached, the built-in content is shown
 * so the site never breaks.
 */
const loadAll = cache(async (): Promise<Loaded> => {
  try {
    const data = await api<Loaded>("/content", { revalidate: 300, timeoutMs: 10000 });
    return { ...builtIn, ...data, settings: mergeSettings(data.settings) };
  } catch (err) {
    console.error("[content] backend unavailable, showing built-in content —", (err as Error).message);
    return builtIn;
  }
});

export const getSiteContent = cache(async (): Promise<SiteContent & { source: Loaded["source"] }> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { settings, ...content } = await loadAll();
  return content;
});

export const getSettings = cache(async (): Promise<SiteSettings> => (await loadAll()).settings);
