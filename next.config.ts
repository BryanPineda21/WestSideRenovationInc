import type { NextConfig } from "next";

// Security headers for every response (ROADMAP B3.5).
const isProd = process.env.NODE_ENV === 'production';
const isVercelPreview = process.env.VERCEL_ENV === 'preview';

// Content-Security-Policy: only our own scripts/styles plus the Firebase
// endpoints the admin uses. 'unsafe-inline' is required for Next.js's inline
// bootstrap scripts without per-request nonces (which would make every page
// dynamic); the policy still blocks scripts from other sites, plugins,
// framing by other sites and <base> hijacking.
const csp = [
  "default-src 'self'",
  // Vercel Analytics is served from our own domain in production; in development
  // it loads a debug script from va.vercel-scripts.com.
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval' https://va.vercel-scripts.com"}${isVercelPreview ? ' https://vercel.live' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://firebasestorage.googleapis.com https://storage.googleapis.com",
  "font-src 'self'",
  [
    "connect-src 'self'",
    'https://firestore.googleapis.com',
    'https://firebasestorage.googleapis.com',
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    isVercelPreview ? 'https://vercel.live wss://ws-us3.pusher.com' : '',
  ]
    .filter(Boolean)
    .join(' '),
  `frame-src https://*.firebaseapp.com${isVercelPreview ? ' https://vercel.live' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Browsers only honor HSTS over HTTPS; one year, including subdomains (not preloaded).
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
];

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
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;