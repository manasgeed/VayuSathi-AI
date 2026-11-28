import { CpcbCategory, PollutantBreakpoint, PollutantKey } from './types';

export const CPCB_CATEGORIES: Record<
  CpcbCategory,
  {
    range: [number, number];
    label: string;
    labelHi: string;
    color: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    healthStatement: string;
    healthStatementHi: string;
  }
> = {
  Good: {
    range: [0, 50],
    label: 'Good',
    labelHi: 'अच्छा',
    color: '#10B981', // green-500
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    textColor: 'text-emerald-800',
    healthStatement: 'Minimal health impact. Air quality is considered safe for all groups.',
    healthStatementHi: 'स्वास्थ्य पर न्यूनतम प्रभाव। सभी आयु वर्गों के लिए वायु सुरक्षित है।',
  },
  Satisfactory: {
    range: [51, 100],
    label: 'Satisfactory',
    labelHi: 'संतोषजनक',
    color: '#84CC16', // lime-500
    bgColor: 'bg-lime-50',
    borderColor: 'border-lime-300',
    textColor: 'text-lime-800',
    healthStatement: 'Minor breathing discomfort to sensitive people with existing respiratory conditions.',
    healthStatementHi: 'सांस की बीमारी वाले संवेदनशील लोगों को मामूली परेशानी हो सकती है।',
  },
  Moderate: {
    range: [101, 200],
    label: 'Moderate',
    labelHi: 'मध्यम',
    color: '#EAB308', // yellow-500
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-300',
    textColor: 'text-yellow-800',
    healthStatement: 'Breathing discomfort to people with lung, asthma and heart diseases, and discomfort to children and the elderly.',
    healthStatementHi: 'फेफड़े, दमा और हृदय रोग से पीड़ित लोगों, बुजुर्गों और बच्चों को सांस लेने में कठिनाई हो सकती है।',
  },
  Poor: {
    range: [201, 300],
    label: 'Poor',
    labelHi: 'खराब',
    color: '#F97316', // orange-500
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-300',
    textColor: 'text-orange-800',
    healthStatement: 'Breathing discomfort to most people on prolonged outdoor exposure.',
    healthStatementHi: 'लंबे समय तक बाहर रहने पर अधिकांश लोगों को सांस लेने में परेशानी हो सकती है।',
  },
  'Very Poor': {
    range: [301, 400],
    label: 'Very Poor',
    labelHi: 'बहुत खराब',
    color: '#EF4444', // red-500
    bgColor: 'bg-red-50',
    borderColor: 'border-red-300',
    textColor: 'text-red-800',
    healthStatement: 'Respiratory illness to people on prolonged exposure. Pronounced effect on people with existing lung or heart diseases.',
    healthStatementHi: 'लंबे समय तक संपर्क में रहने से श्वसन संबंधी बीमारी हो सकती है। हृदय या फेफड़ों के रोगियों पर गंभीर प्रभाव।',
  },
  Severe: {
    range: [401, 500],
    label: 'Severe',
    labelHi: 'गंभीर',
    color: '#7F1D1D', // red-900 / maroon
    bgColor: 'bg-red-950/10',
    borderColor: 'border-red-800',
    textColor: 'text-red-950',
    healthStatement: 'Affects healthy people and seriously impacts those with existing medical conditions. Avoid all outdoor physical activity.',
    healthStatementHi: 'स्वस्थ लोगों के स्वास्थ्य को भी गंभीर नुकसान पहुंचाता है। सभी बाहरी गतिविधियों से बचें।',
  },
};

export const POLLUTANT_BREAKPOINTS: Record<PollutantKey, PollutantBreakpoint[]> = {
  pm25: [
    { bLow: 0, bHigh: 30, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 31, bHigh: 60, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 61, bHigh: 90, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 91, bHigh: 120, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 121, bHigh: 250, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 251, bHigh: 500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  pm10: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 101, bHigh: 250, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 251, bHigh: 350, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 351, bHigh: 430, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 431, bHigh: 600, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  no2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 81, bHigh: 180, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 181, bHigh: 280, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 281, bHigh: 400, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 401, bHigh: 1000, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  so2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 81, bHigh: 380, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 381, bHigh: 800, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 801, bHigh: 1600, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 1601, bHigh: 2500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  co: [
    { bLow: 0, bHigh: 1.0, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 1.1, bHigh: 2.0, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 2.1, bHigh: 10.0, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 10.1, bHigh: 17.0, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 17.1, bHigh: 34.0, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 34.1, bHigh: 50.0, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  o3: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 101, bHigh: 168, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 169, bHigh: 208, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 209, bHigh: 748, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 749, bHigh: 1000, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  nh3: [
    { bLow: 0, bHigh: 200, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 201, bHigh: 400, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 401, bHigh: 800, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 801, bHigh: 1200, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 1201, bHigh: 1800, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 1801, bHigh: 2500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  // Lead (Pb) — CPCB 2014 National AQI 24-hour averaging breakpoints (µg/m³).
  // Note: The Indian National AQI table specifies a 24-hour averaging period for Pb
  // (0–0.5, 0.51–1.0, 1.01–2.0, 2.01–3.0, 3.01–3.5, >3.5 µg/m³). Keep this distinct from
  // India's separate CPCB National Ambient Air Quality Standard (NAAQS) annual limit of 0.50 µg/m³
  // (and 24-hour NAAQS limit of 1.0 µg/m³). Only calculate a Pb AQI sub-index from a valid
  // 24-hour averaged concentration (never from an instantaneous reading).
  // Real-time feeds (WAQI/CAMS) do not report 24-hour Pb; keep Pb 'Unmonitored' when absent.
  pb: [
    { bLow: 0,    bHigh: 0.5,  iLow: 0,   iHigh: 50,  category: 'Good' },
    { bLow: 0.51, bHigh: 1.0,  iLow: 51,  iHigh: 100, category: 'Satisfactory' },
    { bLow: 1.01, bHigh: 2.0,  iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 2.01, bHigh: 3.0,  iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 3.01, bHigh: 3.5,  iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 3.51, bHigh: 5.0,  iLow: 401, iHigh: 500, category: 'Severe' },
  ],
};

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
    description: 'Microscopic particles ≤ 2.5 micrometers that penetrate deep into lung alveoli and the bloodstream.',
  },
  pm10: {
    name: 'Coarse Particulate Matter (PM10)',
    formula: 'PM₁₀',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description: 'Inhalable particles ≤ 10 micrometers (dust, construction debris, road dust) irritating eyes and throat.',
  },
  no2: {
    name: 'Nitrogen Dioxide',
    formula: 'NO₂',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description: 'Emitted from vehicular combustion and power plants; triggers asthma and airway inflammation.',
  },
  so2: {
    name: 'Sulphur Dioxide',
    formula: 'SO₂',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description: 'Produced from burning coal, diesel, and industrial fuel; aggravates cardiovascular diseases.',
  },
  co: {
    name: 'Carbon Monoxide',
    formula: 'CO',
    unit: 'mg/m³',
    averagingPeriod: '8-hour',
    description: 'Colorless, odorless gas from incomplete combustion; impairs oxygen delivery to vital organs.',
  },
  o3: {
    name: 'Ozone',
    formula: 'O₃',
    unit: 'µg/m³',
    averagingPeriod: '8-hour',
    description: 'Secondary ground-level pollutant formed in presence of sunlight; causes chest tightness and coughing.',
  },
  nh3: {
    name: 'Ammonia',
    formula: 'NH₃',
    unit: 'µg/m³',
    averagingPeriod: '24-hour',
    description: 'Originates from agricultural activity, waste dumps, and fertilizer use; caustic to respiratory membranes.',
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
