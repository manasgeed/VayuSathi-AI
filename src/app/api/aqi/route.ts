// ============================================================
// src/app/api/aqi/route.ts
// Real-time AQI & CAMS environmental telemetry route with strict
// WAQI no-store cache compliance and rate limiting
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { airQualityCoordinator } from '@/lib/providers';
import {
  applyRateLimitHeaders,
  consumeRateLimit,
  getClientIdentifier,
  RateLimitResult,
} from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const querySchema = z.object({
  lat: z.preprocess(
    (val) => (val === null || val === undefined || val === '' ? undefined : Number(val)),
    z.number().min(-90).max(90)
  ),
  lon: z.preprocess(
    (val) => (val === null || val === undefined || val === '' ? undefined : Number(val)),
    z.number().min(-180).max(180)
  ),
  locationName: z.string().max(120).optional(),
  provider: z.string().max(50).optional(),
  refresh: z.enum(['true', 'false']).optional(),
});

function parseAqiQuery(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return querySchema.safeParse({
    lat: searchParams.get('lat'),
    lon: searchParams.get('lon'),
    locationName: searchParams.get('locationName') || undefined,
    provider: searchParams.get('provider') || undefined,
    refresh: searchParams.get('refresh') || undefined,
  });
}

function attachAqiHeaders(
  response: NextResponse,
  dataType: string,
  rate: RateLimitResult
): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  applyRateLimitHeaders(response, rate);

  if (dataType === 'ground-station-observation') {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
  } else {
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  }
  return response;
}

/**
 * Fetches server-verified ground station (WAQI) or model forecast (CAMS) telemetry.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const rate = consumeRateLimit(`aqi:${getClientIdentifier(request)}`, 60, 60_000);
  if (!rate.allowed) {
    const blocked = NextResponse.json(
      { success: false, error: 'Too many air quality requests. Please retry shortly.' },
      { status: 429 }
    );
    return applyRateLimitHeaders(blocked, rate);
  }

  try {
    const parsed = parseAqiQuery(request);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { lat, lon, locationName, provider, refresh } = parsed.data;
    const result = await airQualityCoordinator.fetchAirQuality({
      lat,
      lon,
      locationName,
      preferredProvider: provider,
      bypassCache: refresh === 'true',
    });

    const response = NextResponse.json({
      success: true,
      data: result.data,
      metadata: {
        isFromCache: result.isFromCache,
        providerUsed: result.providerUsed,
        availableProviders: airQualityCoordinator.getAvailableProviders(),
      },
    });
    return attachAqiHeaders(response, result.data.dataType, rate);
  } catch (error: unknown) {
    console.error('AQI API Route Error:', error instanceof Error ? error.message : 'Upstream failure');
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to retrieve air quality data from environmental provider network.',
        message: 'Service temporarily unavailable. Please try refreshing shortly.',
      },
      { status: 502 }
    );
  }
}
