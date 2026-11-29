// ============================================================
// src/app/api/chat/route.ts
// Server-grounded conversational AI endpoint enforcing strict Zod schemas,
// prompt-injection defense, telemetry-pinned SHA-256 caching, and rate limits
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { askVayuSathiAssistant } from '@/lib/ai/gemini';
import {
  buildChatCacheKey,
  getCachedChatResponse,
  setCachedChatResponse,
} from '@/lib/ai/chatCache';
import {
  buildChatSuccessResponse,
  parseAndValidateChatRequest,
  resolveServerChatTelemetry,
} from '@/lib/ai/chatRouteHelpers';
import {
  applyRateLimitHeaders,
  consumeRateLimit,
  getClientIdentifier,
} from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

function rateLimitBlocked(
  rate: ReturnType<typeof consumeRateLimit>,
  error: string
): NextResponse {
  return applyRateLimitHeaders(NextResponse.json({ success: false, error }, { status: 429 }), rate);
}

/**
 * Handles grounded family air-quality Q&A requests with zero client AQI trust.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const clientId = getClientIdentifier(request);
  const rate = consumeRateLimit(`chat:${clientId}`, 20, 60_000);
  if (!rate.allowed) {
    return rateLimitBlocked(rate, 'Rate limit exceeded. Please wait before sending more AI questions.');
  }

  const globalRate = consumeRateLimit('chat:instance-global', 120, 60_000);
  if (!globalRate.allowed) {
    return rateLimitBlocked(globalRate, 'Service temporarily busy. Please try again shortly.');
  }

  try {
    const validated = await parseAndValidateChatRequest(request);
    if (!validated.ok) return validated.response;

    const { cleanQuery, profile, location } = validated.data;
    const verifiedAqData = await resolveServerChatTelemetry(profile, location);
    const cacheKey = buildChatCacheKey(cleanQuery, profile, verifiedAqData);
    const cached = getCachedChatResponse(cacheKey);
    if (cached) {
      return buildChatSuccessResponse(cached, rate, 'HIT');
    }

    const response = await askVayuSathiAssistant({
      query: cleanQuery,
      aqData: verifiedAqData,
      profile,
    });
    setCachedChatResponse(cacheKey, response);
    return buildChatSuccessResponse(response, rate, 'MISS');
  } catch (err: unknown) {
    // CWE-209 mitigation: never log sensitive user payloads or secret keys
    console.error('Chat API route error:', err instanceof Error ? err.name : 'InternalError');
    return NextResponse.json(
      { success: false, error: 'Failed to process assistant request' },
      { status: 500 }
    );
  }
}
