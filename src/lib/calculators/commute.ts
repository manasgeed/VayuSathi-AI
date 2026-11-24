import { CommuteMode } from '../store/household';

export interface CommuteModeDetails {
  key: CommuteMode;
  name: string;
  co2GramPerKm: number; // Based on ARAI / CPCB India emissions inventory
  exposureFactor: number; // Multiplier relative to ambient outdoor air (e.g., 3.8x for two-wheeler, 0.2x for metro)
  transitDescription: string;
}

export const COMMUTE_MODES_DATA: Record<CommuteMode, CommuteModeDetails> = {
  car: {
    key: 'car',
    name: 'Solo Petrol/Diesel Car',
    co2GramPerKm: 150,
    exposureFactor: 0.35, // When AC recirculation is active
    transitDescription: 'Comfortable cabin barrier; highest carbon footprint per passenger.',
  },
  twoWheeler: {
    key: 'twoWheeler',
    name: 'Two-Wheeler (Motorcycle/Scooter)',
    co2GramPerKm: 35,
    exposureFactor: 3.8, // Direct tailpipe proximity and street turbulence
    transitDescription: 'High road particulate and exhaust inhalation; moderate fuel footprint.',
  },
  carpool: {
    key: 'carpool',
    name: 'Shared Carpool / Cab (3 riders)',
    co2GramPerKm: 50,
    exposureFactor: 0.4,
    transitDescription: 'Cuts per-person emissions by 66% compared to solo car driving.',
  },
  bus: {
    key: 'bus',
    name: 'Public Bus (CNG / Electric)',
    co2GramPerKm: 25,
    exposureFactor: 2.2, // Open window bus in urban traffic
    transitDescription: 'Mass transit efficiency; moderate exposure on busy non-AC routes.',
  },
  metro: {
    key: 'metro',
    name: 'Electric Metro / Rapid Rail',
    co2GramPerKm: 15, // Indian grid-powered electric rail
    exposureFactor: 0.2, // Air-filtered underground/elevated cabins
    transitDescription: 'Lowest carbon impact and best particulate shielding in urban India.',
  },
  walkCycle: {
    key: 'walkCycle',
    name: 'Walking / Bicycling',
    co2GramPerKm: 0,
    exposureFactor: 2.8, // Heavy breathing during physical exertion near roads
    transitDescription: 'Zero emissions; requires strict masking on high AQI days.',
  },
  wfh: {
    key: 'wfh',
    name: 'Work from Home / Remote',
    co2GramPerKm: 0,
    exposureFactor: 0.25,
    transitDescription: 'Zero commute exposure and zero transport carbon.',
  },
};

export interface CommuteComparisonResult {
  oneWayDistanceKm: number;
  monthlyTrips: number; // default 40 trips (20 working days * 2)
  currentMode: CommuteModeDetails;
  alternativeMode: CommuteModeDetails;
  currentMonthlyCo2Kg: number;
  alternativeMonthlyCo2Kg: number;
  monthlyCo2SavedKg: number;
  pctCo2Reduction: number;
  currentExposureMultiplier: number;
  alternativeExposureMultiplier: number;
  pctExposureReduction: number;
  annualEquivalentTrees: number; // 1 urban tree absorbs ~21 kg CO2/year
  practicalGuidance: string[];
  assumptions: string[];
}

export function compareCommuteOptions(
  currentModeKey: CommuteMode,
  alternativeModeKey: CommuteMode,
  distanceKm: number
): CommuteComparisonResult {
  const d = Math.max(1, distanceKm);
  const current = COMMUTE_MODES_DATA[currentModeKey] || COMMUTE_MODES_DATA.twoWheeler;
  const alt = COMMUTE_MODES_DATA[alternativeModeKey] || COMMUTE_MODES_DATA.metro;

  const monthlyTrips = 40; // 20 workdays * 2 trips
  const monthlyKm = d * monthlyTrips;

  // Monthly CO2 in kg = (g/km * km) / 1000
  const currentMonthlyCo2Kg = Math.round(((current.co2GramPerKm * monthlyKm) / 1000) * 10) / 10;
  const alternativeMonthlyCo2Kg = Math.round(((alt.co2GramPerKm * monthlyKm) / 1000) * 10) / 10;

  const co2DiffKg = Math.max(0, currentMonthlyCo2Kg - alternativeMonthlyCo2Kg);
  const monthlyCo2SavedKg = Math.round(co2DiffKg * 10) / 10;

  const pctCo2Reduction =
    currentMonthlyCo2Kg > 0
      ? Math.round((monthlyCo2SavedKg / currentMonthlyCo2Kg) * 100)
      : 0;

  const expDiff = Math.max(0, current.exposureFactor - alt.exposureFactor);
  const pctExposureReduction =
    current.exposureFactor > 0
      ? Math.round((expDiff / current.exposureFactor) * 100)
      : 0;

  // 1 mature tropical tree absorbs ~21 kg CO2 annually
  const annualCo2SavedKg = monthlyCo2SavedKg * 12;
  const annualEquivalentTrees = Math.round((annualCo2SavedKg / 21) * 10) / 10;

  const practicalGuidance: string[] = [];
  if (currentModeKey === 'twoWheeler' && alternativeModeKey === 'metro') {
    practicalGuidance.push(
      'Switching from a two-wheeler to the Metro provides an immediate 85%+ drop in respirable particulate exposure while simultaneously cutting transport carbon.'
    );
  }
  if (currentModeKey === 'car' && (alternativeModeKey === 'metro' || alternativeModeKey === 'carpool')) {
    practicalGuidance.push(
      `Shifting from solo driving saves approximately ${monthlyCo2SavedKg} kg of CO₂ monthly—equivalent to planting ${annualEquivalentTrees} trees annually.`
    );
  }
  practicalGuidance.push(
    'Off-Peak Commuting: If working hours allow, shifting departure from 08:30 AM to 10:15 AM avoids the morning thermal inversion and cut commute travel time by 30%.'
  );
  practicalGuidance.push(
    'Trip Chaining: Combine 3 fragmented evening grocery and shopping trips into a single weekend route to cut cold-engine vehicle starts.'
  );

  return {
    oneWayDistanceKm: d,
    monthlyTrips,
    currentMode: current,
    alternativeMode: alt,
    currentMonthlyCo2Kg,
    alternativeMonthlyCo2Kg,
    monthlyCo2SavedKg,
    pctCo2Reduction,
    currentExposureMultiplier: current.exposureFactor,
    alternativeExposureMultiplier: alt.exposureFactor,
    pctExposureReduction,
    annualEquivalentTrees,
    practicalGuidance,
    assumptions: [
      'Emission factors derived from ARAI (Automotive Research Association of India) urban driving cycle averages.',
      'Monthly figures assume 20 working days with round-trip commutes (40 one-way trips).',
      'Personal exposure factors reflect peer-reviewed transit aerosol studies on Indian arterial corridors.',
      'Tree carbon sequestration benchmark: 1 mature tree absorbs ~21 kg CO₂ per annum.',
    ],
  };
}
