import path from "node:path";
import type { NextConfig } from "next";

// The site is a single page; old per-section addresses jump to their section.
const sections = ["about", "resume", "services", "work", "blog", "contact"];

// The repo holds frontend/, backend/, database/ and shared/ — this app imports from ../shared.
const repoRoot = path.join(__dirname, "..");

const nextConfig: NextConfig = {
  turbopack: { root: repoRoot },
  outputFileTracingRoot: repoRoot,
  async redirects() {
    return [
      ...sections.map((s) => ({ source: `/${s}`, destination: `/#${s}`, permanent: false })),
      { source: "/blog/:slug", destination: "/#blog", permanent: false },
    ];
  },
};

export default nextConfig;
