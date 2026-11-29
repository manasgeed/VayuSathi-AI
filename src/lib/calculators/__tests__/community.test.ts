// ============================================================
// src/lib/calculators/__tests__/community.test.ts
// Unit tests for illustrative RWA pledges & bilingual notice builder
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_COMMUNITY_PLEDGES,
  calculateCommunityImpact,
  buildSocietyAdvisoryNotice,
} from '../community';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';

describe('Community Neighborhood Abatement Calculator', () => {
  const sampleAqData: AirQualityData = {
    id: 'test-waqi-delhi',
    provider: 'CPCB & DPCC',
    attributionText: 'CPCB via WAQI Project',
    dataType: 'ground-station-observation',
    stationName: 'Anand Vihar, Delhi',
    locationName: 'Delhi (Anand Vihar, NCT)',
    coordinates: { latitude: 28.65, longitude: 77.31 },
    spatialResolution: 'Point Sensor (< 50m)',
    spatialLimitation: 'Point ground station reading',
    observationTime: '2026-11-27T12:00:00Z',
    retrievalTime: '2026-11-27T12:05:00Z',
    freshnessStatus: 'fresh',
    freshnessNote: 'Live',
    calculatedAqi: {
      officialAqi: null,
      officialCategory: null,
      indicativeIndex: 215,
      indicativeCategory: 'Poor',
      aqi: null,
      category: null,
      provisionalAqi: 215,
      provisionalCategory: 'Poor',
      isOfficialRegulatory: false,
      indexTypeLabel: 'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)',
      prominentPollutant: { key: 'pm10', name: 'PM10', subIndex: 215 },
      subIndices: { pm25: 180, pm10: 215, no2: null, so2: null, co: null, o3: null, nh3: null, pb: null },
      meetsOfficialCriteria: false,
      criteriaExplanation: 'Indicative PM estimate',
      calculatedAt: '2026-11-27T12:05:00Z',
    },
    providerReportedAqi: {
      value: 195,
      scaleName: 'US EPA-scale AQI reported by WAQI',
      note: 'US EPA index',
    },
    pollutants: {
      pm25: null,
      pm10: null,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    },
  };

  it('scales CO2 and PM2.5 reductions accurately across participating homes', () => {
    const single = calculateCommunityImpact(DEFAULT_COMMUNITY_PLEDGES, 1);
    const twenty = calculateCommunityImpact(DEFAULT_COMMUNITY_PLEDGES, 20);

    expect(single.activeInitiativesCount).toBe(2);
    expect(single.weeklyCo2SavedKg).toBe(12); // 4.5 + 7.5
    expect(single.weeklyPm25AvertedGrams).toBe(126); // 120 + 6
    expect(twenty.weeklyCo2SavedKg).toBe(240);
    expect(twenty.monthlyCo2SavedKg).toBeGreaterThan(1000);
    expect(twenty.annualEquivalentTrees).toBeGreaterThan(500);
  });

  it('handles zero active pledges gracefully', () => {
    const noneJoined = DEFAULT_COMMUNITY_PLEDGES.map((p) => ({ ...p, userJoined: false }));
    const res = calculateCommunityImpact(noneJoined, 10);

    expect(res.activeInitiativesCount).toBe(0);
    expect(res.weeklyCo2SavedKg).toBe(0);
    expect(res.weeklyPm25AvertedGrams).toBe(0);
    expect(res.annualEquivalentTrees).toBe(0);
  });

  it('clamps extreme negative/huge household inputs safely', () => {
    const neg = calculateCommunityImpact(DEFAULT_COMMUNITY_PLEDGES, -10);
    expect(neg.participatingHomes).toBe(1);

    const huge = calculateCommunityImpact(DEFAULT_COMMUNITY_PLEDGES, 99999);
    expect(huge.participatingHomes).toBe(500);
  });

  it('generates grounded English and Hindi RWA bulletins using live telemetry', () => {
    const enNotice = buildSocietyAdvisoryNotice(
      sampleAqData,
      JUDGE_PERSONAS.scenarioA,
      'en',
      DEFAULT_COMMUNITY_PLEDGES
    );
    expect(enNotice).toContain('Anand Vihar, Delhi');
    expect(enNotice).toContain('Indicative CPCB PM Estimate: 215 (Poor)');
    expect(enNotice).toContain('US-EPA AQI: 195');
    expect(enNotice).toContain('Zero Dry-Leaf & Waste Burning Watch');

    const hiNotice = buildSocietyAdvisoryNotice(
      sampleAqData,
      JUDGE_PERSONAS.scenarioA,
      'hi',
      DEFAULT_COMMUNITY_PLEDGES
    );
    expect(hiNotice).toContain('सामुदायिक वायु गुणवत्ता सूचना');
    expect(hiNotice).toContain('वायुसाथी AI');
  });
});

