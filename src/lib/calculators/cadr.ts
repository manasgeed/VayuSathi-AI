export const CADR_INPUT_BOUNDS = {
  lengthFt: { min: 5, max: 50, fallback: 14 },
  widthFt: { min: 5, max: 50, fallback: 12 },
  heightFt: { min: 7, max: 20, fallback: 10 },
  targetAch: { min: 1, max: 12, fallback: 4 },
  purifierCadrCmh: { min: 50, max: 800, fallback: 280 },
} as const;

export interface RoomDimensions {
  lengthFt: number;
  widthFt: number;
  heightFt: number;
  targetAch: number; // Air Changes per Hour (recommended 4-5 for smog/asthma, 3 for normal)
  purifierCadrCmh?: number; // Optional user-entered purifier CADR in m³/h
}

export interface CadrCalculationResult {
  floorAreaSqFt: number;
  floorAreaSqM: number;
  volumeCuFt: number;
  volumeCuM: number;
  targetAch: number;
  requiredCadrCmh: number; // m³/h
  requiredCadrCfm: number; // CFM
  achievedAch?: number;
  isPurifierAdequate?: boolean;
  estCleanDownMinutes: number; // Time to achieve 80% reduction of indoor PM2.5
  suitabilityAssessment: string;
  assumptions: string[];
}

function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, value));
}

export function calculateRoomCadr(input: RoomDimensions): CadrCalculationResult {
  const { lengthFt, widthFt, heightFt, targetAch, purifierCadrCmh } = input;

  // Validate and clamp dimensions cleanly so extreme/NaN inputs never yield absurd CADR results
  const l = clampFinite(lengthFt, 1, CADR_INPUT_BOUNDS.lengthFt.max, CADR_INPUT_BOUNDS.lengthFt.fallback);
  const w = clampFinite(widthFt, 1, CADR_INPUT_BOUNDS.widthFt.max, CADR_INPUT_BOUNDS.widthFt.fallback);
  const h = clampFinite(heightFt, 5, CADR_INPUT_BOUNDS.heightFt.max, CADR_INPUT_BOUNDS.heightFt.fallback);
  const ach = clampFinite(
    targetAch,
    CADR_INPUT_BOUNDS.targetAch.min,
    CADR_INPUT_BOUNDS.targetAch.max,
    CADR_INPUT_BOUNDS.targetAch.fallback
  );

  const floorAreaSqFt = Math.round(l * w);
  const floorAreaSqM = Math.round(floorAreaSqFt * 0.092903 * 10) / 10;
  const volumeCuFt = Math.round(floorAreaSqFt * h);
  const volumeCuM = Math.round(volumeCuFt * 0.0283168 * 10) / 10;

  // Required CADR in m³/h = Volume (m³) * Target ACH
  const requiredCadrCmh = Math.max(1, Math.round(volumeCuM * ach));
  // In CFM = Volume (cu ft) * ACH / 60
  const requiredCadrCfm = Math.max(1, Math.round((volumeCuFt * ach) / 60));

  let achievedAch: number | undefined;
  let isPurifierAdequate: boolean | undefined;
  let effectiveAch = ach;

  if (typeof purifierCadrCmh === 'number' && Number.isFinite(purifierCadrCmh) && purifierCadrCmh > 0) {
    const boundedPurifierCadr = Math.min(CADR_INPUT_BOUNDS.purifierCadrCmh.max, purifierCadrCmh);
    achievedAch = Math.round((boundedPurifierCadr / volumeCuM) * 10) / 10;
    isPurifierAdequate = boundedPurifierCadr >= requiredCadrCmh;
    effectiveAch = achievedAch;
  }

  // Time to achieve 80% reduction: ln(1 / 0.20) = 1.6094. Time = (1.6094 / ACH) * 60 minutes
  const estCleanDownMinutes = Math.max(
    5,
    Math.round((1.6094 / Math.max(0.5, effectiveAch)) * 60)
  );

  let suitabilityAssessment = '';
  if (achievedAch !== undefined) {
    if (achievedAch >= 5) {
      suitabilityAssessment = `Excellent capacity! Provides ${achievedAch} ACH, exceeding high-pollution winter smog and asthma mitigation standards.`;
    } else if (achievedAch >= 3) {
      suitabilityAssessment = `Adequate for moderate conditions (${achievedAch} ACH). For severe winter smog days, run on maximum fan speed continuously.`;
    } else {
      suitabilityAssessment = `Underpowered (${achievedAch} ACH vs ${ach} recommended). The purifier will struggle to bring indoor PM2.5 below safe thresholds without multiple units.`;
    }
  } else {
    suitabilityAssessment = `Select a purifier certified for at least ${requiredCadrCmh} m³/h CADR (or ~${requiredCadrCfm} CFM) to meet ${ach} ACH.`;
  }

  return {
    floorAreaSqFt,
    floorAreaSqM,
    volumeCuFt,
    volumeCuM,
    targetAch: ach,
    requiredCadrCmh,
    requiredCadrCfm,
    achievedAch,
    isPurifierAdequate,
    estCleanDownMinutes,
    suitabilityAssessment,
    assumptions: [
      'Assumes a single enclosed room with closed doors and windows (minimal air leakage).',
      'Uses ANSI/AHAM AC-1 standardized clean air delivery calculation.',
      'Clean down time models an 80% PM2.5 concentration reduction assuming well-mixed room airflow.',
      'Real-world performance depends on filter cleanliness (HEPA grade H13 recommended) and fan speed.',
    ],
  };
}
