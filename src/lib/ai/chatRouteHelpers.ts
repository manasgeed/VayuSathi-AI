// ============================================================
// src/lib/ai/chatRouteHelpers.ts
// Request validation, server telemetry resolution, and header helpers for /api/chat
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AirQualityData } from '@/lib/aqi/types';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
import { airQualityCoordinator } from '@/lib/providers';
import { containsPromptInjectionAttempt } from '@/lib/security/promptGuard';
import { applyRateLimitHeaders, RateLimitResult, stripControlChars } from '@/lib/security/rateLimit';
import { HouseholdProfile, householdSchema } from '@/lib/store/household';

const MAX_CHAT_BODY_BYTES = 16_384;
const MAX_QUERY_CHARS = 800;

const coordinateLocationSchema = z
  .object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    locationName: z.string().trim().min(1).max(120).optional(),
    preferredProvider: z.enum(['auto', 'waqi', 'open-meteo']).optional(),
  })
  .strict();

export const chatRequestSchema = z
  .object({
    query: z.string().trim().min(1).max(MAX_QUERY_CHARS),
    profile: householdSchema,
    location: coordinateLocationSchema.optional(),
  })
  .strict();

export type ValidatedChatInput = {
  cleanQuery: string;
  profile: HouseholdProfile;
  location?: z.infer<typeof coordinateLocationSchema>;
};

/**
 * Parses, enforces 16 KB size caps, schema-validates, and injection-checks chat POST payloads.
 */
export async function parseAndValidateChatRequest(
  request: NextRequest
): Promise<{ ok: true; data: ValidatedChatInput } | { ok: false; response: NextResponse }> {
  const headerLen = request.headers.get('content-length');
  if (headerLen && Number(headerLen) > MAX_CHAT_BODY_BYTES) {
    return { ok: false, response: NextResponse.json({ success: false, error: 'Request payload too large' }, { status: 413 }) };
  }

  const rawText = await request.text();
  if (rawText.length > MAX_CHAT_BODY_BYTES) {
    return { ok: false, response: NextResponse.json({ success: false, error: 'Request payload too large' }, { status: 413 }) };
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return { ok: false, response: NextResponse.json({ success: false, error: 'Malformed JSON payload' }, { status: 400 }) };
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'Invalid chat request', details: parsed.error.flatten() }, { status: 400 }),
    };
  }

  const { query, profile, location } = parsed.data;
  const cleanQuery = stripControlChars(query, ' ').slice(0, MAX_QUERY_CHARS).trim();
  if (!cleanQuery) {
    return { ok: false, response: NextResponse.json({ success: false, error: 'Missing query text' }, { status: 400 }) };
  }

  const unsafe =
    containsPromptInjectionAttempt(cleanQuery) ||
    containsPromptInjectionAttempt(profile.name) ||
    containsPromptInjectionAttempt(profile.location.displayName);
  if (unsafe) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: 'Input contains disallowed instruction-override or credential-probing text.' },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: { cleanQuery, profile, location } };
}

/**
 * Resolves verified air-quality telemetry server-side without trusting client AQI numbers.
 */
export async function resolveServerChatTelemetry(
  profile: HouseholdProfile,
  location?: ValidatedChatInput['location']
): Promise<AirQualityData> {
  const hasCoords = location !== undefined || profile.location.coordinatesAvailable !== false;
  const targetLat = location?.latitude ?? profile.location.latitude;
  const targetLon = location?.longitude ?? profile.location.longitude;
  const targetName = stripControlChars(
    location?.locationName ?? profile.location.displayName ?? profile.location.name,
    ' '
  ).slice(0, 120);

  if (!hasCoords || !Number.isFinite(targetLat) || !Number.isFinite(targetLon)) {
    return buildUnavailableAirQualityData({
      state: 'location-unavailable',
      locationName: targetName || 'Selected Locality',
      reason: 'Geographic coordinates are unavailable for this locality, so live AQI telemetry cannot be retrieved.',
    });
  }

  try {
    const fetched = await airQualityCoordinator.fetchAirQuality({
      lat: targetLat,
      lon: targetLon,
      locationName: targetName || undefined,
      preferredProvider: location?.preferredProvider ?? 'auto',
      bypassCache: false,
    });
    return fetched.data;
  } catch {
    return buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: targetName || `${targetLat.toFixed(2)}, ${targetLon.toFixed(2)}`,
      latitude: targetLat,
      longitude: targetLon,
      reason: 'External air-quality monitoring and forecast providers are temporarily unreachable from the server.',
    });
  }
}

/**
 * Applies defensive response headers, cache hit indicator, and rate-limit metadata.
 */
export function buildChatSuccessResponse(
  data: unknown,
  rate: RateLimitResult,
  cacheState: 'HIT' | 'MISS'
): NextResponse {
  const res = NextResponse.json({ success: true, data });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-Cache', cacheState);
  return applyRateLimitHeaders(res, rate);
}
