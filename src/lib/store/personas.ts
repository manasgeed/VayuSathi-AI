// ============================================================
// src/lib/store/personas.ts
// Curated Challenge 06 evaluation personas across Delhi, Lucknow, and Mumbai
// ============================================================

import { INDIAN_CITY_PRESETS } from '../geocoding';
import { HouseholdProfile } from './schema';

const STATIC_PERSONA_TIMESTAMP = '2026-11-28T00:00:00.000Z';

/**
 * Curated household personas across Indian metro environments.
 */
export const JUDGE_PERSONAS: Record<string, HouseholdProfile> = {
  scenarioA: {
    id: 'persona-family-children',
    name: 'Sharma Family (School Children)',
    memberCount: 4,
    hasChildren: true,
    childrenDetails: {
      count: 2,
      hasSchoolCommute: true,
      playsOutdoorSports: true,
    },
    hasElderly: false,
    hasRespiratorySensitivity: false,
    commuteMode: 'bus',
    commuteDistanceKm: 8,
    outdoorRoutine: {
      morningExercise: true,
      eveningWalk: true,
      peakExposureHours: ['07:30-08:30 (School Bus)', '17:00-18:30 (Playground)'],
    },
    homeCharacteristics: {
      housingType: 'apartmentLow',
      nearTrafficCorridor: true,
      hasAirPurifier: false,
      acWithHepaFilter: false,
    },
    location: INDIAN_CITY_PRESETS[0],
    isCustomProfile: false,
    updatedAt: STATIC_PERSONA_TIMESTAMP,
  },
  scenarioB: {
    id: 'persona-elderly-cautious',
    name: 'Verma Residence (Elderly & Respiratory)',
    memberCount: 3,
    hasChildren: false,
    hasElderly: true,
    elderlyDetails: {
      count: 1,
      takesMorningWalk: true,
    },
    hasRespiratorySensitivity: true,
    sensitivityDetails: {
      conditions: ['asthma', 'dustAllergy'],
      prefersCautiousGuidance: true,
    },
    commuteMode: 'metro',
    commuteDistanceKm: 6,
    outdoorRoutine: {
      morningExercise: true,
      eveningWalk: false,
      peakExposureHours: ['06:30-07:30 (Morning Park Walk)'],
    },
    homeCharacteristics: {
      housingType: 'independentHouse',
      nearTrafficCorridor: false,
      hasAirPurifier: true,
      purifierCadrCmh: 280,
      acWithHepaFilter: true,
    },
    location: INDIAN_CITY_PRESETS[4],
    isCustomProfile: false,
    updatedAt: STATIC_PERSONA_TIMESTAMP,
  },
  scenarioC: {
    id: 'persona-young-professional',
    name: 'Karan Mehra (Working Professional)',
    memberCount: 1,
    hasChildren: false,
    hasElderly: false,
    hasRespiratorySensitivity: false,
    commuteMode: 'twoWheeler',
    commuteDistanceKm: 16,
    outdoorRoutine: {
      morningExercise: false,
      eveningWalk: true,
      peakExposureHours: ['09:00-10:00 (Bike Commute)', '19:00-20:00 (Bike Return)'],
    },
    homeCharacteristics: {
      housingType: 'apartmentHigh',
      nearTrafficCorridor: true,
      hasAirPurifier: false,
      acWithHepaFilter: false,
    },
    location: INDIAN_CITY_PRESETS[2],
    isCustomProfile: false,
    updatedAt: STATIC_PERSONA_TIMESTAMP,
  },
};

export const DEFAULT_HOUSEHOLD: HouseholdProfile = JUDGE_PERSONAS.scenarioA;
