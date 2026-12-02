import type { NextConfig } from "next";

const SITEMAP_ALIASES = [
  "/sitemaps.xml",
  "/site-map.xml",
  "/site-maps.xml",
  "/sitemap_index.xml",
  "/sitemap-index.xml",
  "/sitemap",
  "/sitemaps",
  "/site-map",
  "/site-maps",
];

const nextConfig: NextConfig = {
  experimental: {
    staleTimes: {
      dynamic: 1800, // 30 minutes in-browser router cache
      static: 1800,
    },
  },
  async redirects() {
    return SITEMAP_ALIASES.map((source) => ({
      source,
      destination: "/sitemap.xml",
      permanent: true,
    }));
  },
};

export default nextConfig;
