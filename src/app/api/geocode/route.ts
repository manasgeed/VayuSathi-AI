// ============================================================
// src/app/api/geocode/route.ts
// Indian city and 6-digit PIN geocoding HTTP endpoint with rate limits
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { searchLocations } from '@/lib/geocoding';
import {
  applyRateLimitHeaders,
  consumeRateLimit,
  getClientIdentifier,
  stripControlChars,
} from '@/lib/security/rateLimit';

const querySchema = z.object({
  q: z.string().max(100),
});

export async function GET(request: NextRequest) {
  const clientId = getClientIdentifier(request);
  const rate = consumeRateLimit(`geocode:${clientId}`, 60, 60_000);
  if (!rate.allowed) {
    const blocked = NextResponse.json(
      { success: false, error: 'Too many location searches. Please wait a moment.' },
      { status: 429 }
    );
    return applyRateLimitHeaders(blocked, rate);
  }

  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({ q: searchParams.get('q') || '' });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid location query parameter' },
        { status: 400 }
      );
    }

    const q = stripControlChars(parsed.data.q, '');
    const locations = await searchLocations(q);

    const response = NextResponse.json({
      success: true,
      query: q,
      results: locations,
    });

    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    applyRateLimitHeaders(response, rate);

    return response;
  } catch (err: unknown) {
    console.error('Geocode API error:', err instanceof Error ? err.message : 'Service failure');
    return NextResponse.json(
      {
        success: false,
        error: 'Geocoding search temporarily unavailable',
      },
      { status: 500 }
    );
  }
}
