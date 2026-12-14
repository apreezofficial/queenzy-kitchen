import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // One canonical host for search engines: www.queenyskitchen.com goes to queenyskitchen.com.
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.queenyskitchen.com" }], destination: "https://queenyskitchen.com/:path*", permanent: true }];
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
