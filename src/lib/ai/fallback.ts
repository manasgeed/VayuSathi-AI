// ============================================================
// src/lib/ai/fallback.ts
// Deterministic offline expert assistant dispatcher
// ============================================================

import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse, buildCanonicalGroundedData } from './types';
import {
  buildChildrenPlayResponse,
  buildCommuteMaskResponse,
  buildGeneralConsultationResponse,
  buildIndoorPurifierResponse,
  buildUnavailableFallback,
  buildWindowVentilationResponse,
  FallbackContext,
} from './fallbackTopics';

const TOPIC_MATCHERS: Array<{
  keywords: string[];
  builder: (ctx: FallbackContext) => Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'>;
}> = [
  { keywords: ['child', 'play', 'outside', 'sport'], builder: buildChildrenPlayResponse },
  { keywords: ['window', 'ventilate', 'fresh air'], builder: buildWindowVentilationResponse },
  { keywords: ['commute', 'mask', 'bike', 'metro', 'travel'], builder: buildCommuteMaskResponse },
  { keywords: ['bedroom', 'purifier', 'indoor', 'plant'], builder: buildIndoorPurifierResponse },
];

/**
 * Produces deterministic, telemetry-grounded household guidance without external AI keys.
 */
export function generateDeterministicAiResponse(
  userQuery: string,
  aqData: AirQualityData,
  profile: HouseholdProfile
): AiAssistantResponse {
  const safeMetric = extractSafeAqiMetric(aqData);
  const grounded = buildCanonicalGroundedData(aqData);
  if (!safeMetric.isAvailable || safeMetric.aqi === null || safeMetric.category === null) {
    return buildUnavailableFallback(aqData, profile, grounded);
  }

  const metricLabel = safeMetric.isOfficial
    ? `Official CPCB NAQI ${safeMetric.aqi} (${safeMetric.category})`
    : `Indicative CPCB Estimate ${safeMetric.aqi} (${safeMetric.category}, Non-Regulatory)`;
  const freshnessSuffix =
    aqData.freshnessStatus === 'delayed' || aqData.freshnessStatus === 'stale'
      ? ` Freshness warning: ${aqData.freshnessNote}`
      : '';

  const ctx: FallbackContext = {
    aqData,
    profile,
    aqi: safeMetric.aqi,
    category: safeMetric.category,
    pm25: safeMetric.pm25,
    metricLabel,
    freshnessSuffix,
    grounded,
  };

  const lower = userQuery.toLowerCase();
  const matched = TOPIC_MATCHERS.find((entry) => entry.keywords.some((kw) => lower.includes(kw)));
  const body = matched ? matched.builder(ctx) : buildGeneralConsultationResponse(ctx);

  return {
    ...body,
    groundedDataUsed: grounded,
    mode: 'deterministic-fallback',
    modelUsed: 'VayuSathi Deterministic Expert Engine (Offline Mode)',
  };
}
