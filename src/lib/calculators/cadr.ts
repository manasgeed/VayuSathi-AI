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

export function calculateRoomCadr(input: RoomDimensions): CadrCalculationResult {
  const { lengthFt, widthFt, heightFt, targetAch, purifierCadrCmh } = input;

  // Validate inputs
  const l = Math.max(1, lengthFt);
  const w = Math.max(1, widthFt);
  const h = Math.max(5, heightFt);
  const ach = Math.max(1, Math.min(12, targetAch));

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

  if (purifierCadrCmh && purifierCadrCmh > 0) {
    achievedAch = Math.round((purifierCadrCmh / volumeCuM) * 10) / 10;
    isPurifierAdequate = purifierCadrCmh >= requiredCadrCmh;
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
