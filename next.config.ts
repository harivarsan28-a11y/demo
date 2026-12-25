import type { NextConfig } from "next";

// The site is a single page; old per-section addresses jump to their section.
const sections = ["about", "resume", "services", "work", "blog", "contact"];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...sections.map((s) => ({ source: `/${s}`, destination: `/#${s}`, permanent: false })),
      { source: "/blog/:slug", destination: "/#blog", permanent: false },
    ];
  },
};

export default nextConfig;
