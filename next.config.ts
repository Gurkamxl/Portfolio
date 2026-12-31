import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // gzip responses from the Next server (also the default; explicit so it
  // can't silently regress). Vercel additionally serves brotli at the edge.
  compress: true,
  // Drop the X-Powered-By header: fewer bytes, no fingerprinting freebie.
  poweredByHeader: false,
  experimental: {
    // framer-motion is imported by name in HeroWorld; rewrite to direct
    // module imports so unused parts tree-shake out of the client bundle.
    // "three" is intentionally absent: HeroCanvas does `import * as THREE`,
    // which this transform cannot split, and three ships as one ESM module.
    optimizePackageImports: ["framer-motion"],
  },
  // reactStrictMode left unset on purpose: it only double-invokes effects in
  // dev (zero production/perf effect) and this codebase runs many rAF/scroll
  // loops; enabling it is a dev-hygiene choice, not a perf one.
};

export default nextConfig;
