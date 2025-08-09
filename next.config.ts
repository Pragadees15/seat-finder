import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Ensure fetch caching doesn't interfere with live scraping
    staleTimes: { dynamic: 0 },
  },
};

export default nextConfig;
