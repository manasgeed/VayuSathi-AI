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
  items: {
    morning: ActionPlanItem[];
    afternoon: ActionPlanItem[];
    evening: ActionPlanItem[];
  };
  overallAdvisory: string;
}
