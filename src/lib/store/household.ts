import { z } from 'zod';
import { GeocodeLocation, INDIAN_CITY_PRESETS } from '../geocoding';

export type CommuteMode =
  | 'metro'
  | 'bus'
  | 'twoWheeler'
  | 'car'
  | 'carpool'
  | 'walkCycle'
  | 'wfh';

export type HousingType = 'apartmentHigh' | 'apartmentLow' | 'independentHouse' | 'denseLocality';

export interface HouseholdProfile {
  id: string;
  name: string; // e.g. "Sharma Family" or "Priya K."
  memberCount: number;
  hasChildren: boolean;
  childrenDetails?: {
    count: number;
    hasSchoolCommute: boolean;
    playsOutdoorSports: boolean;
  };
  hasElderly: boolean;
  elderlyDetails?: {
    count: number;
    takesMorningWalk: boolean;
  };
  hasRespiratorySensitivity: boolean;
  sensitivityDetails?: {
    conditions: ('asthma' | 'copd' | 'dustAllergy' | 'bronchitis' | 'cardiac')[];
    prefersCautiousGuidance: boolean;
  };
  commuteMode: CommuteMode;
  commuteDistanceKm: number;
  outdoorRoutine: {
    morningExercise: boolean;
    eveningWalk: boolean;
    peakExposureHours: string[]; // e.g. ["07:00-09:00", "18:00-20:00"]
  };
  homeCharacteristics: {
    housingType: HousingType;
    nearTrafficCorridor: boolean;
    hasAirPurifier: boolean;
    purifierCadrCmh?: number;
    acWithHepaFilter: boolean;
  };
  location: GeocodeLocation;
  isCustomProfile: boolean;
  updatedAt: string;
}

export const householdSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(50),
    memberCount: z.number().int().min(1).max(20),
    hasChildren: z.boolean(),
    childrenDetails: z
      .object({
        count: z.number().int().min(0).max(10),
        hasSchoolCommute: z.boolean(),
        playsOutdoorSports: z.boolean(),
      })
      .strict()
      .optional(),
    hasElderly: z.boolean(),
    elderlyDetails: z
      .object({
        count: z.number().int().min(0).max(10),
        takesMorningWalk: z.boolean(),
      })
      .strict()
      .optional(),
    hasRespiratorySensitivity: z.boolean(),
    sensitivityDetails: z
      .object({
        conditions: z.array(z.enum(['asthma', 'copd', 'dustAllergy', 'bronchitis', 'cardiac'])).max(5),
        prefersCautiousGuidance: z.boolean(),
      })
      .strict()
      .optional(),
    commuteMode: z.enum(['metro', 'bus', 'twoWheeler', 'car', 'carpool', 'walkCycle', 'wfh']),
    commuteDistanceKm: z.number().finite().min(0).max(100),
    outdoorRoutine: z
      .object({
        morningExercise: z.boolean(),
        eveningWalk: z.boolean(),
        peakExposureHours: z.array(z.string().trim().min(1).max(60)).max(8),
      })
      .strict(),
    homeCharacteristics: z
      .object({
        housingType: z.enum(['apartmentHigh', 'apartmentLow', 'independentHouse', 'denseLocality']),
        nearTrafficCorridor: z.boolean(),
        hasAirPurifier: z.boolean(),
        purifierCadrCmh: z.number().finite().min(0).max(5000).optional(),
        acWithHepaFilter: z.boolean(),
      })
      .strict(),
    location: z
      .object({
        id: z.string().trim().min(1).max(100),
        name: z.string().trim().min(1).max(120),
        displayName: z.string().trim().min(1).max(180),
        state: z.string().trim().max(100).optional(),
        country: z.string().trim().min(1).max(80),
        latitude: z.number().finite().min(-90).max(90),
        longitude: z.number().finite().min(-180).max(180),
        pincode: z.string().trim().max(12).optional(),
        isPreset: z.boolean().optional(),
        coordinatesAvailable: z.boolean().optional(),
      })
      .strict(),
    isCustomProfile: z.boolean(),
    updatedAt: z.string().trim().min(1).max(64),
  })
  .strict();

// Judge-Friendly Pre-set Personas for instant demonstration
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
    location: INDIAN_CITY_PRESETS[0], // Anand Vihar, Delhi
    isCustomProfile: false,
    updatedAt: new Date().toISOString(),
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
    location: INDIAN_CITY_PRESETS[4], // Hazratganj, Lucknow
    isCustomProfile: false,
    updatedAt: new Date().toISOString(),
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
    location: INDIAN_CITY_PRESETS[2], // Bandra, Mumbai
    isCustomProfile: false,
    updatedAt: new Date().toISOString(),
  },
};

export const DEFAULT_HOUSEHOLD: HouseholdProfile = JUDGE_PERSONAS.scenarioA;

const STORAGE_KEY = 'vayusathi_household_profile_v1';

export function loadStoredHousehold(): HouseholdProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_HOUSEHOLD;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HOUSEHOLD;
    const parsed = JSON.parse(raw);
    const valid = householdSchema.safeParse(parsed);
    if (valid.success) {
      return valid.data;
    }
  } catch {
    // Fall back to default
  }
  return DEFAULT_HOUSEHOLD;
}

export function saveStoredHousehold(profile: HouseholdProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save household profile to localStorage', err);
  }
}

export function clearStoredHousehold(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear household profile from localStorage', err);
  }
}
