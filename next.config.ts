import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  experimental: {
    // Upgrades go through reviewed dependency PRs (Dependabot + pnpm audit in CI),
    // not through instructions printed by the CLI to coding agents.
    // This also removes the managed upgrade block from AGENTS.md.
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
