import "server-only";
import {
  defaultCertifications, defaultPlans, defaultPosts, defaultProcess, defaultProjects, defaultServices, defaultSkills,
  defaultTestimonials, defaultTimeline, defaultTools,
} from "./defaults";

type Row = Record<string, string | number | null>;

/** Built-in content as database rows, per table — used to fill empty tables on setup. */
export function starterRows(): Record<string, Row[]> {
  const j = (v: unknown) => JSON.stringify(v);
  return {
    projects: defaultProjects.map((p, i) => ({
      title: p.title, category: p.category, sub_category: p.subCategory, image: p.image, description: p.description,
      full_details: p.fullDetails, tags: j(p.tags), live_url: p.liveUrl ?? null, github_url: p.githubUrl ?? null, sort_order: i,
    })),
    posts: defaultPosts.map((p, i) => ({
      slug: p.slug, title: p.title, excerpt: p.excerpt, date_label: p.date, read_time: p.readTime, tag: p.tag,
      image: p.image, content: j(p.content), sort_order: i,
    })),
    timeline: defaultTimeline.map((t, i) => ({
      type: t.type, period: t.period, title: t.title, subtitle: t.subtitle, description: t.description,
      highlights: j(t.highlights), sort_order: i,
    })),
    skills: defaultSkills.map((s, i) => ({ name: s.name, level: s.level, sort_order: i })),
    certifications: defaultCertifications.map((c, i) => ({ title: c.title, issuer: c.issuer, year: c.year, sort_order: i })),
    testimonials: defaultTestimonials.map((t, i) => ({ quote: t.quote, name: t.name, role: t.role, rating: t.rating, sort_order: i })),
    services: defaultServices.map((s, i) => ({ icon: s.icon, title: s.title, description: s.description, points: j(s.points), sort_order: i })),
    plans: defaultPlans.map((p, i) => ({
      name: p.name, price: p.price, note: p.note, features: j(p.features), featured: p.featured ? "yes" : "no", sort_order: i,
    })),
    process_steps: defaultProcess.map((s, i) => ({ icon: s.icon, title: s.title, text: s.text, sort_order: i })),
    tools: defaultTools.map((t, i) => ({
      name: t.name, short: t.short, color: t.color, note: t.note, group_name: t.group, sort_order: i,
    })),
  };
}
