import {
  CpcbCalculationResult,
  CpcbCategory,
  PollutantKey,
  PollutantReading,
} from './types';
import { POLLUTANT_BREAKPOINTS, POLLUTANT_METADATA } from './constants';
import { resolveCpcbCriteriaDecision } from './criteria';

export { extractSafeAqiMetric, buildUnavailableAirQualityData } from './availability';

/**
 * Calculates the CPCB Indicative Breakpoint Score for an individual pollutant concentration.
 * Lead (Pb) strictly requires a valid 24-hour averaged concentration.
 */
export function calculateSubIndex(
  pollutant: PollutantKey,
  concentration: number,
  options?: {
    averagingPeriod?: PollutantReading['averagingPeriod'];
  }
): { subIndex: number; category: CpcbCategory } | null {
  if (concentration < 0 || isNaN(concentration) || concentration === null || concentration === undefined) {
    return null;
  }

  if (
    pollutant === 'pb' &&
    options?.averagingPeriod !== undefined &&
    options.averagingPeriod !== '24-hour'
  ) {
    return null;
  }

  const breakpoints = POLLUTANT_BREAKPOINTS[pollutant];
  if (!breakpoints || breakpoints.length === 0) {
    return null;
  }

  for (const bp of breakpoints) {
    if (concentration >= bp.bLow && concentration <= bp.bHigh) {
      const subIndex =
        bp.iLow + ((bp.iHigh - bp.iLow) / (bp.bHigh - bp.bLow)) * (concentration - bp.bLow);
      return { subIndex: Math.round(subIndex), category: bp.category };
    }
  }

  const lastBp = breakpoints[breakpoints.length - 1];
  if (concentration > lastBp.bHigh) {
    return { subIndex: 500, category: 'Severe' };
  }

  return null;
}

/**
 * Determines CPCB category from an AQI score.
 */
export function getCategoryFromAqi(aqi: number): CpcbCategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

/**
 * Computes Indian CPCB NAQI metrics with strict separation between regulatory NAQI and indicative estimates.
 */
export function calculateCpcbAqi(
  pollutants: Partial<Record<PollutantKey, number>>,
  options?: {
    isGroundStation?: boolean;
    hasSufficientAveraging?: boolean;
    criteriaReasonOverride?: string;
    nonRegulatoryLabel?: CpcbCalculationResult['indexTypeLabel'];
    averagingPeriods?: Partial<Record<PollutantKey, PollutantReading['averagingPeriod']>>;
  }
): CpcbCalculationResult {
  const isGround = options?.isGroundStation ?? true;
  const hasAveraging = options?.hasSufficientAveraging ?? isGround;

  const subIndices: Record<PollutantKey, number | null> = {
    pm25: null,
    pm10: null,
    no2: null,
    so2: null,
    co: null,
    o3: null,
    nh3: null,
    pb: null,
  };

  let maxSubIndex = -1;
  let prominentKey: PollutantKey | null = null;
  let validPollutantCount = 0;
  let hasParticulate = false;

  for (const key of Object.keys(pollutants) as PollutantKey[]) {
    const val = pollutants[key];
    if (val === undefined || val === null || isNaN(val) || val < 0) continue;

    const averagingPeriod =
      key === 'pb'
        ? options?.averagingPeriods?.pb ?? (isGround && hasAveraging ? '24-hour' : 'Instantaneous/Hourly')
        : options?.averagingPeriods?.[key];
    const res = calculateSubIndex(key, val, { averagingPeriod });
    if (res === null) continue;

    subIndices[key] = res.subIndex;
    validPollutantCount++;
    if (key === 'pm25' || key === 'pm10') hasParticulate = true;
    if (res.subIndex > maxSubIndex) {
      maxSubIndex = res.subIndex;
      prominentKey = key;
    }
  }

  const meetsOfficialCriteria = isGround && hasAveraging && validPollutantCount >= 3 && hasParticulate;
  const decision = resolveCpcbCriteriaDecision({
    isGround,
    hasAveraging,
    validPollutantCount,
    hasParticulate,
    maxSubIndex,
    criteriaReasonOverride: options?.criteriaReasonOverride,
    nonRegulatoryLabel: options?.nonRegulatoryLabel,
    getCategory: getCategoryFromAqi,
  });

  const provisionalAqi = maxSubIndex >= 0 ? maxSubIndex : null;
  const provisionalCategory = provisionalAqi !== null ? getCategoryFromAqi(provisionalAqi) : null;

  return {
    officialAqi: decision.officialAqi,
    officialCategory: decision.officialCategory,
    indicativeIndex: decision.indicativeIndex,
    indicativeCategory: decision.indicativeCategory,
    aqi: decision.officialAqi,
    category: decision.officialCategory,
    provisionalAqi,
    provisionalCategory,
    isOfficialRegulatory: meetsOfficialCriteria,
    indexTypeLabel: decision.indexTypeLabel,
    prominentPollutant: prominentKey
      ? { key: prominentKey, name: POLLUTANT_METADATA[prominentKey].name, subIndex: maxSubIndex }
      : null,
    subIndices,
    meetsOfficialCriteria,
    criteriaExplanation: decision.criteriaExplanation,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Evaluates data freshness by comparing observation time to current time.
 */
export function evaluateFreshness(
  observationIso: string,
  nowIso: string = new Date().toISOString()
): { status: 'fresh' | 'delayed' | 'stale'; ageHours: number; note: string } {
  const obsTime = new Date(observationIso).getTime();
  const now = new Date(nowIso).getTime();

  if (isNaN(obsTime)) {
    return { status: 'stale', ageHours: 999, note: 'Observation timestamp invalid or unparseable.' };
  }

  const ageHours = Math.max(0, now - obsTime) / (1000 * 60 * 60);
  if (ageHours <= 2.5) {
    return {
      status: 'fresh',
      ageHours: Math.round(ageHours * 10) / 10,
      note: `Live reading observed ${Math.round(ageHours * 60)} minutes ago.`,
    };
  }
  if (ageHours <= 6) {
    return {
      status: 'delayed',
      ageHours: Math.round(ageHours * 10) / 10,
      note: `Observation is ${Math.round(ageHours)} hours delayed from sensor network.`,
    };
  }
  return {
    status: 'stale',
    ageHours: Math.round(ageHours * 10) / 10,
    note: `Reading is ${Math.round(ageHours)} hours old (historical/stale). Exercise caution.`,
  };
}
