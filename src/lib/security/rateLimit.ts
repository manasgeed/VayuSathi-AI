// ============================================================
// src/lib/security/rateLimit.ts
// Bounded sliding-window rate limiter & proxy IP extraction helpers
// ============================================================

import type { NextRequest, NextResponse } from 'next/server';

interface RateBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 2000;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSeconds: number;
}

/**
 * Architecture Note (Serverless / Proxy Limitations):
 * 1. This limiter uses an in-memory sliding-window Map scoped to a single Node/serverless instance.
 *    Counters reset on cold starts and are NOT shared across concurrent serverless replicas; multi-instance
 *    production deployments should back this interface with a distributed store (e.g., Redis / Vercel KV).
 * 2. Untrusted `x-forwarded-for` headers can have client-forged leftmost entries. We prioritize verified
 *    edge/platform IP headers (`request.ip`, `x-vercel-forwarded-for`, `cf-connecting-ip`) and take only
 *    the rightmost reverse-proxy-appended entry from `x-forwarded-for`.
 */
export const RATE_LIMIT_ARCHITECTURE_NOTE =
  'In-memory per-instance sliding-window limiter; does not synchronize across distributed serverless replicas.';

function sanitizeIpToken(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().slice(0, 64);
  // Accept plausible IPv4 / IPv6 / bracketed address tokens without control characters or delimiters
  if (/^[a-fA-F0-9.:-]+$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

function getRightmostForwardedIp(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const parts = headerValue.split(',');
  for (let i = parts.length - 1; i >= 0; i--) {
    const token = sanitizeIpToken(parts[i]);
    if (token) return token;
  }
  return null;
}

export function getClientIdentifier(request: NextRequest): string {
  // Prefer runtime-verified / platform edge headers over client-modifiable proxy prefixes
  const reqWithIp = request as NextRequest & { ip?: string };
  const runtimeIp = sanitizeIpToken(reqWithIp.ip);
  if (runtimeIp) return runtimeIp;

  const vercelIp = getRightmostForwardedIp(request.headers.get('x-vercel-forwarded-for'));
  if (vercelIp) return vercelIp;

  const cfIp = sanitizeIpToken(request.headers.get('cf-connecting-ip'));
  if (cfIp) return cfIp;

  const realIp = sanitizeIpToken(request.headers.get('x-real-ip'));
  if (realIp) return realIp;

  // Use rightmost entry appended by nearest upstream reverse proxy rather than spoofable leftmost entry
  const forwardedIp = getRightmostForwardedIp(request.headers.get('x-forwarded-for'));
  if (forwardedIp) return forwardedIp;

  return 'local-client';
}

/**
 * Sliding-window in-memory rate limiter for API route protection.
 * Bounds memory to MAX_BUCKETS entries and drops expired timestamps per window.
 */
export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number = 60_000,
  nowMs: number = Date.now()
): RateLimitResult {
  if (limit <= 0 || windowMs <= 0) {
    return {
      allowed: false,
      limit: Math.max(0, limit),
      remaining: 0,
      resetAtMs: nowMs + 60_000,
      retryAfterSeconds: 60,
    };
  }

  const cutoff = nowMs - windowMs;
  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= limit) {
    const oldest = recent[0];
    const resetAtMs = oldest + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000));
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAtMs,
      retryAfterSeconds,
    };
  }

  recent.push(nowMs);
  if (!existing && buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) buckets.delete(oldestKey);
  }
  buckets.set(key, { timestamps: recent });

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - recent.length),
    resetAtMs: recent[0] + windowMs,
    retryAfterSeconds: 0,
  };
}

export function resetRateLimiterForTests(): void {
  buckets.clear();
}

export function stripControlChars(input: string, replaceWith = ' '): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) {
      out += input[i];
    } else if (replaceWith) {
      out += replaceWith;
    }
  }
  return out.trim();
}

export function applyRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse {
  response.headers.set('X-RateLimit-Limit', String(result.limit));
  response.headers.set('X-RateLimit-Remaining', String(result.remaining));
  if (!result.allowed) {
    response.headers.set('Retry-After', String(result.retryAfterSeconds));
  }
  return response;
}
