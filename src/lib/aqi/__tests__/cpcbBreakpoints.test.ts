// ============================================================
// src/lib/aqi/__tests__/cpcbBreakpoints.test.ts
// CPCB sub-index interpolation & statutory NAQI criteria rule tests
// ============================================================

import { describe, it, expect } from 'vitest';
import { calculateSubIndex, calculateCpcbAqi } from '../cpcb';

describe('CPCB Sub-Index Calculations & Linear Interpolation', () => {
  it('correctly calculates PM2.5 breakpoints and categories', () => {
    expect(calculateSubIndex('pm25', 0)?.subIndex).toBe(0);
    expect(calculateSubIndex('pm25', 15)?.subIndex).toBe(25);
    expect(calculateSubIndex('pm25', 30)?.subIndex).toBe(50);
    expect(calculateSubIndex('pm25', 30)?.category).toBe('Good');
    expect(calculateSubIndex('pm25', 45)?.subIndex).toBe(75);
    expect(calculateSubIndex('pm25', 60)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('pm25', 75)?.subIndex).toBe(149);
    expect(calculateSubIndex('pm25', 90)?.category).toBe('Moderate');
    expect(calculateSubIndex('pm25', 105)?.category).toBe('Poor');
    expect(calculateSubIndex('pm25', 185)?.category).toBe('Very Poor');
    expect(calculateSubIndex('pm25', 320)?.subIndex).toBe(428);
    expect(calculateSubIndex('pm25', 320)?.category).toBe('Severe');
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
    expect(calculateSubIndex('no2', 20)?.category).toBe('Good');
    expect(calculateSubIndex('no2', 60)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('no2', 120)?.category).toBe('Moderate');
    expect(calculateSubIndex('co', 0.5)?.subIndex).toBe(25);
    expect(calculateSubIndex('co', 0.5)?.category).toBe('Good');
    expect(calculateSubIndex('co', 1.5)?.category).toBe('Satisfactory');
    expect(calculateSubIndex('co', 5.0)?.category).toBe('Moderate');
    expect(calculateSubIndex('o3', 30)?.category).toBe('Good');
    expect(calculateSubIndex('o3', 80)?.category).toBe('Satisfactory');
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
    const result = calculateCpcbAqi({ pm25: 75, pm10: 90, no2: 25, so2: 15, co: 0.8 });
    expect(result.meetsOfficialCriteria).toBe(true);
    expect(result.isOfficialRegulatory).toBe(true);
    expect(result.officialAqi).toBe(149);
    expect(result.officialCategory).toBe('Moderate');
    expect(result.indexTypeLabel).toBe('Official CPCB NAQI (Regulatory)');
    expect(result.prominentPollutant?.key).toBe('pm25');
    expect(result.criteriaExplanation).toContain('Officially compliant with CPCB NAQI standard');
  });

  it('labels atmospheric model forecast as non-regulatory indicative estimate', () => {
    const result = calculateCpcbAqi(
      { pm25: 75, pm10: 90, no2: 25 },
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
      { pm25: 75, pm10: 90, no2: 25 },
      { isGroundStation: true, hasSufficientAveraging: false }
    );
    expect(result.isOfficialRegulatory).toBe(false);
    expect(result.officialAqi).toBeNull();
    expect(result.indicativeIndex).toBe(149);
    expect(result.indexTypeLabel).toBe('Official CPCB NAQI Unavailable (Insufficient Criteria)');
    expect(result.criteriaExplanation).toContain('minimum 16 hours of monitored data');
  });

  it('refuses official NAQI when fewer than 3 pollutants are available', () => {
    const result = calculateCpcbAqi({ pm25: 140 });
    expect(result.meetsOfficialCriteria).toBe(false);
    expect(result.aqi).toBeNull();
    expect(result.category).toBeNull();
    expect(result.provisionalAqi).toBeGreaterThan(300);
    expect(result.provisionalCategory).toBe('Very Poor');
    expect(result.criteriaExplanation).toContain('Official Indian CPCB NAQI cannot be published');
  });

  it('refuses official NAQI when particulate matter (PM2.5 or PM10) is missing', () => {
    const result = calculateCpcbAqi({ no2: 60, so2: 30, co: 1.5 });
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
