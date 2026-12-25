// Site-wide settings: profile, hero, about, contact, social links and SEO.
// Stored as one JSON row in the `settings` table; any missing value falls back to these defaults.
// Client-safe (no server imports) — the public components read it through SettingsProvider.

export interface SiteSettings {
  fullName: string;
  shortName: string;
  initials: string;
  title: string;
  tagline: string;
  photo: string;
  cvUrl: string;

  availabilityText: string;
  heroHeadline: string;
  roles: string[];
  marquee: string[];
  statYears: string;
  statProjects: string;
  statClients: string;
  statAwards: string;

  aboutHeadline: string;
  aboutText: string;
  age: string;
  from: string;
  basedIn: string;
  freelanceStatus: string;

  email: string;
  phone: string;
  location: string;
  workingHours: string;

  github: string;
  linkedin: string;
  instagram: string;
  dribbble: string;
  behance: string;
  twitter: string;


  secAboutEyebrow: string;
  secAboutTitle: string;
  secAboutSubtitle: string;
  secResumeEyebrow: string;
  secResumeTitle: string;
  secResumeSubtitle: string;
  secServicesEyebrow: string;
  secServicesTitle: string;
  secServicesSubtitle: string;
  secWorkEyebrow: string;
  secWorkTitle: string;
  secWorkSubtitle: string;
  secToolsEyebrow: string;
  secToolsTitle: string;
  secToolsSubtitle: string;
  secTestimonialsEyebrow: string;
  secTestimonialsTitle: string;
  secTestimonialsSubtitle: string;
  secBlogEyebrow: string;
  secBlogTitle: string;
  secBlogSubtitle: string;

  seoTitle: string;
  seoDescription: string;
}

export const defaultSettings: SiteSettings = {
  fullName: "Harivarsan Srinivasan",
  shortName: "Harivarsan",
  initials: "HV",
  title: "Web Designer & UI/UX Specialist",
  tagline: "UI/UX · Web",
  photo: "/alex-avatar.jpg",
  cvUrl: "",

  availabilityText: "available for freelance work",
  heroHeadline: "I design *beautiful*\ndigital experiences.",
  roles: ["Web Designer", "UI/UX Specialist", "Frontend Developer", "Creative Thinker"],
  marquee: [
    "Figma", "React", "Next.js", "TypeScript", "Tailwind CSS", "HTML5", "CSS3",
    "JavaScript", "Design Systems", "Prototyping", "Wireframing", "Responsive Design",
  ],
  statYears: "3+",
  statProjects: "25+",
  statClients: "20+",
  statAwards: "5",

  aboutHeadline: "I'm Harivarsan — I craft *modern digital products* that bridge user needs and brand aesthetics.",
  aboutText:
    "Through crisp layouts, intuitive design systems and responsive front-end development, I turn ideas into interfaces people enjoy using. Currently designing and building at Vcinnovate Solutions LLP while studying Electronics & Communication Engineering at Anna University.",
  age: "19",
  from: "India",
  basedIn: "Tamil Nadu",
  freelanceStatus: "Available",

  email: "harivarsan28@gmail.com",
  phone: "",
  location: "Tamil Nadu, India",
  workingHours: "Mon – Sat · 9am – 7pm",

  github: "https://github.com/harivarsan28-a11y",
  linkedin: "https://www.linkedin.com/in/harivarsan-s-586024449/",
  instagram: "https://www.instagram.com/harivarsan_28/",
  dribbble: "",
  behance: "",
  twitter: "",

  secAboutEyebrow: "About me",
  secAboutTitle: "Design that feels *effortless*.",
  secAboutSubtitle: "",
  secResumeEyebrow: "Resume",
  secResumeTitle: "My *journey* so far.",
  secResumeSubtitle: "",
  secServicesEyebrow: "Services",
  secServicesTitle: "How I can *help* you.",
  secServicesSubtitle: "From a single landing page to a complete product interface — design and development under one roof.",
  secWorkEyebrow: "Selected work",
  secWorkTitle: "Selected *work*.",
  secWorkSubtitle: "A showcase of featured projects, applications and creative designs.",
  secToolsEyebrow: "Tools & tech stack",
  secToolsTitle: "The tools I *create* with.",
  secToolsSubtitle: "A focused toolkit for going from first sketch to a fast, polished, production-ready website.",
  secTestimonialsEyebrow: "Testimonials",
  secTestimonialsTitle: "Kind words from *clients*.",
  secTestimonialsSubtitle: "",
  secBlogEyebrow: "Blog",
  secBlogTitle: "Notes on design & *code*.",
  secBlogSubtitle: "Thoughts, tips and lessons from designing and building websites.",

  seoTitle: "Harivarsan Srinivasan | UI/UX Specialist & Web Designer",
  seoDescription:
    "Official Portfolio of Harivarsan Srinivasan - Web Designer, UI/UX Specialist & Frontend Developer based in Tamil Nadu, India.",
};

export type SettingKey = keyof SiteSettings;

export interface SettingField {
  key: SettingKey;
  label: string;
  type: "text" | "textarea" | "lines" | "url" | "email" | "image";
  max?: number;
  help?: string;
  required?: boolean;
}

export const settingsGroups: { title: string; description: string; fields: SettingField[] }[] = [
  {
    title: "Profile",
    description: "Your name and photo, shown in the navbar, About card and footer.",
    fields: [
      { key: "fullName", label: "Full name", type: "text", max: 120, required: true },
      { key: "shortName", label: "Short name", type: "text", max: 60, required: true, help: "Used in the navbar and greetings." },
      { key: "initials", label: "Initials (logo)", type: "text", max: 3, required: true },
      { key: "title", label: "Job title", type: "text", max: 120 },
      { key: "tagline", label: "Navbar tagline", type: "text", max: 40 },
      { key: "photo", label: "Photo", type: "image", max: 500, help: "Upload your photo (a portrait works best), or use a link." },
      { key: "cvUrl", label: "CV / resume file", type: "url", max: 500, help: "Leave empty to use your auto-made colourful CV (built from these details, always up to date). Or paste a link to your own PDF." },
    ],
  },
  {
    title: "Home",
    description: "The first screen visitors see.",
    fields: [
      { key: "availabilityText", label: "Availability text", type: "text", max: 80, help: "Shown after \"Hi, I'm …\" in the top pill." },
      { key: "heroHeadline", label: "Headline", type: "textarea", max: 120, help: "Wrap a word in *stars* for the gradient style. A new line starts a new line." },
      { key: "roles", label: "Rotating roles", type: "lines", help: "One per line." },
      { key: "marquee", label: "Marquee words", type: "lines", help: "Words in the scrolling bands. One per line." },
      { key: "statYears", label: "Years of experience", type: "text", max: 10, help: "e.g. 3+" },
      { key: "statProjects", label: "Projects completed", type: "text", max: 10 },
      { key: "statClients", label: "Happy clients", type: "text", max: 10 },
      { key: "statAwards", label: "Design awards", type: "text", max: 10 },
    ],
  },
  {
    title: "About",
    description: "Your story and quick facts.",
    fields: [
      { key: "aboutHeadline", label: "Intro line", type: "textarea", max: 240, help: "Wrap words in *stars* for the gradient style." },
      { key: "aboutText", label: "About paragraph", type: "textarea", max: 1500 },
      { key: "age", label: "Age", type: "text", max: 10 },
      { key: "from", label: "From", type: "text", max: 60 },
      { key: "basedIn", label: "Based in", type: "text", max: 60 },
      { key: "freelanceStatus", label: "Freelance status", type: "text", max: 40, help: "e.g. Available, Booked until March" },
    ],
  },
  {
    title: "Contact",
    description: "Shown in the Contact section, menu and footer.",
    fields: [
      { key: "email", label: "Email", type: "email", max: 200, required: true },
      { key: "phone", label: "Phone", type: "text", max: 40, help: "Optional. Hidden when empty." },
      { key: "location", label: "Location", type: "text", max: 80 },
      { key: "workingHours", label: "Working hours", type: "text", max: 80 },
    ],
  },
  {
    title: "Social links",
    description: "Full https:// links. Empty ones are hidden.",
    fields: [
      { key: "linkedin", label: "LinkedIn", type: "url", max: 300 },
      { key: "github", label: "GitHub", type: "url", max: 300 },
      { key: "dribbble", label: "Dribbble", type: "url", max: 300 },
      { key: "behance", label: "Behance", type: "url", max: 300 },
      { key: "instagram", label: "Instagram", type: "url", max: 300 },
      { key: "twitter", label: "X / Twitter", type: "url", max: 300 },
    ],
  },
  {
    title: "Section headings",
    description: "The small label, big heading and subtitle at the top of each section. Wrap a word in *stars* for the gradient style.",
    fields: [
      { key: "secAboutEyebrow", label: "About — label", type: "text", max: 40 },
      { key: "secAboutTitle", label: "About — heading", type: "text", max: 100 },
      { key: "secAboutSubtitle", label: "About — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secResumeEyebrow", label: "Resume — label", type: "text", max: 40 },
      { key: "secResumeTitle", label: "Resume — heading", type: "text", max: 100 },
      { key: "secResumeSubtitle", label: "Resume — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secServicesEyebrow", label: "Services — label", type: "text", max: 40 },
      { key: "secServicesTitle", label: "Services — heading", type: "text", max: 100 },
      { key: "secServicesSubtitle", label: "Services — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secWorkEyebrow", label: "Work — label", type: "text", max: 40 },
      { key: "secWorkTitle", label: "Work — heading", type: "text", max: 100 },
      { key: "secWorkSubtitle", label: "Work — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secToolsEyebrow", label: "Tools — label", type: "text", max: 40 },
      { key: "secToolsTitle", label: "Tools — heading", type: "text", max: 100 },
      { key: "secToolsSubtitle", label: "Tools — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secTestimonialsEyebrow", label: "Testimonials — label", type: "text", max: 40 },
      { key: "secTestimonialsTitle", label: "Testimonials — heading", type: "text", max: 100 },
      { key: "secTestimonialsSubtitle", label: "Testimonials — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
      { key: "secBlogEyebrow", label: "Blog — label", type: "text", max: 40 },
      { key: "secBlogTitle", label: "Blog — heading", type: "text", max: 100 },
      { key: "secBlogSubtitle", label: "Blog — subtitle", type: "textarea", max: 240, help: "Optional. Leave empty to hide." },
    ],
  },
  {
    title: "SEO",
    description: "How the site appears in Google and when shared.",
    fields: [
      { key: "seoTitle", label: "Page title", type: "text", max: 120 },
      { key: "seoDescription", label: "Description", type: "textarea", max: 300 },
    ],
  },
];

export const socialKeys = ["linkedin", "github", "dribbble", "behance", "instagram", "twitter"] as const;
export const socialLabels: Record<(typeof socialKeys)[number], string> = {
  linkedin: "LinkedIn", github: "GitHub", dribbble: "Dribbble", behance: "Behance", instagram: "Instagram", twitter: "X",
};

/** Merges stored values over the defaults, keeping only known keys of the right type. */
export function mergeSettings(stored: unknown): SiteSettings {
  const out: SiteSettings = { ...defaultSettings };
  if (!stored || typeof stored !== "object") return out;
  const s = stored as Record<string, unknown>;
  for (const key of Object.keys(defaultSettings) as SettingKey[]) {
    const v = s[key];
    if (Array.isArray(defaultSettings[key])) {
      if (Array.isArray(v)) (out[key] as string[]) = v.map(String);
    } else if (typeof v === "string") {
      (out[key] as string) = v;
    }
  }
  return out;
}

/** "I design *beautiful*\ndigital" → words, with `accent` for starred words and `br` before line breaks. */
export function parseHeadline(text: string): { text: string; accent?: boolean; br?: boolean }[] {
  const out: { text: string; accent?: boolean; br?: boolean }[] = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  lines.forEach((line, li) => {
    const parts = line.split(/(\*[^*]+\*)/).filter(Boolean);
    for (const part of parts) {
      const accent = part.startsWith("*") && part.endsWith("*");
      const words = (accent ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean);
      for (const w of words) out.push({ text: w, accent });
    }
    if (li < lines.length - 1 && out.length) out[out.length - 1].br = true;
  });
  return out;
}

/** "I craft *modern products* that…" → parts for the About scroll-lit paragraph. */
export function parseAccentParts(text: string): { text: string; accent?: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/)
    .filter((p) => p.trim())
    .map((p) => (p.startsWith("*") && p.endsWith("*") ? { text: p.slice(1, -1), accent: true } : { text: p.trim() }));
}

/** "25+" → { value: 25, suffix: "+" } for count-up numbers. */
export function parseStat(s: string): { value: number; suffix: string } {
  const m = s.trim().match(/^(\d+)(.*)$/);
  return m ? { value: Number(m[1]), suffix: m[2] } : { value: 0, suffix: s };
}
