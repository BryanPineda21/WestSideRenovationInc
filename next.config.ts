import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Put <title>/<meta> in the initial HTML for every visitor, not only known
  // search bots, so link previews and audits always see them (ROADMAP F9.1).
  htmlLimitedBots: /.*/,
  images: {
    formats: ['image/webp', 'image/avif'],
    // Optimized images are cached for 30 days; photos rarely change (ROADMAP F9.12).
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: 'westsiderenovationinc.com',
      },
      {
        protocol: 'https',
        hostname: 'www.westsiderenovationinc.com',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  compiler: {
    // Strip debug logging in production but keep errors and warnings, so server
    // failures (e.g. a lead email that didn't send) show up in Vercel's logs.
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  async redirects() {
    return [
      // Renamed in Phase 5 (ROADMAP F5.3).
      { source: '/services/repairs', destination: '/services/drywall-repair', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
}

export default nextConfig;