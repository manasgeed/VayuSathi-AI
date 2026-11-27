import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { askVayuSathiAssistant } from '@/lib/ai/gemini';
import { airQualityCoordinator } from '@/lib/providers';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
import { householdSchema } from '@/lib/store/household';
import { containsPromptInjectionAttempt } from '@/lib/security/promptGuard';
import {
  applyRateLimitHeaders,
  consumeRateLimit,
  getClientIdentifier,
  stripControlChars,
} from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const MAX_CHAT_BODY_BYTES = 16_384; // 16 KB tight ceiling (telemetry is fetched server-side)
const MAX_QUERY_CHARS = 800;

const coordinateLocationSchema = z
  .object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    locationName: z.string().trim().min(1).max(120).optional(),
    preferredProvider: z.enum(['auto', 'waqi', 'open-meteo']).optional(),
  })
  .strict();

// Strict schema: rejects browser-submitted AQI / aqData or unexpected extra fields
const chatRequestSchema = z
  .object({
    query: z.string().trim().min(1).max(MAX_QUERY_CHARS),
    profile: householdSchema,
    location: coordinateLocationSchema.optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  const clientId = getClientIdentifier(request);
  const rate = consumeRateLimit(`chat:${clientId}`, 20, 60_000);
  if (!rate.allowed) {
    const blocked = NextResponse.json(
      {
        success: false,
        error: 'Rate limit exceeded. Please wait before sending more AI questions.',
      },
      { status: 429 }
    );
    return applyRateLimitHeaders(blocked, rate);
  }

  // Secondary instance-wide safety ceiling to prevent rotated-header AI quota exhaustion
  const globalRate = consumeRateLimit('chat:instance-global', 120, 60_000);
  if (!globalRate.allowed) {
    const blocked = NextResponse.json(
      {
        success: false,
        error: 'Service temporarily busy. Please try again shortly.',
      },
      { status: 429 }
    );
    return applyRateLimitHeaders(blocked, globalRate);
  }

  try {
    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader && Number(contentLengthHeader) > MAX_CHAT_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Request payload too large' },
        { status: 413 }
      );
    }

    const rawText = await request.text();
    if (rawText.length > MAX_CHAT_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Request payload too large' },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload' },
        { status: 400 }
      );
    }

    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid chat request',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { query, profile, location } = parsed.data;
    const cleanQuery = stripControlChars(query, ' ').slice(0, MAX_QUERY_CHARS).trim();

    if (!cleanQuery) {
      return NextResponse.json(
        { success: false, error: 'Missing query text' },
        { status: 400 }
      );
    }

    if (
      containsPromptInjectionAttempt(cleanQuery) ||
      containsPromptInjectionAttempt(profile.name) ||
      containsPromptInjectionAttempt(profile.location.displayName)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Input contains disallowed instruction-override or credential-probing text.',
        },
        { status: 400 }
      );
    }

    // Never trust client-supplied AQI metrics: always verify/fetch server-side by validated coordinates
    const hasUsableCoords =
      location !== undefined || profile.location.coordinatesAvailable !== false;
    const targetLat = location?.latitude ?? profile.location.latitude;
    const targetLon = location?.longitude ?? profile.location.longitude;
    const targetName = stripControlChars(
      location?.locationName ?? profile.location.displayName ?? profile.location.name,
      ' '
    ).slice(0, 120);

    let verifiedAqData;
    if (!hasUsableCoords || !Number.isFinite(targetLat) || !Number.isFinite(targetLon)) {
      verifiedAqData = buildUnavailableAirQualityData({
        state: 'location-unavailable',
        locationName: targetName || 'Selected Locality',
        reason:
          'Geographic coordinates are unavailable for this locality, so live AQI telemetry cannot be retrieved.',
      });
    } else {
      try {
        const fetched = await airQualityCoordinator.fetchAirQuality({
          lat: targetLat,
          lon: targetLon,
          locationName: targetName || undefined,
          preferredProvider: location?.preferredProvider ?? 'auto',
          bypassCache: false,
        });
        verifiedAqData = fetched.data;
      } catch {
        verifiedAqData = buildUnavailableAirQualityData({
          state: 'provider-unavailable',
          locationName: targetName || `${targetLat.toFixed(2)}, ${targetLon.toFixed(2)}`,
          latitude: targetLat,
          longitude: targetLon,
          reason:
            'External air-quality monitoring and forecast providers are temporarily unreachable from the server.',
        });
      }
    }

    const response = await askVayuSathiAssistant({
      query: cleanQuery,
      aqData: verifiedAqData,
      profile,
    });

    const res = NextResponse.json({
      success: true,
      data: response,
    });

    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');
    res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    applyRateLimitHeaders(res, rate);

    return res;
  } catch (err: unknown) {
    // CWE-209 mitigation: never log sensitive user/household payloads or secret keys
    console.error('Chat API route error:', err instanceof Error ? err.name : 'InternalError');
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process assistant request',
      },
      { status: 500 }
    );
  }
}
