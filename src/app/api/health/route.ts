// ============================================================
// src/app/api/health/route.ts
// Lightweight service health endpoint with no-store cache headers
// ============================================================

import { NextResponse } from 'next/server';
import { getChatCacheSize } from '@/lib/ai/chatCache';

export const dynamic = 'force-dynamic';

/**
 * Returns runtime service status and active AI response cache occupancy.
 */
export async function GET(): Promise<NextResponse> {
  const response = NextResponse.json({
    status: 'ok',
    service: 'vayusathi-ai',
    timestamp: new Date().toISOString(),
    cacheEntries: getChatCacheSize(),
  });

  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  return response;
}
