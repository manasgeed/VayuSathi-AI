// ============================================================
// src/lib/i18n/types.ts
// Strictly typed internationalization dictionary contract
// ============================================================

export type Language = 'en' | 'hi';

export interface Translations {
  appName: string;
  tagline: string;
  selectLocation: string;
  searchCityOrPin: string;
  detectLocation: string;
  householdProfile: string;
  editProfile: string;
  switchPersona: string;
  personas: {
    scenarioA: string;
    scenarioB: string;
    scenarioC: string;
  };
  tabs: {
    overview: string;
    actionPlan: string;
    indoorAir: string;
    commute: string;
    community: string;
    assistant: string;
  };
  aqi: {
    cpcbAqi: string;
    prominentPollutant: string;
    freshnessFresh: string;
    freshnessDelayed: string;
    freshnessStale: string;
    observedAt: string;
    retrievedAt: string;
    provider: string;
    viewMethodology: string;
    subIndices: string;
    concentration: string;
  };
  actionPlan: {
    title: string;
    subtitle: string;
    morning: string;
    afternoon: string;
    evening: string;
    whySuggested: string;
    affectedMembers: string;
    limitation: string;
  };
  indoor: {
    title: string;
    subtitle: string;
    roomCalculator: string;
    roomLength: string;
    roomWidth: string;
    ceilingHeight: string;
    targetAch: string;
    calculate: string;
    requiredCadr: string;
    estimatedCleaningTime: string;
    windowGuidance: string;
    practicalHacks: string;
  };
  commute: {
    title: string;
    subtitle: string;
    distance: string;
    currentMode: string;
    alternativeMode: string;
    co2Saved: string;
    pollutionExposure: string;
    assumptionsNote: string;
  };
  chat: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    suggestedQueries: string[];
    aiGroundedNote: string;
    offlineModeNote: string;
  };
}
