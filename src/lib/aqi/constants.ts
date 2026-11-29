// ============================================================
// src/lib/aqi/constants.ts
// CPCB category metadata and 8 regulated pollutant definitions
// ============================================================

import { PollutantKey } from './types';

export { CPCB_CATEGORIES, POLLUTANT_BREAKPOINTS } from './breakpoints';

export const POLLUTANT_METADATA: Record<
  PollutantKey,
  {
    name: string;
    formula: string;
    unit: 'µg/m³' | 'mg/m³';
    averagingPeriod: '24-hour' | '8-hour' | '1-hour' | 'Instantaneous/Hourly';
    description: string;
  }
> = {
  pm25: {
    name: 'Fine Particulate Matter (PM2.5)',
    formula: 'PM₂.₅',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Microscopic particles ≤ 2.5 micrometers that penetrate deep into lung alveoli and the bloodstream.',
  },
  pm10: {
    name: 'Coarse Particulate Matter (PM10)',
    formula: 'PM₁₀',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Inhalable particles ≤ 10 micrometers (dust, construction debris, road dust) irritating eyes and throat.',
  },
  no2: {
    name: 'Nitrogen Dioxide',
    formula: 'NO₂',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Emitted from vehicular combustion and power plants; triggers asthma and airway inflammation.',
  },
  so2: {
    name: 'Sulphur Dioxide',
    formula: 'SO₂',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Produced from burning coal, diesel, and industrial fuel; aggravates cardiovascular diseases.',
  },
  co: {
    name: 'Carbon Monoxide',
    formula: 'CO',
    unit: 'mg/m³',
    averagingPeriod: '8-hour',
    description:
      'Colorless, odorless gas from incomplete combustion; impairs oxygen delivery to vital organs.',
  },
  o3: {
    name: 'Ozone',
    formula: 'O₃',
    unit: 'µg/m³',
    averagingPeriod: '8-hour',
    description:
      'Secondary ground-level pollutant formed in presence of sunlight; causes chest tightness and coughing.',
  },
  nh3: {
    name: 'Ammonia',
    formula: 'NH₃',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Originates from agricultural activity, waste dumps, and fertilizer use; caustic to respiratory membranes.',
  },
  pb: {
    name: 'Lead',
    formula: 'Pb',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description:
      'Toxic heavy metal from leaded fuel residues, smelters, and paint; causes neurological damage especially in children. Indian National AQI evaluates Pb over 24 hours (distinct from the 0.50 µg/m³ annual NAAQS standard).',
  },
};
