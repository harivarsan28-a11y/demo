// Shapes of the site's content, shared by the database layer, the admin and the sections.

export interface Project {
  id: number;
  title: string;
  category: string;
  subCategory: string;
  image: string;
  description: string;
  fullDetails: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  type: "education" | "experience";
}

export interface Skill {
  name: string;
  level: number;
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
  image?: string; // uploaded certificate picture
  link?: string; // online verification page
  credentialId?: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  rating: number;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tag: string;
  image: string;
  content: { heading?: string; text: string }[];
}

export interface Service {
  icon: string; // lucide icon name, see ICON_NAMES in resources.ts
  title: string;
  description: string;
  points: string[];
}

export interface Plan {
  name: string;
  price: string;
  note: string;
  features: string[];
  featured: boolean;
}

export interface ProcessStep {
  icon: string;
  title: string;
  text: string;
}

export interface Tool {
  name: string;
  short: string; // 2-letter badge, e.g. "Fg"
  color: string; // brand colour, #RRGGBB
  note: string;
  group: string; // e.g. Design, Development, Workflow
}

export interface SiteContent {
  projects: Project[];
  timeline: TimelineItem[];
  skills: Skill[];
  certifications: Certification[];
  testimonials: Testimonial[];
  posts: BlogPost[];
  services: Service[];
  plans: Plan[];
  process: ProcessStep[];
  tools: Tool[];
}

/* Visitor numbers shown on the admin dashboard */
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
