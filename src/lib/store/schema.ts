// ============================================================
// src/lib/store/schema.ts
// Strict Zod schemas for household profiles and validated storage boundaries
// ============================================================

import { z } from 'zod';
import { GeocodeLocation } from '../geocoding';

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
  name: string;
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
    peakExposureHours: string[];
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
