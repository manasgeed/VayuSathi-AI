// ============================================================
// src/lib/store/household.ts
// Browser localStorage persistence facade using Zod validation & external store sync
// ============================================================

import { householdSchema, HouseholdProfile } from './schema';
import { DEFAULT_HOUSEHOLD } from './personas';

export type { CommuteMode, HousingType, HouseholdProfile } from './schema';
export { householdSchema } from './schema';
export { JUDGE_PERSONAS, DEFAULT_HOUSEHOLD } from './personas';

const STORAGE_KEY = 'vayusathi_household_profile_v1';
const PROFILE_EVENT = 'vayusathi-household-updated';

let cachedRawSnapshot: string | null = null;
let cachedProfileSnapshot: HouseholdProfile = DEFAULT_HOUSEHOLD;

/**
 * Loads the persisted household profile safely from browser localStorage (memoized by raw string).
 */
export function loadStoredHousehold(): HouseholdProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_HOUSEHOLD;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRawSnapshot) {
      return cachedProfileSnapshot;
    }
    cachedRawSnapshot = raw;
    if (!raw) {
      cachedProfileSnapshot = DEFAULT_HOUSEHOLD;
      return cachedProfileSnapshot;
    }
    const parsed = JSON.parse(raw);
    const valid = householdSchema.safeParse(parsed);
    cachedProfileSnapshot = valid.success ? valid.data : DEFAULT_HOUSEHOLD;
    return cachedProfileSnapshot;
  } catch {
    return DEFAULT_HOUSEHOLD;
  }
}

/**
 * Returns the static server-side fallback household snapshot for SSR hydration parity.
 */
export function getServerHouseholdSnapshot(): HouseholdProfile {
  return DEFAULT_HOUSEHOLD;
}

/**
 * Subscribes to same-tab and cross-tab localStorage updates for household state.
 */
export function subscribeStoredHousehold(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const handleStorage = (e: StorageEvent) => {
    if (!e.key || e.key === STORAGE_KEY) onStoreChange();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(PROFILE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(PROFILE_EVENT, onStoreChange);
  };
}

/**
 * Persists validated household configuration to browser localStorage.
 */
export function saveStoredHousehold(profile: HouseholdProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(profile);
    cachedRawSnapshot = serialized;
    cachedProfileSnapshot = profile;
    localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(PROFILE_EVENT));
  } catch (err) {
    console.error('Failed to save household profile to localStorage', err);
  }
}

/**
 * Clears stored household configuration from browser localStorage.
 */
export function clearStoredHousehold(): void {
  if (typeof window === 'undefined') return;
  try {
    cachedRawSnapshot = null;
    cachedProfileSnapshot = DEFAULT_HOUSEHOLD;
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(PROFILE_EVENT));
  } catch (err) {
    console.error('Failed to clear household profile from localStorage', err);
  }
}
