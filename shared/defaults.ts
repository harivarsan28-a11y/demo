// Default site content. Used as the fallback when the database is not set up,
// and as the starter content when you click "Load starter content" in the admin.
import type {
  Plan, ProcessStep, Service, Tool, BlogPost, Certification, Project, Skill, Testimonial, TimelineItem } from "./types.js";

export const defaultProjects: Project[] = [
  {
    id: 1,
    title: "DataBurst Analytics",
    category: "Web App",
    subCategory: "Dashboard / Data Visualization",
    image: "/project1.jpg",
    description: "Real-time enterprise analytics suite with customizable metrics, live user tracking and automated reporting.",
    fullDetails: "DataBurst Analytics is an end-to-end web dashboard built for high-throughput data processing. It aggregates real-time metrics, visualizes traffic conversions, and outputs scheduled reports with granular user permission controls.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Recharts"],
    liveUrl: "https://example.com/databurst",
    githubUrl: "https://github.com/example/databurst",
  },
  {
    id: 2,
    title: "Nexus AI Studio",
    category: "AI & Data",
    subCategory: "AI / SaaS Platform",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    description: "Generative AI workspace for prompt engineering, workflow automation and multimodal model orchestration.",
    fullDetails: "Nexus AI Studio provides creators and developers with a visual node editor to chain AI prompts, fine-tune model parameters, and automatically generate production-ready code and asset pipelines.",
    tags: ["React", "Python", "OpenAI API", "FastAPI"],
    liveUrl: "https://example.com/nexus-ai",
    githubUrl: "https://github.com/example/nexus-ai",
  },
  {
    id: 3,
    title: "Aura Luxe E-Commerce",
    category: "Web App",
    subCategory: "E-Commerce / Storefront",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    description: "Luxury storefront with interactive 3D product previews, instant search and a seamless checkout flow.",
    fullDetails: "A modern e-commerce application engineered for speed and conversion. Features server-side rendering for instant page loads, interactive 3D canvas product previews, and global multi-currency checkout.",
    tags: ["Next.js", "Stripe", "Three.js", "Zustand"],
    liveUrl: "https://example.com/aura-luxe",
    githubUrl: "https://github.com/example/aura-luxe",
  },
  {
    id: 4,
    title: "Pulse Health Tracker",
    category: "Mobile App",
    subCategory: "iOS & Android App",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    description: "Biometric monitoring app for workout tracking, wearable sync and personalized nutrition planning.",
    fullDetails: "Pulse connects with smartwatch sensors to deliver real-time heart rate analysis, sleep quality scoring, and automated workout recommendations driven by machine learning.",
    tags: ["React Native", "Expo", "GraphQL", "Tailwind"],
    liveUrl: "https://example.com/pulse-health",
    githubUrl: "https://github.com/example/pulse-health",
  },
  {
    id: 5,
    title: "FinVault Web3 Wallet",
    category: "UI/UX Design",
    subCategory: "Crypto & FinTech Platform",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    description: "DeFi portal with live market feeds, visual portfolio rebalancing and instant asset swaps.",
    fullDetails: "FinVault presents a sleek, accessible UI for Web3 asset management. Designed to reduce transaction anxiety through clear gas fee estimates, security audits, and visual portfolio charts.",
    tags: ["Figma", "UI/UX", "Design System", "Prototyping"],
    liveUrl: "https://example.com/finvault",
    githubUrl: "https://github.com/example/finvault",
  },
  {
    id: 6,
    title: "CloudScale SaaS Platform",
    category: "Web App",
    subCategory: "Cloud Infrastructure Tool",
    image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    description: "DevOps cloud console with automated microservice deployments and visual CI/CD monitoring.",
    fullDetails: "CloudScale simplifies multi-cloud infrastructure orchestration into a clean unified console. Developers can launch container clusters, configure domain routing, and monitor health logs in real time.",
    tags: ["TypeScript", "Node.js", "Docker", "PostgreSQL"],
    liveUrl: "https://example.com/cloudscale",
    githubUrl: "https://github.com/example/cloudscale",
  },
];

export const defaultTimeline: TimelineItem[] = [
  {
    id: "exp-1",
    period: "2024 — Now",
    title: "Web Designer & Web Developer",
    subtitle: "Vcinnovate Solutions LLP",
    description: "Designing and developing responsive, high-performance web applications using modern front-end technologies and interactive design principles.",
    highlights: [
      "Architected modern responsive UI solutions for client projects",
      "Improved website performance and cross-browser responsiveness by 35%",
      "Collaborated with cross-functional teams to ship pixel-perfect designs",
    ],
    type: "experience",
  },
  {
    id: "exp-2",
    period: "2024",
    title: "Web Design & Development Intern",
    subtitle: "Vcinnovate Solutions LLP",
    description: "Hands-on experience in web interface design, HTML/CSS structuring, component styling and client web deployment.",
    highlights: [
      "Crafted custom UI mockups and converted them into clean code",
      "Assisted senior engineers with bug fixes and responsive layouts",
    ],
    type: "experience",
  },
  {
    id: "edu-1",
    period: "2028 — 2030",
    title: "Master of Design",
    subtitle: "University of Design",
    description: "Advanced specialisation in User Experience, Design Systems, Interactive Prototyping and Digital Product Strategy.",
    highlights: ["Specialised in Design Systems & UI Architecture", "Lead UX Researcher for industry capstone projects"],
    type: "education",
  },
  {
    id: "edu-2",
    period: "2024 — 2028",
    title: "B.E. Electronics & Communication Engineering",
    subtitle: "Anna University",
    description: "Core engineering fundamentals, software development methodologies, embedded systems and web technology foundations.",
    highlights: ["Graduated with academic excellence", "Head of Web & Tech Committee"],
    type: "education",
  },
];

export const defaultSkills: Skill[] = [
  { name: "Web Design & UI/UX", level: 95 },
  { name: "HTML / CSS / Tailwind", level: 95 },
  { name: "Figma & Wireframing", level: 92 },
  { name: "React / Next.js", level: 90 },
  { name: "JavaScript / TypeScript", level: 88 },
];

export const defaultCertifications: Certification[] = [
  { title: "Certified Web Developer", issuer: "Vcinnovate Academy", year: "2024" },
  { title: "UI/UX & Design Systems", issuer: "Design Guild", year: "2025" },
];

// SAMPLE CONTENT — replace with real client feedback (and permission to use it) before publishing.
export const defaultTestimonials: Testimonial[] = [
  {
    quote:
      "Harivarsan turned our rough idea into a clean, modern website. The design feels premium and our visitors spend far longer on the site now.",
    name: "Client Name",
    role: "Founder, Startup",
    rating: 5,
  },
  {
    quote:
      "Very responsive and detail-oriented. Every screen was pixel-perfect on desktop and mobile, and he explained each design decision clearly.",
    name: "Client Name",
    role: "Marketing Lead, Agency",
    rating: 5,
  },
  {
    quote:
      "Fast delivery, great communication and a beautiful UI. Our dashboard is easier to use and the team loves the new look.",
    name: "Client Name",
    role: "Product Manager, SaaS",
    rating: 5,
  },
];

// SAMPLE ARTICLES — edit, replace or remove these.
export const defaultPosts: BlogPost[] = [
  {
    slug: "designing-beautiful-landing-pages",
    title: "7 principles for designing beautiful landing pages",
    excerpt: "Hierarchy, whitespace, contrast and a single clear call-to-action — the small decisions that make a landing page convert.",
    date: "Dec 12, 2026",
    readTime: "5 min read",
    tag: "Web Design",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    content: [
      { text: "A landing page has one job: guide a visitor towards a single action. Every design choice should support that goal." },
      { heading: "1. Lead with a clear headline", text: "Visitors decide within seconds whether to stay. Say what you offer and who it is for in one short, bold sentence." },
      { heading: "2. Use whitespace generously", text: "Space is not wasted — it groups related content, creates rhythm and makes the important parts stand out." },
      { heading: "3. One primary call-to-action", text: "Give the main button the strongest colour on the page and repeat it after each key section." },
      { heading: "4. Build visual hierarchy", text: "Size, weight and colour should tell the eye what to read first, second and third." },
      { heading: "5. Show, don't just tell", text: "Screenshots, mockups and real results build more trust than long paragraphs." },
      { heading: "6. Design mobile-first", text: "Most visitors arrive on a phone. Start with the small screen and scale up." },
      { heading: "7. Keep it fast", text: "Optimised images and lean code keep load times low — and visitors on the page." },
    ],
  },
  {
    slug: "nextjs-for-designers",
    title: "Why I build my designs with Next.js",
    excerpt: "From Figma to a fast, SEO-friendly website: how React and Next.js help designers ship what they actually designed.",
    date: "Nov 28, 2026",
    readTime: "4 min read",
    tag: "Frontend",
    image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    content: [
      { text: "As a designer who codes, I want the final website to look exactly like the design. Next.js makes that practical." },
      { heading: "Components mirror design systems", text: "A button, card or navbar in Figma becomes one reusable React component — consistent everywhere it appears." },
      { heading: "Speed out of the box", text: "Image optimisation, code splitting and server rendering keep pages fast without extra effort." },
      { heading: "Great for SEO", text: "Pages are rendered with real HTML and metadata, so search engines can read them easily." },
      { heading: "Tailwind CSS pairs perfectly", text: "Utility classes map closely to design tokens — spacing, colours and type scales — so the code stays faithful to the design." },
    ],
  },
  {
    slug: "choosing-a-color-palette",
    title: "How to choose a colour palette for your brand website",
    excerpt: "A practical approach to picking primary, accent and neutral colours that look great in both light and dark mode.",
    date: "Nov 10, 2026",
    readTime: "6 min read",
    tag: "UI/UX",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    content: [
      { text: "Colour sets the mood of a website before a single word is read. A good palette is small, purposeful and accessible." },
      { heading: "Start with one primary colour", text: "Pick the colour that best represents the brand and use it for key actions and highlights." },
      { heading: "Add one or two accents", text: "Neighbouring hues create smooth gradients; a contrasting accent adds energy in small doses." },
      { heading: "Lean on neutrals", text: "Most of the interface should be neutral backgrounds and text, letting the brand colour shine." },
      { heading: "Check contrast", text: "Text must stay readable — aim for at least 4.5:1 contrast for body copy in both light and dark themes." },
    ],
  },
];

export const defaultServices: Service[] = [
  {
    icon: "Monitor",
    title: "Web Design",
    description: "Modern, visually striking websites that reflect your brand and turn visitors into customers.",
    points: ["Landing pages & business sites", "Brand-matched visual style", "Conversion-focused layouts"],
  },
  {
    icon: "PenTool",
    title: "UI/UX Design",
    description: "Research-driven interfaces with clear user flows, wireframes and interactive prototypes.",
    points: ["Wireframes & user flows", "Design systems in Figma", "Clickable prototypes"],
  },
  {
    icon: "Code2",
    title: "Frontend Development",
    description: "Fast, accessible, SEO-friendly websites built with React, Next.js and Tailwind CSS.",
    points: ["React / Next.js builds", "Clean, reusable components", "Performance optimisation"],
  },
  {
    icon: "Smartphone",
    title: "Responsive Redesign",
    description: "Give an existing site a fresh look that works beautifully on every screen size.",
    points: ["Mobile-first redesign", "Speed & accessibility fixes", "Modern refresh of old sites"],
  },
];

// Starting prices are placeholders — adjust them to your real rates in the admin.
export const defaultPlans: Plan[] = [
  {
    name: "Starter",
    price: "₹4,999",
    note: "Perfect for a personal brand",
    features: ["1-page landing website", "Responsive design", "Contact form", "1 round of revisions", "Delivery in 5 days"],
    featured: false,
  },
  {
    name: "Professional",
    price: "₹14,999",
    note: "Most popular for small businesses",
    features: ["Up to 5 pages", "Custom UI/UX design", "Next.js development", "Basic SEO setup", "3 rounds of revisions", "Delivery in 2 weeks"],
    featured: true,
  },
  {
    name: "Premium",
    price: "₹29,999",
    note: "For products & growing brands",
    features: ["Up to 10 pages / web app UI", "Full design system", "Animations & interactions", "Performance optimisation", "Unlimited revisions", "1 month of support"],
    featured: false,
  },
];

export const defaultProcess: ProcessStep[] = [
  { icon: "Search", title: "Discover", text: "We talk about your goals, audience and ideas, and agree on scope and timeline." },
  { icon: "Lightbulb", title: "Design", text: "Wireframes, then polished UI designs in Figma — refined together with your feedback." },
  { icon: "Code2", title: "Build", text: "I develop the site with clean, responsive code and test it on every device." },
  { icon: "Rocket", title: "Launch", text: "Deploy, final checks and a hand-over — plus support after your site goes live." },
];

export const defaultTools: Tool[] = [
  { group: "Design", short: "Fg", color: "#A259FF", name: "Figma", note: "UI design & prototyping" },
  { group: "Design", short: "Xd", color: "#FF61F6", name: "Adobe XD", note: "Wireframes & flows" },
  { group: "Design", short: "Ps", color: "#31A8FF", name: "Photoshop", note: "Image editing" },
  { group: "Design", short: "Ai", color: "#FF9A00", name: "Illustrator", note: "Icons & vector art" },
  { group: "Development", short: "Re", color: "#61DAFB", name: "React", note: "Component UIs" },
  { group: "Development", short: "Nx", color: "#64748B", name: "Next.js", note: "Full-stack web apps" },
  { group: "Development", short: "Ts", color: "#3178C6", name: "TypeScript", note: "Type-safe code" },
  { group: "Development", short: "Tw", color: "#38BDF8", name: "Tailwind CSS", note: "Utility-first styling" },
  { group: "Workflow", short: "Js", color: "#F7DF1E", name: "JavaScript", note: "Interactivity" },
  { group: "Workflow", short: "H5", color: "#E34F26", name: "HTML & CSS", note: "Semantic markup" },
  { group: "Workflow", short: "Gh", color: "#8B949E", name: "Git & GitHub", note: "Version control" },
  { group: "Workflow", short: "Vs", color: "#007ACC", name: "VS Code", note: "Daily editor" },
];
