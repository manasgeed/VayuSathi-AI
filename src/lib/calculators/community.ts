import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { Language } from '../i18n';

export type CommunityActionCategory =
  | 'no-waste-burning'
  | 'school-carpool'
  | 'wet-sweeping'
  | 'vulnerable-checkins';

export interface CommunityPledge {
  id: CommunityActionCategory;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  weeklyCo2KgPerHome: number;
  weeklyPm25GramsPerHome: number;
  benchmarkBasis: string;
  userJoined: boolean;
}

export interface CommunityImpactSummary {
  activeInitiativesCount: number;
  participatingHomes: number;
  weeklyCo2SavedKg: number;
  monthlyCo2SavedKg: number;
  weeklyPm25AvertedGrams: number;
  annualEquivalentTrees: number;
  assumptions: string[];
}

export const DEFAULT_COMMUNITY_PLEDGES: CommunityPledge[] = [
  {
    id: 'no-waste-burning',
    title: 'Zero Dry-Leaf & Waste Burning Watch',
    titleHi: 'सूखी पत्तियों व कचरा जलाने पर रोक अभियान',
    description:
      'Prevent open residential garden leaf or solid-waste burning; report/extinguish evening smoldering heaps and compost organic garden waste.',
    descriptionHi:
      'रिहायशी इलाकों में सूखी पत्तियां व कचरा खुले में न जलाएं; खाद (कम्पोस्ट) बनाएं और शाम के धुएं को रोकें।',
    weeklyCo2KgPerHome: 4.5,
    weeklyPm25GramsPerHome: 120,
    benchmarkBasis: 'Conservative municipal open-biomass abatement estimate (~1 event/month avoided per 4 homes).',
    userJoined: true,
  },
  {
    id: 'school-carpool',
    title: 'Society School & Office Carpool Pooling',
    titleHi: 'सोसाइटी स्कूल व ऑफिस कारपूल पहल',
    description:
      'Coordinate 3-neighbor shared school/office runs or shift one weekly 50 km petrol car loop onto Metro/shared transit.',
    descriptionHi:
      'पड़ोसियों के साथ स्कूल/दफ्तर के लिए साझा कारपूल या मेट्रो का उपयोग करें।',
    weeklyCo2KgPerHome: 7.5,
    weeklyPm25GramsPerHome: 6.0,
    benchmarkBasis: 'Derived from ARAI 150 g CO2/km car benchmark saving ~50 km solo car travel/week.',
    userJoined: true,
  },
  {
    id: 'wet-sweeping',
    title: 'Morning Wet-Sweeping & Construction Dust Cover',
    titleHi: 'सुबह गीली सफाई व निर्माण धूल नियंत्रण',
    description:
      'Replace dry brooms along colony lanes with damp mopping/sprinkling and enforce green tarpaulin covers over repair sand/cement.',
    descriptionHi:
      'कॉलोनी की सड़कों पर सूखी झाड़ू की जगह पानी छिड़ककर सफाई व निर्माण सामग्री को ढककर रखें।',
    weeklyCo2KgPerHome: 0,
    weeklyPm25GramsPerHome: 42,
    benchmarkBasis: 'CPCB/GRAP road-dust resuspension suppression factor (reduces coarse/fine dust kickup).',
    userJoined: false,
  },
  {
    id: 'vulnerable-checkins',
    title: 'Elderly & Asthma Neighbor Alert Buddy',
    titleHi: 'वरिष्ठ नागरिक व अस्थमा पड़ोसी सहायता मित्र',
    description:
      'Check in on nearby seniors/asthmatics when local AQI turns Poor/Very Poor; assist with grocery errands so vulnerable neighbors stay indoors.',
    descriptionHi:
      'खराब हवा में बुजुर्गों और सांस के मरीजों के लिए बाहर के जरूरी काम में मदद करें ताकि वे सुरक्षित घर में रहें।',
    weeklyCo2KgPerHome: 0,
    weeklyPm25GramsPerHome: 0,
    benchmarkBasis: 'Zero-emission community resilience check-in reducing vulnerable acute outdoor exposure.',
    userJoined: false,
  },
];

const CO2_PER_TREE_KG_PER_YEAR = 21;

export function calculateCommunityImpact(
  pledges: CommunityPledge[],
  participatingHomes: number = 10
): CommunityImpactSummary {
  const safeHomes = Math.max(1, Math.min(500, Math.round(participatingHomes) || 1));
  const joined = pledges.filter((p) => p.userJoined);

  let weeklyCo2 = 0;
  let weeklyPm25 = 0;
  for (const pledge of joined) {
    weeklyCo2 += Math.max(0, pledge.weeklyCo2KgPerHome) * safeHomes;
    weeklyPm25 += Math.max(0, pledge.weeklyPm25GramsPerHome) * safeHomes;
  }

  const weeklyCo2Rounded = Math.round(weeklyCo2 * 10) / 10;
  const monthlyCo2Rounded = Math.round(weeklyCo2 * 4.3 * 10) / 10;
  const weeklyPm25Rounded = Math.round(weeklyPm25 * 10) / 10;
  const annualCo2 = weeklyCo2 * 52;
  const trees = Math.round((annualCo2 / CO2_PER_TREE_KG_PER_YEAR) * 10) / 10;

  return {
    activeInitiativesCount: joined.length,
    participatingHomes: safeHomes,
    weeklyCo2SavedKg: weeklyCo2Rounded,
    monthlyCo2SavedKg: monthlyCo2Rounded,
    weeklyPm25AvertedGrams: weeklyPm25Rounded,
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

export function buildSocietyAdvisoryNotice(
  aqData: AirQualityData,
  profile: HouseholdProfile,
  lang: Language,
  pledges: CommunityPledge[]
): string {
  const cpcb = aqData.calculatedAqi;
  const safeMetric = extractSafeAqiMetric(aqData);
  const effectiveIndex = safeMetric.aqi;
  const category = safeMetric.category;

  const indexLabel =
    !safeMetric.isAvailable || effectiveIndex === null || category === null
      ? `Telemetry Unavailable (${aqData.freshnessStatus})`
      : cpcb.isOfficialRegulatory
      ? `Official CPCB NAQI: ${effectiveIndex} (${category})`
      : aqData.dataType === 'ground-station-observation'
      ? `Indicative CPCB PM Estimate: ${effectiveIndex} (${category})` +
        (aqData.providerReportedAqi ? ` | Station US-EPA AQI: ${aqData.providerReportedAqi.value}` : '')
      : `Indicative CAMS Forecast Estimate: ${effectiveIndex} (${category})`;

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
    const riskAdvice =
      effectiveIndex === null
        ? 'वायु गुणवत्ता डेटा उपलब्ध नहीं है। स्वच्छ हवा मानकर न चलें; दृश्य धुंध में बच्चों व बुजुर्गों को भारी बाहरी गतिविधि से बचाएं।'
        : effectiveIndex >= 201
        ? 'कृपया सुबह/शाम बच्चों और बुजुर्गों की बाहरी गतिविधियां रोकें, N95 मास्क पहनें और सूखी झाड़ू व कचरा जलाने पर सख्त रोक लगाएं।'
        : effectiveIndex >= 101
        ? 'संवेदनशील सदस्य (अस्थमा/बुजुर्ग) सुबह की सैर टालें। खिड़कियां दोपहर 12:30–3:00 बजे के बीच ही खोलें।'
        : 'वायु गुणवत्ता संतोषजनक है। स्वच्छ आवागमन व धूल नियंत्रण बनाए रखें।';

    return [
      `📢 सामुदायिक वायु गुणवत्ता सूचना — ${aqData.locationName}`,
      `स्रोत: ${aqData.stationName} (${obsTime} IST)`,
      `सूचकांक: ${indexLabel}`,
      ``,
      `सलाह: ${riskAdvice}`,
      activeTitles.length > 0 ? `\nसक्रिय सोसाइटी पहल (स्थानीय सिमुलेशन):\n${activeTitles.join('\n')}` : '',
      `\n— वायुसाथी AI (${profile.name}) द्वारा साझा`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  const riskAdvice =
    effectiveIndex === null
      ? 'Precautionary Notice: Live telemetry is unavailable. Do not assume clean outdoor air; verify official CPCB Sameer data and protect sensitive residents during visible haze.'
      : effectiveIndex >= 201
      ? 'Action Alert: Suspend outdoor children sports, avoid dawn/dusk senior walks, enforce zero leaf burning, and use well-fitted N95 masks outdoors.'
      : effectiveIndex >= 101
      ? 'Advisory: Sensitive members (children, seniors, asthma/cardiac) should limit brisk exertion near traffic. Restrict ventilation to 12:30–3:00 PM.'
      : 'Normal Conditions: Air quality is tolerable; maintain dust-free wet sweeping and carpool schedules.';

  return [
    `📢 Neighborhood Air Quality Bulletin — ${aqData.locationName}`,
    `Source: ${aqData.stationName} (Observed ${obsTime} IST | ${aqData.attributionText})`,
    `Status: ${indexLabel}`,
    ``,
    riskAdvice,
    activeTitles.length > 0 ? `\nActive Colony Pledges (Local Simulation):\n${activeTitles.join('\n')}` : '',
    `\nShared via VayuSathi AI (${profile.name})`,
  ]
    .filter(Boolean)
    .join('\n');
}
