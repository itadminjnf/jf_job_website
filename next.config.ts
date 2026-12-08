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
    const sitemapRedirects = SITEMAP_ALIASES.map((source) => ({
      source,
      destination: "/sitemap.xml",
      permanent: true,
    }));

    const legacyPortalRedirects = [
      {
        source: "/vacancy/:path*",
        destination: "/vacancies",
        permanent: true,
      },
      {
        source: "/assignment/:path*",
        destination: "/vacancies",
        permanent: true,
      },
    ];

    return [...sitemapRedirects, ...legacyPortalRedirects];
  },
};

export default nextConfig;
