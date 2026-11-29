// ============================================================
// src/lib/ai/chatCache.ts
// Telemetry-pinned SHA-256 LRU cache for /api/chat responses
// Keys strictly include observationTime & AQI metrics to prevent stale reads
// ============================================================

import crypto from 'crypto';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { HouseholdProfile } from '@/lib/store/household';
import { AiAssistantResponse } from './types';

interface ChatCacheEntry {
  data: AiAssistantResponse;
  cachedAt: number;
}

const MAX_CACHE_ENTRIES = 64;
const CACHE_TTL_MS = 180_000;
const chatResponseCache = new Map<string, ChatCacheEntry>();

/**
 * Builds a deterministic SHA-256 key pinned to query, vulnerability flags, and exact telemetry snapshot.
 */
export function buildChatCacheKey(
  query: string,
  profile: HouseholdProfile,
  aqData: AirQualityData
): string {
  const metric = extractSafeAqiMetric(aqData);
  const payload = {
    query: query.toLowerCase(),
    locationName: aqData.locationName,
    dataType: aqData.dataType,
    freshness: aqData.freshnessStatus,
    obsTime: aqData.observationTime,
    aqi: metric.aqi,
    pm25: metric.pm25,
    members: {
      children: profile.hasChildren,
      elderly: profile.hasElderly,
      respiratory: profile.hasRespiratorySensitivity,
      commute: profile.commuteMode,
      km: profile.commuteDistanceKm,
    },
  };
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 24);
}

/**
 * Reads a fresh cached AI assistant response if present within TTL.
 */
export function getCachedChatResponse(key: string): AiAssistantResponse | null {
  const entry = chatResponseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    chatResponseCache.delete(key);
    return null;
  }
  return entry.data;
}

/**
 * Stores a validated AI assistant response in the bounded LRU cache.
 */
export function setCachedChatResponse(key: string, data: AiAssistantResponse): void {
  if (chatResponseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = chatResponseCache.keys().next().value;
    if (oldestKey) chatResponseCache.delete(oldestKey);
  }
  chatResponseCache.set(key, { data, cachedAt: Date.now() });
}

/**
 * Returns active bounded cache entry count.
 */
export function getChatCacheSize(): number {
  return chatResponseCache.size;
}

/**
 * Clears bounded chat cache between isolated test runs.
 */
export function resetChatCacheForTests(): void {
  chatResponseCache.clear();
}
