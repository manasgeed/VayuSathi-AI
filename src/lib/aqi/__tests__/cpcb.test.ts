import { describe, it, expect } from 'vitest';
import {
  calculateSubIndex,
  calculateCpcbAqi,
  evaluateFreshness,
  extractSafeAqiMetric,
  buildUnavailableAirQualityData,
} from '../cpcb';
import { POLLUTANT_METADATA } from '../constants';

describe('CPCB Sub-Index Calculations & Linear Interpolation', () => {
  it('correctly calculates PM2.5 breakpoints and categories', () => {
    // 0 to 30 -> 0 to 50 (Good)
    expect(calculateSubIndex('pm25', 0)?.subIndex).toBe(0);
    expect(calculateSubIndex('pm25', 15)?.subIndex).toBe(25);
    expect(calculateSubIndex('pm25', 30)?.subIndex).toBe(50);
    expect(calculateSubIndex('pm25', 30)?.category).toBe('Good');

    // 31 to 60 -> 51 to 100 (Satisfactory)
    expect(calculateSubIndex('pm25', 45)?.subIndex).toBe(75);
    expect(calculateSubIndex('pm25', 60)?.category).toBe('Satisfactory');

    // 61 to 90 -> 101 to 200 (Moderate)
    expect(calculateSubIndex('pm25', 75)?.subIndex).toBe(149); // 101 + (99/29)*14 ~= 149
    expect(calculateSubIndex('pm25', 90)?.category).toBe('Moderate');

    // 91 to 120 -> 201 to 300 (Poor)
    expect(calculateSubIndex('pm25', 105)?.category).toBe('Poor');

    // 121 to 250 -> 301 to 400 (Very Poor)
    expect(calculateSubIndex('pm25', 185)?.category).toBe('Very Poor');

    // > 250 -> 401 to 500 (Severe)
    expect(calculateSubIndex('pm25', 320)?.subIndex).toBe(428);
    expect(calculateSubIndex('pm25', 320)?.category).toBe('Severe');

    // Extreme high value capped at 500
    expect(calculateSubIndex('pm25', 650)?.subIndex).toBe(500);
    expect(calculateSubIndex('pm25', 650)?.category).toBe('Severe');
  });

  it('correctly calculates PM10 breakpoints', () => {
    expect(calculateSubIndex('pm10', 25)?.subIndex).toBe(25);
    expect(calculateSubIndex('pm10', 25)?.category).toBe('Good');
    expect(calculateSubIndex('pm10', 80)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('pm10', 180)?.category).toBe('Moderate');
    expect(calculateSubIndex('pm10', 300)?.category).toBe('Poor');
    expect(calculateSubIndex('pm10', 390)?.category).toBe('Very Poor');
    expect(calculateSubIndex('pm10', 500)?.category).toBe('Severe');
  });

  it('correctly calculates gaseous pollutants (NO2, SO2, CO, O3, NH3)', () => {
    // NO2 (0-40: Good, 41-80: Satisfactory, 81-180: Moderate)
    expect(calculateSubIndex('no2', 20)?.category).toBe('Good');
    expect(calculateSubIndex('no2', 60)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('no2', 120)?.category).toBe('Moderate');

    // CO in mg/m³ (0-1.0: Good, 1.1-2.0: Satisfactory, 2.1-10.0: Moderate)
    expect(calculateSubIndex('co', 0.5)?.subIndex).toBe(25);
    expect(calculateSubIndex('co', 0.5)?.category).toBe('Good');
    expect(calculateSubIndex('co', 1.5)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('co', 5.0)?.category).toBe('Moderate');

    // O3 (0-50: Good, 51-100: Satisfactory, 101-168: Moderate)
    expect(calculateSubIndex('o3', 30)?.category).toBe('Good');
    expect(calculateSubIndex('o3', 80)?.category).toBe('Satisfactory');

    // NH3 (0-200: Good, 201-400: Satisfactory)
    expect(calculateSubIndex('nh3', 100)?.subIndex).toBe(25);
    expect(calculateSubIndex('nh3', 100)?.category).toBe('Good');
  });

  it('handles invalid or negative inputs gracefully', () => {
    expect(calculateSubIndex('pm25', -10)).toBeNull();
    expect(calculateSubIndex('pm25', NaN)).toBeNull();
  });
});

describe('CPCB NAQI Multi-Pollutant Calculation Rules', () => {
  it('publishes compliant official NAQI when >= 3 pollutants including PM2.5 or PM10', () => {
    const result = calculateCpcbAqi({
      pm25: 75,   // Moderate (~149)
      pm10: 90,   // Satisfactory (~90)
      no2: 25,    // Good (~31)
      so2: 15,    // Good (~19)
      co: 0.8,    // Good (~40)
    });

    expect(result.meetsOfficialCriteria).toBe(true);
    expect(result.isOfficialRegulatory).toBe(true);
    expect(result.officialAqi).toBe(149);
    expect(result.officialCategory).toBe('Moderate');
    expect(result.indexTypeLabel).toBe('Official CPCB NAQI (Regulatory)');
    expect(result.prominentPollutant?.key).toBe('pm25');
    expect(result.criteriaExplanation).toContain('Officially compliant with CPCB NAQI standard');
  });

  it('correctly labels atmospheric model forecast as non-regulatory indicative estimate', () => {
    const result = calculateCpcbAqi(
      {
        pm25: 75,
        pm10: 90,
        no2: 25,
      },
      { isGroundStation: false, hasSufficientAveraging: false }
    );

    expect(result.isOfficialRegulatory).toBe(false);
    expect(result.officialAqi).toBeNull();
    expect(result.indicativeIndex).toBe(149);
    expect(result.indicativeCategory).toBe('Moderate');
    expect(result.indexTypeLabel).toBe('Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)');
    expect(result.criteriaExplanation).toContain('Copernicus CAMS Global model');
  });

  it('refuses official regulatory NAQI when station data lacks statutory 16-hr averaging', () => {
    const result = calculateCpcbAqi(
      {
        pm25: 75,
        pm10: 90,
        no2: 25,
      },
      { isGroundStation: true, hasSufficientAveraging: false }
    );

    expect(result.isOfficialRegulatory).toBe(false);
    expect(result.officialAqi).toBeNull();
    expect(result.indicativeIndex).toBe(149);
    expect(result.indexTypeLabel).toBe('Official CPCB NAQI Unavailable (Insufficient Criteria)');
    expect(result.criteriaExplanation).toContain('minimum 16 hours of monitored data');
  });

  it('refuses to publish official NAQI when fewer than 3 pollutants are available (audit rule)', () => {
    const result = calculateCpcbAqi({
      pm25: 140, // Very Poor sub-index (~316)
    });

    expect(result.meetsOfficialCriteria).toBe(false);
    // Official AQI must be null
    expect(result.aqi).toBeNull();
    expect(result.category).toBeNull();
    // Provisional sub-index is preserved for user reference
    expect(result.provisionalAqi).toBeGreaterThan(300);
    expect(result.provisionalCategory).toBe('Very Poor');
    expect(result.criteriaExplanation).toContain('Official Indian CPCB NAQI cannot be published');
  });

  it('refuses to publish official NAQI when particulate matter (PM2.5 or PM10) is missing', () => {
    const result = calculateCpcbAqi({
      no2: 60,
      so2: 30,
      co: 1.5,
    });

    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.aqi).toBeNull();
    expect(result.category).toBeNull();
    expect(result.criteriaExplanation).toContain('strictly require particulate matter monitoring (PM2.5 or PM10)');
  });

  it('handles completely empty or invalid pollutant inputs', () => {
    const result = calculateCpcbAqi({});
    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.aqi).toBeNull();
    expect(result.provisionalAqi).toBeNull();
    expect(result.criteriaExplanation).toContain('No valid pollutant measurements available');
  });
});

describe('Freshness Assessment', () => {
  it('marks readings under 2.5 hours as fresh', () => {
    const now = new Date('2026-11-24T12:00:00Z');
    const obs = new Date('2026-11-24T11:15:00Z').toISOString();
    const freshness = evaluateFreshness(obs, now.toISOString());
    expect(freshness.status).toBe('fresh');
  });

  it('marks readings 4 hours old as delayed', () => {
    const now = new Date('2026-11-24T12:00:00Z');
    const obs = new Date('2026-11-24T08:00:00Z').toISOString();
    const freshness = evaluateFreshness(obs, now.toISOString());
    expect(freshness.status).toBe('delayed');
  });

  it('marks readings 10 hours old as stale', () => {
    const now = new Date('2026-11-24T12:00:00Z');
    const obs = new Date('2026-11-24T02:00:00Z').toISOString();
    const freshness = evaluateFreshness(obs, now.toISOString());
    expect(freshness.status).toBe('stale');
  });
});

describe('Unavailable & Safe Metric Extraction', () => {
  it('handles partial 2-pollutant ground station feed without claiming Official CPCB NAQI', () => {
    const result = calculateCpcbAqi(
      { pm25: 90, pm10: 150 },
      { isGroundStation: true, hasSufficientAveraging: true }
    );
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

  it('calculates Pb Good indicative score for valid 24-hour averaged concentration', () => {
    // 0.3 µg/m³ (24-hour average) falls in Good range (0–0.5 → 0–50)
    const result = calculateSubIndex('pb', 0.3, { averagingPeriod: '24-hour' });
    expect(result).not.toBeNull();
    expect(result!.category).toBe('Good');
    expect(result!.subIndex).toBeGreaterThanOrEqual(0);
    expect(result!.subIndex).toBeLessThanOrEqual(50);
    // Linear interpolation: 0 + (50/0.5)*0.3 = 30
    expect(result!.subIndex).toBe(30);
  });

  it('calculates Pb Moderate indicative score for mid-range 24-hour concentration', () => {
    // 1.5 µg/m³ (24-hour average) falls in Moderate (1.01–2.0 → 101–200)
    const result = calculateSubIndex('pb', 1.5, { averagingPeriod: '24-hour' });
    expect(result).not.toBeNull();
    expect(result!.category).toBe('Moderate');
    expect(result!.subIndex).toBeGreaterThanOrEqual(101);
    expect(result!.subIndex).toBeLessThanOrEqual(200);
    expect(result!.subIndex).toBe(150);
  });

  it('caps Pb at 500 Severe for valid 24-hour concentration above highest breakpoint', () => {
    const result = calculateSubIndex('pb', 10.0, { averagingPeriod: '24-hour' });
    expect(result).not.toBeNull();
    expect(result!.subIndex).toBe(500);
    expect(result!.category).toBe('Severe');
  });

  it('rejects instantaneous or non-24-hour Pb measurements in calculateSubIndex', () => {
    expect(calculateSubIndex('pb', 0.3, { averagingPeriod: 'Instantaneous/Hourly' })).toBeNull();
    expect(calculateSubIndex('pb', 1.5, { averagingPeriod: '1-hour' })).toBeNull();
    expect(calculateSubIndex('pb', 2.5, { averagingPeriod: '8-hour' })).toBeNull();
  });

  it('does not treat instantaneous Pb measurements as valid 24-hour AQI inputs in calculateCpcbAqi', () => {
    // Feed without 24-hr averaging (e.g., instantaneous real-time station snapshot)
    const unaveragedResult = calculateCpcbAqi(
      { pm25: 75, pm10: 90, pb: 2.5 },
      { isGroundStation: true, hasSufficientAveraging: false }
    );
    expect(unaveragedResult.subIndices.pb).toBeNull();
    expect(unaveragedResult.officialAqi).toBeNull();
    expect(unaveragedResult.indicativeIndex).toBe(149); // PM2.5, NOT 250 from instantaneous Pb
    expect(unaveragedResult.prominentPollutant?.key).toBe('pm25');

    // Feed where PM2.5 & PM10 are averaged, but Pb is explicitly marked Instantaneous/Hourly
    const mixedAveragingResult = calculateCpcbAqi(
      { pm25: 45, pm10: 80, pb: 2.5 },
      {
        isGroundStation: true,
        hasSufficientAveraging: true,
        averagingPeriods: { pb: 'Instantaneous/Hourly' },
      }
    );
    expect(mixedAveragingResult.subIndices.pb).toBeNull();
    expect(mixedAveragingResult.meetsOfficialCriteria).toBe(false); // Only 2 valid pollutants remain
    expect(mixedAveragingResult.officialAqi).toBeNull();
    expect(mixedAveragingResult.indicativeIndex).toBe(80);

    // Valid 24-hour averaged Pb counts toward official CPCB NAQI alongside PM2.5 & PM10
    const valid24hrResult = calculateCpcbAqi(
      { pm25: 45, pm10: 80, pb: 1.5 },
      {
        isGroundStation: true,
        hasSufficientAveraging: true,
        averagingPeriods: { pb: '24-hour' },
      }
    );
    expect(valid24hrResult.subIndices.pb).toBe(150);
    expect(valid24hrResult.meetsOfficialCriteria).toBe(true);
    expect(valid24hrResult.officialAqi).toBe(150);
    expect(valid24hrResult.prominentPollutant?.key).toBe('pb');
  });

  it('keeps missing Pb unmonitored (null) in calculateCpcbAqi and buildUnavailableAirQualityData', () => {
    const partial = calculateCpcbAqi({ pm25: 75, pm10: 90, no2: 25 });
    expect(partial.subIndices.pb).toBeNull();

    const unavailable = buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: 'Test Area',
      reason: 'Provider offline.',
    });
    expect(unavailable.calculatedAqi.subIndices).toHaveProperty('pb', null);
    expect(unavailable.pollutants).toHaveProperty('pb', null);
  });
});

describe('Data Freshness Status', () => {
  it('labels an observation 7 hours old as stale', () => {
    const staleTime = new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString();
    const retrievalTime = new Date().toISOString();
    const result = evaluateFreshness(staleTime, retrievalTime);
    expect(result.status).toBe('stale');
  });

  it('labels an observation 1 hour old as fresh', () => {
    const freshTime = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const retrievalTime = new Date().toISOString();
    const result = evaluateFreshness(freshTime, retrievalTime);
    expect(result.status).toBe('fresh');
  });

  it('labels an observation 3 hours old as delayed', () => {
    const delayedTime = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    const retrievalTime = new Date().toISOString();
    const result = evaluateFreshness(delayedTime, retrievalTime);
    expect(result.status).toBe('delayed');
  });
});
