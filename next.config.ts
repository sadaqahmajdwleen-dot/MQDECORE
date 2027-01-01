import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * The dev-only route indicator defaults to bottom-left, where it covered the
   * WhatsApp button (bottom-right is the AI chat; the top corners are the navbar).
   * `false` only hides the badge — compile and runtime errors still surface in
   * the error overlay (see node_modules/next/dist/docs/.../devIndicators.md).
   */
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
