// ============================================================
// src/lib/aqi/__tests__/cpcbAvailabilityPb.test.ts
// Freshness thresholds, unavailable extraction safety, and 24-hr Lead (Pb) rules
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  calculateSubIndex,
  calculateCpcbAqi,
  evaluateFreshness,
  extractSafeAqiMetric,
  buildUnavailableAirQualityData,
} from '../cpcb';
import { POLLUTANT_METADATA } from '../constants';

describe('Freshness Assessment & Unavailable Safety', () => {
  it('classifies fresh, delayed, and stale observations accurately', () => {
    const now = new Date('2026-11-24T12:00:00Z');
    expect(evaluateFreshness(new Date('2026-11-24T11:15:00Z').toISOString(), now.toISOString()).status).toBe('fresh');
    expect(evaluateFreshness(new Date('2026-11-24T08:00:00Z').toISOString(), now.toISOString()).status).toBe('delayed');
    expect(evaluateFreshness(new Date('2026-11-24T02:00:00Z').toISOString(), now.toISOString()).status).toBe('stale');

    const nowMs = Date.now();
    expect(evaluateFreshness(new Date(nowMs - 3_600_000).toISOString(), new Date(nowMs).toISOString()).status).toBe('fresh');
    expect(evaluateFreshness(new Date(nowMs - 3 * 3_600_000).toISOString(), new Date(nowMs).toISOString()).status).toBe('delayed');
    expect(evaluateFreshness(new Date(nowMs - 7 * 3_600_000).toISOString(), new Date(nowMs).toISOString()).status).toBe('stale');
  });

  it('handles partial 2-pollutant ground station feed without claiming Official CPCB NAQI', () => {
    const result = calculateCpcbAqi({ pm25: 90, pm10: 150 }, { isGroundStation: true, hasSufficientAveraging: true });
    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.officialAqi).toBeNull();
    expect(result.indicativeIndex).toBe(200);
    expect(result.indicativeCategory).toBe('Moderate');
  });

  it('extractSafeAqiMetric preserves null rather than fabricating 0/50/Good/Moderate when unavailable', () => {
    const unavailable = buildUnavailableAirQualityData({
      state: 'insufficient-measurements',
      locationName: 'Test Area',
      reason: 'Missing particulate measurements.',
    });
    const metric = extractSafeAqiMetric(unavailable);
    expect(metric.isAvailable).toBe(false);
    expect(metric.aqi).toBeNull();
    expect(metric.category).toBeNull();
    expect(metric.pm25).toBeNull();
    expect(unavailable.freshnessStatus).toBe('insufficient-measurements');
  });
});

describe('Lead (Pb) Pollutant — CPCB 24-Hour Breakpoints & Unmonitored Handling', () => {
  it('specifies 24-hour averaging period metadata for Pb (not Annual NAAQS)', () => {
    expect(POLLUTANT_METADATA.pb.averagingPeriod).toBe('24-hour');
    expect(POLLUTANT_METADATA.pb.unit).toBe('µg/m³');
    expect(POLLUTANT_METADATA.pb.description).toContain('0.50 µg/m³ annual NAAQS standard');
  });

  it('calculates Pb Good, Moderate, and Severe 24-hour averaged sub-indices', () => {
    expect(calculateSubIndex('pb', 0.3, { averagingPeriod: '24-hour' })).toEqual({ subIndex: 30, category: 'Good' });
    expect(calculateSubIndex('pb', 1.5, { averagingPeriod: '24-hour' })).toEqual({ subIndex: 150, category: 'Moderate' });
    expect(calculateSubIndex('pb', 10.0, { averagingPeriod: '24-hour' })).toEqual({ subIndex: 500, category: 'Severe' });
  });

  it('rejects instantaneous or non-24-hour Pb measurements in calculateSubIndex', () => {
    expect(calculateSubIndex('pb', 0.3, { averagingPeriod: 'Instantaneous/Hourly' })).toBeNull();
    expect(calculateSubIndex('pb', 1.5, { averagingPeriod: '1-hour' })).toBeNull();
    expect(calculateSubIndex('pb', 2.5, { averagingPeriod: '8-hour' })).toBeNull();
  });

  it('does not treat instantaneous Pb measurements as valid 24-hour AQI inputs in calculateCpcbAqi', () => {
    const unaveragedResult = calculateCpcbAqi(
      { pm25: 75, pm10: 90, pb: 2.5 },
      { isGroundStation: true, hasSufficientAveraging: false }
    );
    expect(unaveragedResult.subIndices.pb).toBeNull();
    expect(unaveragedResult.indicativeIndex).toBe(149);

    const mixedResult = calculateCpcbAqi(
      { pm25: 45, pm10: 80, pb: 2.5 },
      { isGroundStation: true, hasSufficientAveraging: true, averagingPeriods: { pb: 'Instantaneous/Hourly' } }
    );
    expect(mixedResult.subIndices.pb).toBeNull();
    expect(mixedResult.meetsOfficialCriteria).toBe(false);

    const valid24hr = calculateCpcbAqi(
      { pm25: 45, pm10: 80, pb: 1.5 },
      { isGroundStation: true, hasSufficientAveraging: true, averagingPeriods: { pb: '24-hour' } }
    );
    expect(valid24hr.subIndices.pb).toBe(150);
    expect(valid24hr.meetsOfficialCriteria).toBe(true);
    expect(valid24hr.officialAqi).toBe(150);
    expect(valid24hr.prominentPollutant?.key).toBe('pb');
  });

  it('keeps missing Pb unmonitored (null) in calculateCpcbAqi and buildUnavailableAirQualityData', () => {
    expect(calculateCpcbAqi({ pm25: 75, pm10: 90, no2: 25 }).subIndices.pb).toBeNull();
    const unavailable = buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: 'Test Area',
      reason: 'Provider offline.',
    });
    expect(unavailable.calculatedAqi.subIndices).toHaveProperty('pb', null);
    expect(unavailable.pollutants).toHaveProperty('pb', null);
  });
});
