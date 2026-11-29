// ============================================================
// next.config.ts
// Next.js security headers & environment-aware CSP policy
// ============================================================

import type { NextConfig } from 'next';

const isVercelPreview = process.env.VERCEL_ENV === 'preview';
const allowDevEval = process.env.NODE_ENV !== 'production';

// Allow 'unsafe-eval' only in local dev / preview overlays; keep production CSP strictly locked down.
const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  ...(allowDevEval ? ["'unsafe-eval'"] : []),
  ...(isVercelPreview ? ['https://vercel.live'] : []),
].join(' ');

const CSP_POLICY = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  isVercelPreview
    ? "style-src 'self' 'unsafe-inline' https://vercel.live"
    : "style-src 'self' 'unsafe-inline'",
  isVercelPreview
    ? "img-src 'self' data: blob: https://vercel.live https://vercel.com"
    : "img-src 'self' data: blob:",
  isVercelPreview ? "font-src 'self' data: https://vercel.live" : "font-src 'self' data:",
  isVercelPreview
    ? "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com"
    : "connect-src 'self'",
  isVercelPreview ? "frame-src 'self' https://vercel.live" : "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: CSP_POLICY,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
