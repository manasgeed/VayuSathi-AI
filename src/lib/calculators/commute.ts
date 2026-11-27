import { CommuteMode } from '../store/household';

export interface CommuteModeDetails {
  key: CommuteMode;
  name: string;
  co2GramPerKm: number; // Based on ARAI / CPCB India emissions inventory
  exposureFactor: number; // Empirical multiplier relative to urban ambient background
  transitDescription: string;
}

export const COMMUTE_MODES_DATA: Record<CommuteMode, CommuteModeDetails> = {
  car: {
    key: 'car',
    name: 'Solo Petrol/Diesel Car',
    co2GramPerKm: 150,
    exposureFactor: 0.35, // When AC recirculation is active
    transitDescription: 'Cabin filtration barrier when recirculating; highest carbon footprint per passenger.',
  },
  twoWheeler: {
    key: 'twoWheeler',
    name: 'Two-Wheeler (Motorcycle/Scooter)',
    co2GramPerKm: 35,
    exposureFactor: 3.8, // Street-level tailpipe proximity and road dust re-suspension
    transitDescription: 'High direct road particulate and exhaust inhalation; moderate fuel footprint.',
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
    exposureFactor: 0.2, // Mechanically air-filtered underground/elevated cabins
    transitDescription: 'Lowest carbon impact and highest particulate shielding in urban India.',
  },
  walkCycle: {
    key: 'walkCycle',
    name: 'Walking / Bicycling',
    co2GramPerKm: 0,
    exposureFactor: 2.8, // Heavy ventilation during aerobic exertion adjacent to roads
    transitDescription: 'Zero carbon emissions; requires strict particulate masking on high AQI days.',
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
  annualEquivalentTrees: number;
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

  // Tree sequestration benchmark: 1 mature urban tree absorbs ~20-21 kg CO2 annually (FSI / IPCC benchmark)
  const annualCo2SavedKg = monthlyCo2SavedKg * 12;
  const annualEquivalentTrees = Math.round((annualCo2SavedKg / 21) * 10) / 10;

  const practicalGuidance: string[] = [];
  if (currentModeKey === 'twoWheeler' && alternativeModeKey === 'metro') {
    practicalGuidance.push(
      'Within this exposure model, shifting from an open two-wheeler to a mechanically filtered Metro coach reduces relative in-transit particulate intake substantially; real-world reduction depends on coach filtration and open-road walking legs.'
    );
  }
  if (currentModeKey === 'car' && (alternativeModeKey === 'metro' || alternativeModeKey === 'carpool')) {
    practicalGuidance.push(
      `Based on ARAI passenger averages (~150 g CO2/km car baseline), shifting from solo driving saves an estimated ${monthlyCo2SavedKg} kg of CO₂ monthly—comparable to the annual carbon uptake of ~${annualEquivalentTrees} mature trees.`
    );
  }
  practicalGuidance.push(
    'Off-Peak Commuting: If work schedules permit, mid-morning travel generally encounters lighter congestion and more atmospheric mixing than peak morning/evening rush-hour traffic.'
  );
  practicalGuidance.push(
    'Trip Chaining: Consolidating short errands into a single combined loop avoids extra cold engine starts, lowering excess cold-start fuel enrichment emissions (varies by vehicle and engine temperature).'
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
      'Emission factors derived from ARAI (Automotive Research Association of India) Indian Driving Cycle passenger averages (~140-160 g CO₂/km for cars, ~30-40 g CO₂/km for 4-stroke two-wheelers). Actual emissions vary with traffic idling and maintenance.',
      'Personal particulate exposure multipliers are empirical estimates from Indian urban commuter aerosol studies (e.g. Goel et al., Atmospheric Environment; Apte et al., Environ. Sci. Technol.). They reflect relative roadside in-transit concentrations compared to urban background air, not identical biological damage.',
      'Monthly calculations model 20 working days with round-trip commutes (40 one-way trips).',
      'Tree carbon sequestration benchmark: 1 mature tree absorbs ~20-21 kg CO₂ annually (Forest Survey of India / IPCC reference). This is an illustrative environmental comparison, not a certified carbon offset.',
    ],
  };
}
