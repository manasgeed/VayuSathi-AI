// ============================================================
// src/lib/geocoding/presets.ts
// Verified coordinates and metadata for major Indian cities
// ============================================================

import { GeocodeLocation } from './types';

export const INDIAN_CITY_PRESETS: GeocodeLocation[] = [
  {
    id: 'delhi-anand-vihar',
    name: 'Delhi (Anand Vihar)',
    displayName: 'Delhi (Anand Vihar, NCT)',
    state: 'National Capital Territory of Delhi',
    country: 'India',
    latitude: 28.6502,
    longitude: 77.315,
    isPreset: true,
  },
  {
    id: 'delhi-connaught-place',
    name: 'New Delhi (Connaught Place)',
    displayName: 'New Delhi (Central Delhi)',
    state: 'National Capital Territory of Delhi',
    latitude: 28.6315,
    longitude: 77.2167,
    country: 'India',
    isPreset: true,
  },
  {
    id: 'mumbai-bandra',
    name: 'Mumbai (Bandra Kurla)',
    displayName: 'Mumbai (Bandra, Maharashtra)',
    state: 'Maharashtra',
    country: 'India',
    latitude: 19.0596,
    longitude: 72.8295,
    isPreset: true,
  },
  {
    id: 'bengaluru-whitefield',
    name: 'Bengaluru (Whitefield)',
    displayName: 'Bengaluru (Whitefield, Karnataka)',
    state: 'Karnataka',
    country: 'India',
    latitude: 12.9698,
    longitude: 77.75,
    isPreset: true,
  },
  {
    id: 'lucknow-hazratganj',
    name: 'Lucknow (Hazratganj)',
    displayName: 'Lucknow (Hazratganj, Uttar Pradesh)',
    state: 'Uttar Pradesh',
    country: 'India',
    latitude: 26.8467,
    longitude: 80.9462,
    isPreset: true,
  },
  {
    id: 'patna-city',
    name: 'Patna',
    displayName: 'Patna (Bihar Gangetic Plain)',
    state: 'Bihar',
    country: 'India',
    latitude: 25.5941,
    longitude: 85.1376,
    isPreset: true,
  },
  {
    id: 'kolkata-victoria',
    name: 'Kolkata',
    displayName: 'Kolkata (West Bengal)',
    state: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
    isPreset: true,
  },
  {
    id: 'hyderabad-gachibowli',
    name: 'Hyderabad (Gachibowli)',
    displayName: 'Hyderabad (Telangana)',
    state: 'Telangana',
    country: 'India',
    latitude: 17.4401,
    longitude: 78.3489,
    isPreset: true,
  },
  {
    id: 'chennai-t-nagar',
    name: 'Chennai',
    displayName: 'Chennai (Tamil Nadu)',
    state: 'Tamil Nadu',
    country: 'India',
    latitude: 13.0827,
    longitude: 80.2707,
    isPreset: true,
  },
];

const STATE_ALIAS_MAP: Record<string, string> = {
  'national capital territory of delhi': 'delhi',
  'nct of delhi': 'delhi',
  delhi: 'delhi',
  orissa: 'odisha',
  odisha: 'odisha',
  pondicherry: 'puducherry',
  puducherry: 'puducherry',
  uttaranchal: 'uttarakhand',
  uttarakhand: 'uttarakhand',
  'jammu and kashmir': 'jammu & kashmir',
  'jammu & kashmir': 'jammu & kashmir',
  'andaman and nicobar islands': 'andaman & nicobar',
  'andaman & nicobar islands': 'andaman & nicobar',
};

function normalizeStateName(value: string | undefined): string {
  if (!value) return '';
  const lower = value.trim().toLowerCase().replace(/\s+/g, ' ');
  return STATE_ALIAS_MAP[lower] || lower;
}

/**
 * Matches an Open-Meteo admin1 region against India Post state naming aliases.
 */
export function matchesIndianState(admin1: unknown, poState: unknown): boolean {
  const normAdmin = normalizeStateName(typeof admin1 === 'string' ? admin1 : '');
  const normPo = normalizeStateName(typeof poState === 'string' ? poState : '');
  if (!normPo) return true;
  if (!normAdmin) return false;
  return normAdmin === normPo || normAdmin.includes(normPo) || normPo.includes(normAdmin);
}

/**
 * Filters curated Indian monitoring presets by city, display name, or state.
 */
export function filterPresets(query: string): GeocodeLocation[] {
  const q = query.toLowerCase();
  return INDIAN_CITY_PRESETS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.displayName.toLowerCase().includes(q) ||
      (p.state && p.state.toLowerCase().includes(q))
  );
}
