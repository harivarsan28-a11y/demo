// Content types the admin can edit. Each field's `name` is the MySQL column.
// The admin list, forms and save logic are all generated from this config.

// Icons the admin can pick for services and process steps (names of lucide-react icons).
export const ICON_NAMES = [
  "Monitor", "PenTool", "Code2", "Smartphone", "Search", "Lightbulb", "Rocket", "Palette", "Layers", "Zap",
  "Sparkles", "Globe2", "ShoppingCart", "BarChart3", "Camera", "Megaphone", "Database", "Server", "Brush",
  "Wand2", "LayoutGrid", "Gauge", "ShieldCheck", "MessageSquare",
] as const;

export type FieldType = "text" | "textarea" | "number" | "select" | "lines" | "blocks" | "color" | "image";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  help?: string;
  min?: number;
  max?: number;
}

export interface Resource {
  key: string;
  table: string;
  label: string;
  singular: string;
  titleField: string;
  subtitleField?: string;
  /** Sidebar group in the admin. */
  group: "Portfolio" | "Resume" | "Services" | "Blog & reviews";
  fields: Field[];
}

const order: Field = { name: "sort_order", label: "Order", type: "number", help: "Lower numbers appear first." };

export const resources: Resource[] = [
  {
    key: "projects",
    group: "Portfolio",
    table: "projects",
    label: "Projects",
    singular: "project",
    titleField: "title",
    subtitleField: "category",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "category", label: "Category", type: "text", required: true, max: 80, help: "Used for the filter buttons, e.g. Web App, UI/UX Design." },
      { name: "sub_category", label: "Sub-category", type: "text", max: 160 },
      { name: "image", label: "Image", type: "image", max: 500, help: "Upload a screenshot of the project, or use a link." },
      { name: "description", label: "Short description", type: "textarea", required: true, max: 600 },
      { name: "full_details", label: "Full details", type: "textarea", required: true, max: 4000 },
      { name: "tags", label: "Tags", type: "lines", help: "One per line." },
      { name: "live_url", label: "Live site URL", type: "text", max: 500 },
      { name: "github_url", label: "Source code URL", type: "text", max: 500 },
      order,
    ],
  },
  {
    key: "posts",
    group: "Blog & reviews",
    table: "posts",
    label: "Blog posts",
    singular: "post",
    titleField: "title",
    subtitleField: "date_label",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 200 },
      { name: "slug", label: "Slug", type: "text", max: 160, help: "Short unique id, e.g. my-first-post. Left empty, it is made from the title." },
      { name: "date_label", label: "Date", type: "text", required: true, max: 40, help: "As it should appear, e.g. Dec 12, 2026." },
      { name: "read_time", label: "Read time", type: "text", max: 40, help: "e.g. 5 min read" },
      { name: "tag", label: "Tag", type: "text", max: 60 },
      { name: "image", label: "Cover image", type: "image", max: 500, help: "Upload a cover picture, or use a link." },
      { name: "excerpt", label: "Summary", type: "textarea", required: true, max: 600 },
      { name: "content", label: "Article", type: "blocks", help: "Separate paragraphs with a blank line. Start a paragraph with \"## Heading\" on its own line to give it a heading." },
      order,
    ],
  },
  {
    key: "timeline",
    group: "Resume",
    table: "timeline",
    label: "Experience & education",
    singular: "entry",
    titleField: "title",
    subtitleField: "period",
    fields: [
      { name: "type", label: "Type", type: "select", required: true, options: ["experience", "education"] },
      { name: "period", label: "Period", type: "text", required: true, max: 60, help: "e.g. 2024 — Now" },
      { name: "title", label: "Role / degree", type: "text", required: true, max: 200 },
      { name: "subtitle", label: "Company / school", type: "text", max: 200 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 1500 },
      { name: "highlights", label: "Highlights", type: "lines", help: "One per line." },
      order,
    ],
  },
  {
    key: "skills",
    group: "Resume",
    table: "skills",
    label: "Skills",
    singular: "skill",
    titleField: "name",
    subtitleField: "level",
    fields: [
      { name: "name", label: "Skill", type: "text", required: true, max: 120 },
      { name: "level", label: "Level (0–100)", type: "number", required: true, min: 0, max: 100 },
      order,
    ],
  },
  {
    key: "certifications",
    group: "Resume",
    table: "certifications",
    label: "Certifications",
    singular: "certification",
    titleField: "title",
    subtitleField: "issuer",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 200 },
      { name: "issuer", label: "Issuer", type: "text", max: 160 },
      { name: "year", label: "Year", type: "text", max: 20 },
      { name: "image", label: "Certificate image", type: "image", help: "Upload a photo or screenshot of the certificate (JPG, PNG or WebP). Visitors see it when they click the certificate." },
      { name: "credential_id", label: "Credential ID", type: "text", max: 120, help: "Optional, e.g. the certificate number." },
      { name: "link", label: "Verification link", type: "text", max: 500, help: "Optional. A page where the certificate can be checked, starting with https://" },
      order,
    ],
  },
  {
    key: "testimonials",
    group: "Blog & reviews",
    table: "testimonials",
    label: "Testimonials",
    singular: "testimonial",
    titleField: "name",
    subtitleField: "role",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 120 },
      { name: "role", label: "Role / company", type: "text", max: 160 },
      { name: "quote", label: "Quote", type: "textarea", required: true, max: 1500 },
      { name: "rating", label: "Rating (1–5)", type: "number", min: 1, max: 5 },
      order,
    ],
  },
  {
    key: "services",
    group: "Services",
    table: "services",
    label: "Services",
    singular: "service",
    titleField: "title",
    subtitleField: "icon",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "icon", label: "Icon", type: "select", required: true, options: [...ICON_NAMES] },
      { name: "description", label: "Description", type: "textarea", required: true, max: 600, help: "Also shown in the \"What I do\" list in About." },
      { name: "points", label: "Tags", type: "lines", help: "Short points shown as tags. One per line." },
      order,
    ],
  },
  {
    key: "plans",
    group: "Services",
    table: "plans",
    label: "Pricing plans",
    singular: "plan",
    titleField: "name",
    subtitleField: "price",
    fields: [
      { name: "name", label: "Plan name", type: "text", required: true, max: 80 },
      { name: "price", label: "Starting price", type: "text", required: true, max: 40, help: "As shown, e.g. ₹14,999" },
      { name: "note", label: "Short note", type: "text", max: 160 },
      { name: "features", label: "What's included", type: "lines", help: "One per line." },
      { name: "featured", label: "Highlight as \"Most popular\"", type: "select", required: true, options: ["no", "yes"] },
      order,
    ],
  },
  {
    key: "process",
    group: "Services",
    table: "process_steps",
    label: "Process steps",
    singular: "step",
    titleField: "title",
    subtitleField: "icon",
    fields: [
      { name: "title", label: "Step name", type: "text", required: true, max: 80 },
      { name: "icon", label: "Icon", type: "select", required: true, options: [...ICON_NAMES] },
      { name: "text", label: "Description", type: "textarea", required: true, max: 400 },
      order,
    ],
  },
  {
    key: "tools",
    group: "Portfolio",
    table: "tools",
    label: "Tools",
    singular: "tool",
    titleField: "name",
    subtitleField: "group_name",
    fields: [
      { name: "name", label: "Tool name", type: "text", required: true, max: 80 },
      { name: "short", label: "Badge letters", type: "text", required: true, max: 3, help: "2 letters shown on the badge, e.g. Fg" },
      { name: "color", label: "Brand colour", type: "color", required: true },
      { name: "note", label: "Short note", type: "text", max: 120, help: "e.g. UI design & prototyping" },
      { name: "group_name", label: "Group", type: "text", required: true, max: 40, help: "e.g. Design, Development, Workflow" },
      order,
    ],
  },
];

export const resourceGroups = ["Portfolio", "Resume", "Services", "Blog & reviews"] as const;

export const getResource = (key: string) => resources.find((r) => r.key === key);

/* ── conversions between form text and database values ── */

export function blocksToText(blocks: { heading?: string; text: string }[]): string {
  return blocks.map((b) => (b.heading ? `## ${b.heading}\n${b.text}` : b.text)).join("\n\n");
}

export function textToBlocks(text: string): { heading?: string; text: string }[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const m = chunk.match(/^##\s+(.+)\n([\s\S]+)$/);
      return m ? { heading: m[1].trim(), text: m[2].trim() } : { text: chunk };
    });
}

export const linesToArray = (text: string) =>
  text.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);

/** Database value → text shown in the form. */
export function toFormValue(field: Field, value: unknown): string {
  if (value == null) return "";
  let v = value;
  if ((field.type === "lines" || field.type === "blocks") && typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return String(value);
    }
  }
  if (field.type === "lines") return Array.isArray(v) ? v.join("\n") : "";
  if (field.type === "blocks") return Array.isArray(v) ? blocksToText(v) : "";
  return String(v);
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 150);
