import { describe, it, expect } from 'vitest';
import { calculateSubIndex, calculateCpcbAqi, evaluateFreshness, getCategoryFromAqi } from '../cpcb';

describe('CPCB Sub-Index Calculations', () => {
  it('correctly calculates PM2.5 breakpoints', () => {
    // 0 to 30 -> 0 to 50 (Good)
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
    expect(calculateSubIndex('pm25', 320)?.subIndex).toBe(428); // 401 + (99/249)*69
    expect(calculateSubIndex('pm25', 320)?.category).toBe('Severe');

    // Extreme high value > 500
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

  it('handles invalid or negative inputs gracefully', () => {
    expect(calculateSubIndex('pm25', -10)).toBeNull();
    expect(calculateSubIndex('pm25', NaN)).toBeNull();
  });
});

describe('CPCB NAQI Multi-Pollutant Calculation Rules', () => {
  it('identifies compliant official NAQI when >= 3 pollutants including PM2.5', () => {
    const result = calculateCpcbAqi({
      pm25: 75,   // Moderate (~149)
      pm10: 90,   // Satisfactory (~90)
      no2: 25,    // Good (~31)
      so2: 15,    // Good (~19)
      co: 0.8,    // Good (~40)
    });

    expect(result.meetsOfficialCriteria).toBe(true);
    expect(result.aqi).toBe(149);
    expect(result.category).toBe('Moderate');
    expect(result.prominentPollutant?.key).toBe('pm25');
  });

  it('flags provisional status when fewer than 3 pollutants are available', () => {
    const result = calculateCpcbAqi({
      pm25: 140, // Very Poor
    });

    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.criteriaExplanation).toContain('Provisional Sub-Index: Only 1 pollutant(s) available');
    expect(result.category).toBe('Very Poor');
  });

  it('flags when no particulate matter (PM2.5 or PM10) is present', () => {
    const result = calculateCpcbAqi({
      no2: 60,
      so2: 30,
      co: 1.5,
    });

    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.criteriaExplanation).toContain('Neither PM2.5 nor PM10 data is available');
  });
});

describe('Freshness Assessment', () => {
  it('marks readings under 2 hours as fresh', () => {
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
