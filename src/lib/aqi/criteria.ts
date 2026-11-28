import { CpcbCalculationResult, CpcbCategory } from './types';

interface CriteriaDecisionInput {
  isGround: boolean;
  hasAveraging: boolean;
  validPollutantCount: number;
  hasParticulate: boolean;
  maxSubIndex: number;
  criteriaReasonOverride?: string;
  nonRegulatoryLabel?: CpcbCalculationResult['indexTypeLabel'];
  getCategory: (aqi: number) => CpcbCategory;
}

/**
 * Resolves Official CPCB NAQI vs Indicative Estimate status under CPCB statutory rules.
 */
export function resolveCpcbCriteriaDecision(input: CriteriaDecisionInput): {
  criteriaExplanation: string;
  indexTypeLabel: CpcbCalculationResult['indexTypeLabel'];
  officialAqi: number | null;
  officialCategory: CpcbCategory | null;
  indicativeIndex: number | null;
  indicativeCategory: CpcbCategory | null;
} {
  const {
    isGround,
    hasAveraging,
    validPollutantCount,
    hasParticulate,
    maxSubIndex,
    criteriaReasonOverride,
    nonRegulatoryLabel,
    getCategory,
  } = input;

  if (validPollutantCount === 0) {
    return {
      criteriaExplanation:
        'No valid pollutant measurements available. Official CPCB NAQI cannot be calculated.',
      indexTypeLabel: isGround
        ? 'Official CPCB NAQI Unavailable (Insufficient Criteria)'
        : 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)',
      officialAqi: null,
      officialCategory: null,
      indicativeIndex: null,
      indicativeCategory: null,
    };
  }

  const indicativeIndex = maxSubIndex >= 0 ? maxSubIndex : null;
  const indicativeCategory = indicativeIndex !== null ? getCategory(indicativeIndex) : null;

  if (!isGround) {
    return {
      criteriaExplanation:
        'Numerical atmospheric composition forecast from Copernicus CAMS Global model (~45 km grid). CPCB breakpoint sub-indices are provided for indicative household guidance only and do NOT constitute an official regulatory CPCB NAQI (which requires in-situ continuous 24-hr/8-hr monitoring with >=16 hours of sensor data).',
      indexTypeLabel: 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)',
      officialAqi: null,
      officialCategory: null,
      indicativeIndex,
      indicativeCategory,
    };
  }

  if (!hasParticulate) {
    return {
      criteriaExplanation:
        'Official Indian CPCB NAQI cannot be published: CPCB guidelines strictly require particulate matter monitoring (PM2.5 or PM10). Showing individual pollutant sub-indices only.',
      indexTypeLabel: 'Official CPCB NAQI Unavailable (Insufficient Criteria)',
      officialAqi: null,
      officialCategory: null,
      indicativeIndex,
      indicativeCategory,
    };
  }

  if (!hasAveraging) {
    return {
      criteriaExplanation:
        criteriaReasonOverride ||
        'Official Indian CPCB NAQI requires minimum 16 hours of monitored data for 24-hr averaging periods. Real-time telemetry does not meet statutory 16-hr averaging criteria.',
      indexTypeLabel: nonRegulatoryLabel || 'Official CPCB NAQI Unavailable (Insufficient Criteria)',
      officialAqi: null,
      officialCategory: null,
      indicativeIndex,
      indicativeCategory,
    };
  }

  if (validPollutantCount < 3) {
    return {
      criteriaExplanation:
        criteriaReasonOverride ||
        `Official Indian CPCB NAQI cannot be published: CPCB guidelines strictly require at least 3 monitored pollutants with minimum 1 particulate indicator (PM2.5/PM10). Only ${validPollutantCount} pollutant(s) available. Showing individual pollutant sub-indices only.`,
      indexTypeLabel: nonRegulatoryLabel || 'Official CPCB NAQI Unavailable (Insufficient Criteria)',
      officialAqi: null,
      officialCategory: null,
      indicativeIndex,
      indicativeCategory,
    };
  }

  return {
    criteriaExplanation: `Officially compliant with CPCB NAQI standard (${validPollutantCount} monitored pollutants including particulate matter from verified ground station with regulatory averaging).`,
    indexTypeLabel: 'Official CPCB NAQI (Regulatory)',
    officialAqi: maxSubIndex,
    officialCategory: getCategory(maxSubIndex),
    indicativeIndex: null,
    indicativeCategory: null,
  };
}
