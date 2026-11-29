// ============================================================
// src/lib/calculators/community.ts
// Browser-local RWA impact simulation math & bilingual society bulletin builder
// ============================================================

import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { Language } from '../i18n';
import { CommunityActionCategory, CommunityPledge, DEFAULT_COMMUNITY_PLEDGES } from './communityPledges';

export type { CommunityActionCategory, CommunityPledge };
export { DEFAULT_COMMUNITY_PLEDGES };

export interface CommunityImpactSummary {
  activeInitiativesCount: number;
  participatingHomes: number;
  weeklyCo2SavedKg: number;
  monthlyCo2SavedKg: number;
  weeklyPm25AvertedGrams: number;
  annualEquivalentTrees: number;
  assumptions: string[];
}

const CO2_PER_TREE_KG_PER_YEAR = 21;

/**
 * Computes illustrative weekly/monthly CO2 and PM2.5 reductions for selected neighborhood pledges.
 */
export function calculateCommunityImpact(
  pledges: CommunityPledge[],
  participatingHomes: number = 10
): CommunityImpactSummary {
  const safeHomes = Math.max(1, Math.min(500, Math.round(participatingHomes) || 1));
  const joined = pledges.filter((p) => p.userJoined);
  const weeklyCo2 = joined.reduce((acc, p) => acc + Math.max(0, p.weeklyCo2KgPerHome) * safeHomes, 0);
  const weeklyPm25 = joined.reduce((acc, p) => acc + Math.max(0, p.weeklyPm25GramsPerHome) * safeHomes, 0);
  const trees = Math.round(((weeklyCo2 * 52) / CO2_PER_TREE_KG_PER_YEAR) * 10) / 10;

  return {
    activeInitiativesCount: joined.length,
    participatingHomes: safeHomes,
    weeklyCo2SavedKg: Math.round(weeklyCo2 * 10) / 10,
    monthlyCo2SavedKg: Math.round(weeklyCo2 * 4.3 * 10) / 10,
    weeklyPm25AvertedGrams: Math.round(weeklyPm25 * 10) / 10,
    annualEquivalentTrees: trees,
    assumptions: [
      `Illustrative browser-local simulation scaled across ${safeHomes} hypothetical participating homes (stored in browser localStorage; no shared neighborhood backend or server database).`,
      'Modeled CO2 and PM2.5 reductions are estimation benchmarks, NOT directly measured field reductions or metered utility totals.',
      'Car commute abatement modeled from ARAI India ~150 g CO2/km baseline.',
      'Open-burning & wet-sweeping PM2.5 factors are conservative illustrative CPCB/NEERI abatement estimates.',
      `Annual mature tree sequestration equivalent uses an illustrative ~${CO2_PER_TREE_KG_PER_YEAR} kg CO2/year benchmark.`,
    ],
  };
}

function buildBulletinStatusLabel(aqData: AirQualityData): string {
  const safeMetric = extractSafeAqiMetric(aqData);
  const cpcb = aqData.calculatedAqi;
  if (!safeMetric.isAvailable || safeMetric.aqi === null || safeMetric.category === null) {
    return `Telemetry Unavailable (${aqData.freshnessStatus})`;
  }
  if (cpcb.isOfficialRegulatory) {
    return `Official CPCB NAQI: ${safeMetric.aqi} (${safeMetric.category})`;
  }
  if (aqData.dataType === 'ground-station-observation') {
    const providerSuffix = aqData.providerReportedAqi
      ? ` | Station US-EPA AQI: ${aqData.providerReportedAqi.value}`
      : '';
    return `Indicative CPCB PM Estimate: ${safeMetric.aqi} (${safeMetric.category})${providerSuffix}`;
  }
  return `Indicative CAMS Forecast Estimate: ${safeMetric.aqi} (${safeMetric.category})`;
}

function getBulletinAdvice(effectiveIndex: number | null, lang: Language): string {
  if (lang === 'hi') {
    if (effectiveIndex === null) {
      return 'वायु गुणवत्ता डेटा उपलब्ध नहीं है। स्वच्छ हवा मानकर न चलें; दृश्य धुंध में बच्चों व बुजुर्गों को भारी बाहरी गतिविधि से बचाएं।';
    }
    if (effectiveIndex >= 201) {
      return 'कृपया सुबह/शाम बच्चों और बुजुर्गों की बाहरी गतिविधियां रोकें, N95 मास्क पहनें और सूखी झाड़ू व कचरा जलाने पर सख्त रोक लगाएं।';
    }
    if (effectiveIndex >= 101) {
      return 'संवेदनशील सदस्य (अस्थमा/बुजुर्ग) सुबह की सैर टालें। खिड़कियां दोपहर 12:30–3:00 बजे के बीच ही खोलें।';
    }
    return 'वायु गुणवत्ता संतोषजनक है। स्वच्छ आवागमन व धूल नियंत्रण बनाए रखें।';
  }
  if (effectiveIndex === null) {
    return 'Precautionary Notice: Live telemetry is unavailable. Do not assume clean outdoor air; verify official CPCB Sameer data and protect sensitive residents during visible haze.';
  }
  if (effectiveIndex >= 201) {
    return 'Action Alert: Suspend outdoor children sports, avoid dawn/dusk senior walks, enforce zero leaf burning, and use well-fitted N95 masks outdoors.';
  }
  if (effectiveIndex >= 101) {
    return 'Advisory: Sensitive members (children, seniors, asthma/cardiac) should limit brisk exertion near traffic. Restrict ventilation to 12:30–3:00 PM.';
  }
  return 'Normal Conditions: Air quality is tolerable; maintain dust-free wet sweeping and carpool schedules.';
}

/**
 * Formats a bilingual WhatsApp-ready neighborhood alert grounded in live station/forecast telemetry.
 */
export function buildSocietyAdvisoryNotice(
  aqData: AirQualityData,
  profile: HouseholdProfile,
  lang: Language,
  pledges: CommunityPledge[]
): string {
  const safeMetric = extractSafeAqiMetric(aqData);
  const indexLabel = buildBulletinStatusLabel(aqData);
  const riskAdvice = getBulletinAdvice(safeMetric.aqi, lang);
  const activeTitles = pledges
    .filter((p) => p.userJoined)
    .map((p) => (lang === 'hi' ? `• ${p.titleHi}` : `• ${p.title}`));

  const obsTime = new Date(aqData.observationTime).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (lang === 'hi') {
    return [
      `📢 सामुदायिक वायु गुणवत्ता सूचना — ${aqData.locationName}`,
      `स्रोत: ${aqData.stationName} (${obsTime} IST)`,
      `सूचकांक: ${indexLabel}`,
      '',
      `सलाह: ${riskAdvice}`,
      activeTitles.length > 0 ? `\nसक्रिय सोसाइटी पहल (स्थानीय सिमुलेशन):\n${activeTitles.join('\n')}` : '',
      `\n— वायुसाथी AI (${profile.name}) द्वारा साझा`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `📢 Neighborhood Air Quality Bulletin — ${aqData.locationName}`,
    `Source: ${aqData.stationName} (Observed ${obsTime} IST | ${aqData.attributionText})`,
    `Status: ${indexLabel}`,
    '',
    riskAdvice,
    activeTitles.length > 0 ? `\nActive Colony Pledges (Local Simulation):\n${activeTitles.join('\n')}` : '',
    `\nShared via VayuSathi AI (${profile.name})`,
  ]
    .filter(Boolean)
    .join('\n');
}
