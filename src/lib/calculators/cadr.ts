// ============================================================
// src/lib/calculators/cadr.ts
// Deterministic ANSI/AHAM AC-1 room volume, required CADR, and
// 80% PM2.5 clean-down decay duration calculations
// ============================================================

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
  targetAch: number;
  purifierCadrCmh?: number;
}

export interface CadrCalculationResult {
  floorAreaSqFt: number;
  floorAreaSqM: number;
  volumeCuFt: number;
  volumeCuM: number;
  targetAch: number;
  requiredCadrCmh: number;
  requiredCadrCfm: number;
  achievedAch?: number;
  isPurifierAdequate?: boolean;
  estCleanDownMinutes: number;
  suitabilityAssessment: string;
  assumptions: string[];
}

function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function buildCadrSuitabilityText(
  achievedAch: number | undefined,
  requiredCadrCmh: number,
  requiredCadrCfm: number,
  targetAch: number
): string {
  if (achievedAch === undefined) {
    return `Select a purifier certified for at least ${requiredCadrCmh} m³/h CADR (or ~${requiredCadrCfm} CFM) to meet ${targetAch} ACH.`;
  }
  if (achievedAch >= 5) {
    return `Excellent capacity! Provides ${achievedAch} ACH, exceeding high-pollution winter smog and asthma mitigation standards.`;
  }
  if (achievedAch >= 3) {
    return `Adequate for moderate conditions (${achievedAch} ACH). For severe winter smog days, run on maximum fan speed continuously.`;
  }
  return `Underpowered (${achievedAch} ACH vs ${targetAch} recommended). The purifier will struggle to bring indoor PM2.5 below safe thresholds without multiple units.`;
}

/**
 * Computes bounded ANSI/AHAM AC-1 room CADR requirements and purifier adequacy.
 */
export function calculateRoomCadr(input: RoomDimensions): CadrCalculationResult {
  const l = clampFinite(input.lengthFt, 1, CADR_INPUT_BOUNDS.lengthFt.max, CADR_INPUT_BOUNDS.lengthFt.fallback);
  const w = clampFinite(input.widthFt, 1, CADR_INPUT_BOUNDS.widthFt.max, CADR_INPUT_BOUNDS.widthFt.fallback);
  const h = clampFinite(input.heightFt, 5, CADR_INPUT_BOUNDS.heightFt.max, CADR_INPUT_BOUNDS.heightFt.fallback);
  const ach = clampFinite(input.targetAch, CADR_INPUT_BOUNDS.targetAch.min, CADR_INPUT_BOUNDS.targetAch.max, CADR_INPUT_BOUNDS.targetAch.fallback);

  const floorAreaSqFt = Math.round(l * w);
  const floorAreaSqM = Math.round(floorAreaSqFt * 0.092903 * 10) / 10;
  const volumeCuFt = Math.round(floorAreaSqFt * h);
  const volumeCuM = Math.round(volumeCuFt * 0.0283168 * 10) / 10;
  const requiredCadrCmh = Math.max(1, Math.round(volumeCuM * ach));
  const requiredCadrCfm = Math.max(1, Math.round((volumeCuFt * ach) / 60));

  const validPurifier =
    typeof input.purifierCadrCmh === 'number' &&
    Number.isFinite(input.purifierCadrCmh) &&
    input.purifierCadrCmh > 0;
  const boundedPurifier = validPurifier
    ? Math.min(CADR_INPUT_BOUNDS.purifierCadrCmh.max, input.purifierCadrCmh as number)
    : undefined;
  const achievedAch = boundedPurifier !== undefined ? Math.round((boundedPurifier / volumeCuM) * 10) / 10 : undefined;
  const isPurifierAdequate = boundedPurifier !== undefined ? boundedPurifier >= requiredCadrCmh : undefined;
  const estCleanDownMinutes = Math.max(5, Math.round((1.6094 / Math.max(0.5, achievedAch ?? ach)) * 60));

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
    suitabilityAssessment: buildCadrSuitabilityText(achievedAch, requiredCadrCmh, requiredCadrCfm, ach),
    assumptions: [
      'Assumes a single enclosed room with closed doors and windows (minimal air leakage).',
      'Uses ANSI/AHAM AC-1 standardized clean air delivery calculation.',
      'Clean down time models an 80% PM2.5 concentration reduction assuming well-mixed room airflow.',
      'Real-world performance depends on filter cleanliness (HEPA grade H13 recommended) and fan speed.',
    ],
  };
}
