import type { NextConfig } from 'next';

const isVercelPreview = process.env.VERCEL_ENV === 'preview';

// Allow Vercel Toolbar scripts only in Preview deployments while keeping Production CSP strict.
const CSP_POLICY = [
  "default-src 'self'",
  isVercelPreview
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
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
