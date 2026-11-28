import {
  AirQualityData,
  CpcbCalculationResult,
  CpcbCategory,
  EnvironmentalAvailabilityState,
  PollutantKey,
  PollutantReading,
} from './types';
import {
  POLLUTANT_BREAKPOINTS,
  POLLUTANT_METADATA,
} from './constants';

/**
 * Calculates the CPCB Indicative Breakpoint Score for an individual pollutant concentration.
 * Formula: I = I_low + ((I_high - I_low) / (B_high - B_low)) * (C - B_low)
 *
 * Rounding: CPCB NAQI methodology rounds sub-indices to the nearest integer.
 *
 * Lead (Pb) Rule: The Indian National AQI specifies Pb on a 24-hour averaging period.
 * A Pb sub-index must ONLY be calculated from a valid 24-hour averaged concentration,
 * never from an instantaneous or sub-24-hour reading.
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

  // Only calculate a Pb AQI sub-index from a valid 24-hour averaged concentration.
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

  // Find matching range
  for (const bp of breakpoints) {
    if (concentration >= bp.bLow && concentration <= bp.bHigh) {
      const subIndex =
        bp.iLow +
        ((bp.iHigh - bp.iLow) / (bp.bHigh - bp.bLow)) * (concentration - bp.bLow);
      return {
        subIndex: Math.round(subIndex),
        category: bp.category,
      };
    }
  }

  // If concentration exceeds highest breakpoint, cap at 500 (Severe)
  const lastBp = breakpoints[breakpoints.length - 1];
  if (concentration > lastBp.bHigh) {
    return {
      subIndex: 500,
      category: 'Severe',
    };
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
 * Calculates overall Indian CPCB National Air Quality Index (NAQI).
 * 
 * Strict CPCB 2014 Methodology Rules:
 * 1. Overall AQI requires at least 3 monitored pollutants.
 * 2. At least one of the three must be a particulate matter indicator (PM2.5 or PM10).
 * 3. Overall AQI = max(all sub-indices).
 * 4. The pollutant yielding the maximum sub-index is designated the Prominent Pollutant.
 * 5. CRITICAL AUDIT RULE: If minimum criteria are not met, DO NOT publish an official CPCB AQI.
 *    In such cases, `officialAqi` and `officialCategory` MUST be null.
 * 6. Averaging Period Requirement: Official statutory CPCB NAQI requires in-situ physical ground station
 *    monitoring with minimum 16 hours of continuous data over 24 hours (8 hours for CO/O3; 24-hour average for Pb, distinct from the 0.50 µg/m³ annual NAAQS standard).
 * 7. Model Separation: Gridded numerical composition forecasts (e.g. Copernicus CAMS Global ~45 km)
 *    MUST NOT be presented as official CPCB NAQI. They are reported as Indicative Breakpoint Estimates.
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
  // Pure algorithm calls default to ground station with averaging for statutory testing,
  // while external model providers (like Open-Meteo CAMS) explicitly pass isGroundStation: false.
  const isGround = options?.isGroundStation ?? true;
  const hasAveraging = options?.hasSufficientAveraging ?? (isGround ? true : false);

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

  const keys = Object.keys(pollutants) as PollutantKey[];

  for (const key of keys) {
    const val = pollutants[key];
    if (val !== undefined && val !== null && !isNaN(val) && val >= 0) {
      // Never compute a Pb AQI sub-index from instantaneous/hourly/model-step readings;
      // Pb strictly requires a valid 24-hour averaged ground concentration.
      const averagingPeriod =
        key === 'pb'
          ? options?.averagingPeriods?.pb ?? (isGround && hasAveraging ? '24-hour' : 'Instantaneous/Hourly')
          : options?.averagingPeriods?.[key];
      const res = calculateSubIndex(key, val, { averagingPeriod });
      if (res !== null) {
        subIndices[key] = res.subIndex;
        validPollutantCount++;

        if (key === 'pm25' || key === 'pm10') {
          hasParticulate = true;
        }

        if (res.subIndex > maxSubIndex) {
          maxSubIndex = res.subIndex;
          prominentKey = key;
        }
      }
    }
  }

  const meetsOfficialCriteria = isGround && hasAveraging && validPollutantCount >= 3 && hasParticulate;

  let criteriaExplanation = '';
  let indexTypeLabel: CpcbCalculationResult['indexTypeLabel'];
  let officialAqi: number | null = null;
  let officialCategory: CpcbCategory | null = null;
  let indicativeIndex: number | null = null;
  let indicativeCategory: CpcbCategory | null = null;

  if (validPollutantCount === 0) {
    criteriaExplanation = 'No valid pollutant measurements available. Official CPCB NAQI cannot be calculated.';
    indexTypeLabel = isGround
      ? 'Official CPCB NAQI Unavailable (Insufficient Criteria)'
      : 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)';
  } else if (isGround) {
    if (!hasParticulate) {
      criteriaExplanation =
        'Official Indian CPCB NAQI cannot be published: CPCB guidelines strictly require particulate matter monitoring (PM2.5 or PM10). Showing individual pollutant sub-indices only.';
      indexTypeLabel = 'Official CPCB NAQI Unavailable (Insufficient Criteria)';
      indicativeIndex = maxSubIndex >= 0 ? maxSubIndex : null;
      indicativeCategory = indicativeIndex !== null ? getCategoryFromAqi(indicativeIndex) : null;
    } else if (!hasAveraging) {
      criteriaExplanation =
        options?.criteriaReasonOverride ||
        'Official Indian CPCB NAQI requires minimum 16 hours of monitored data for 24-hr averaging periods. Real-time telemetry does not meet statutory 16-hr averaging criteria.';
      indexTypeLabel =
        options?.nonRegulatoryLabel ||
        'Official CPCB NAQI Unavailable (Insufficient Criteria)';
      indicativeIndex = maxSubIndex >= 0 ? maxSubIndex : null;
      indicativeCategory = indicativeIndex !== null ? getCategoryFromAqi(indicativeIndex) : null;
    } else if (validPollutantCount < 3) {
      criteriaExplanation =
        options?.criteriaReasonOverride ||
        `Official Indian CPCB NAQI cannot be published: CPCB guidelines strictly require at least 3 monitored pollutants with minimum 1 particulate indicator (PM2.5/PM10). Only ${validPollutantCount} pollutant(s) available. Showing individual pollutant sub-indices only.`;
      indexTypeLabel =
        options?.nonRegulatoryLabel ||
        'Official CPCB NAQI Unavailable (Insufficient Criteria)';
      indicativeIndex = maxSubIndex >= 0 ? maxSubIndex : null;
      indicativeCategory = indicativeIndex !== null ? getCategoryFromAqi(indicativeIndex) : null;
    } else {
      criteriaExplanation = `Officially compliant with CPCB NAQI standard (${validPollutantCount} monitored pollutants including particulate matter from verified ground station with regulatory averaging).`;
      indexTypeLabel = 'Official CPCB NAQI (Regulatory)';
      officialAqi = maxSubIndex;
      officialCategory = getCategoryFromAqi(maxSubIndex);
    }
  } else {
    // Atmospheric composition model forecast (e.g. Open-Meteo CAMS Global)
    criteriaExplanation =
      'Numerical atmospheric composition forecast from Copernicus CAMS Global model (~45 km grid). CPCB breakpoint sub-indices are provided for indicative household guidance only and do NOT constitute an official regulatory CPCB NAQI (which requires in-situ continuous 24-hr/8-hr monitoring with >=16 hours of sensor data).';
    indexTypeLabel = 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)';
    indicativeIndex = maxSubIndex >= 0 ? maxSubIndex : null;
    indicativeCategory = indicativeIndex !== null ? getCategoryFromAqi(indicativeIndex) : null;
  }

  const provisionalAqi = maxSubIndex >= 0 ? maxSubIndex : null;
  const provisionalCategory = provisionalAqi !== null ? getCategoryFromAqi(provisionalAqi) : null;

  return {
    officialAqi,
    officialCategory,
    indicativeIndex,
    indicativeCategory,
    // Backward compatibility aliases
    aqi: officialAqi !== null ? officialAqi : null,
    category: officialCategory !== null ? officialCategory : null,
    provisionalAqi,
    provisionalCategory,
    isOfficialRegulatory: meetsOfficialCriteria,
    indexTypeLabel,
    prominentPollutant: prominentKey
      ? {
          key: prominentKey,
          name: POLLUTANT_METADATA[prominentKey].name,
          subIndex: maxSubIndex,
        }
      : null,
    subIndices,
    meetsOfficialCriteria,
    criteriaExplanation,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Evaluates data freshness by comparing observation time to current time.
 */
export function evaluateFreshness(
  observationIso: string,
  nowIso: string = new Date().toISOString()
): {
  status: 'fresh' | 'delayed' | 'stale';
  ageHours: number;
  note: string;
} {
  const obsTime = new Date(observationIso).getTime();
  const now = new Date(nowIso).getTime();

  if (isNaN(obsTime)) {
    return {
      status: 'stale',
      ageHours: 999,
      note: 'Observation timestamp invalid or unparseable.',
    };
  }

  const diffMs = Math.max(0, now - obsTime);
  const ageHours = diffMs / (1000 * 60 * 60);

  if (ageHours <= 2.5) {
    return {
      status: 'fresh',
      ageHours: Math.round(ageHours * 10) / 10,
      note: `Live reading observed ${Math.round(ageHours * 60)} minutes ago.`,
    };
  } else if (ageHours <= 6) {
    return {
      status: 'delayed',
      ageHours: Math.round(ageHours * 10) / 10,
      note: `Observation is ${Math.round(ageHours)} hours delayed from sensor network.`,
    };
  } else {
    return {
      status: 'stale',
      ageHours: Math.round(ageHours * 10) / 10,
      note: `Reading is ${Math.round(ageHours)} hours old (historical/stale). Exercise caution.`,
    };
  }
}

/**
 * Safely extracts available environmental AQI/PM2.5 metrics without fabricating fake defaults (0, 50, 100, Good, Moderate).
 */
export function extractSafeAqiMetric(aqData: AirQualityData): {
  aqi: number | null;
  category: CpcbCategory | null;
  pm25: number | null;
  isOfficial: boolean;
  isAvailable: boolean;
  indexLabel: string;
} {
  const unavailableState =
    aqData.dataType === 'unavailable' ||
    aqData.freshnessStatus === 'insufficient-measurements' ||
    aqData.freshnessStatus === 'location-unavailable' ||
    aqData.freshnessStatus === 'provider-unavailable';

  const cpcb = aqData.calculatedAqi;
  const officialAqi = cpcb.officialAqi;
  const indicativeAqi = cpcb.indicativeIndex ?? cpcb.provisionalAqi;
  const aqi = officialAqi ?? indicativeAqi ?? null;
  const category =
    (officialAqi !== null ? cpcb.officialCategory : cpcb.indicativeCategory ?? cpcb.provisionalCategory) ??
    null;

  const pm25 =
    aqData.pollutants.pm25 && Number.isFinite(aqData.pollutants.pm25.concentration)
      ? aqData.pollutants.pm25.concentration
      : null;

  const isAvailable = !unavailableState && aqi !== null && category !== null;

  return {
    aqi: unavailableState ? null : aqi,
    category: unavailableState ? null : category,
    pm25,
    isOfficial: !unavailableState && officialAqi !== null && cpcb.isOfficialRegulatory,
    isAvailable,
    indexLabel: cpcb.indexTypeLabel,
  };
}

/**
 * Constructs an explicit, non-fabricated unavailable state payload when location coordinates,
 * minimum pollutant inputs, or external air-quality providers are unavailable.
 */
export function buildUnavailableAirQualityData(params: {
  state: Extract<
    EnvironmentalAvailabilityState,
    'insufficient-measurements' | 'location-unavailable' | 'provider-unavailable'
  >;
  locationName: string;
  latitude?: number | null;
  longitude?: number | null;
  reason: string;
  provider?: string;
}): AirQualityData {
  const nowIso = new Date().toISOString();
  const hasCoords =
    typeof params.latitude === 'number' &&
    Number.isFinite(params.latitude) &&
    typeof params.longitude === 'number' &&
    Number.isFinite(params.longitude);

  const labelByState: Record<typeof params.state, string> = {
    'location-unavailable': 'Coordinates Unavailable for Postal Locality',
    'provider-unavailable': 'External Telemetry Providers Unavailable',
    'insufficient-measurements': 'Insufficient Pollutant Measurements',
  };

  return {
    id: `unavailable-${params.state}-${Date.now()}`,
    provider: params.provider || labelByState[params.state],
    attributionText: 'Live telemetry unavailable — verify local CPCB Sameer app or retry shortly',
    dataType: 'unavailable',
    stationName: labelByState[params.state],
    locationName: params.locationName,
    coordinates: {
      latitude: hasCoords ? (params.latitude as number) : 0,
      longitude: hasCoords ? (params.longitude as number) : 0,
    },
    spatialResolution: 'Unavailable',
    spatialLimitation: params.reason,
    observationTime: nowIso,
    retrievalTime: nowIso,
    freshnessStatus: params.state,
    freshnessNote: params.reason,
    calculatedAqi: {
      officialAqi: null,
      officialCategory: null,
      indicativeIndex: null,
      indicativeCategory: null,
      aqi: null,
      category: null,
      provisionalAqi: null,
      provisionalCategory: null,
      isOfficialRegulatory: false,
      indexTypeLabel: 'Official CPCB NAQI Unavailable (Insufficient Criteria)',
      prominentPollutant: null,
      subIndices: {
        pm25: null,
        pm10: null,
        no2: null,
        so2: null,
        co: null,
        o3: null,
        nh3: null,
        pb: null,
      },
      meetsOfficialCriteria: false,
      criteriaExplanation: params.reason,
      calculatedAt: nowIso,
    },
    pollutants: {
      pm25: null,
      pm10: null,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    },
  };
}
