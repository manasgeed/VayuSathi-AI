// ============================================================
// src/lib/planner/types.ts
// Structured daily action plan and time-window interfaces
// ============================================================

import { EnvironmentalAvailabilityState } from '../aqi/types';

export type WindowKey = 'morning' | 'afternoon' | 'evening';

export interface ActionPlanItem {
  id: string;
  window: WindowKey;
  title: string;
  category: 'outdoor' | 'indoor' | 'commute' | 'vulnerableCare' | 'ventilation';
  action: string;
  whySuggested: string;
  environmentalTrigger: string;
  relevantMembers: string;
  limitationNote: string;
  urgency: 'low' | 'moderate' | 'high' | 'critical';
}

export interface DailyHouseholdPlan {
  generatedAt: string;
  householdName: string;
  locationName: string;
  cpcbAqi: number | null;
  cpcbCategory: string;
  isOfficialAqi: boolean;
  availabilityStatus: EnvironmentalAvailabilityState;
  forecastBasis: 'cams-hourly-forecast' | 'general-schedule-guidance' | 'unavailable-fallback';
  forecastBasisNote: string;
  items: {
    morning: ActionPlanItem[];
    afternoon: ActionPlanItem[];
    evening: ActionPlanItem[];
  };
  overallAdvisory: string;
}
