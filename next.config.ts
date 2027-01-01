import type { NextConfig } from "next";

/** Sent with every response. Other websites can't show this site (login, checkout) inside a frame. */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
