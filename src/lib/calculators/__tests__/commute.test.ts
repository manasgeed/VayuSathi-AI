// ============================================================
// src/lib/calculators/__tests__/commute.test.ts
// Unit tests for Indian vehicle CO2 savings & exposure factor bounds
// ============================================================

import { describe, it, expect } from 'vitest';
import { compareCommuteOptions } from '../commute';

describe('Commute Comparison & ARAI Emission Calculations', () => {
  it('correctly calculates emissions and exposure reduction when switching from solo car to metro', () => {
    // 15 km one way distance
    const res = compareCommuteOptions('car', 'metro', 15);

    expect(res.oneWayDistanceKm).toBe(15);
    expect(res.monthlyTrips).toBe(40);

    // Car: 150g/km * 600km = 90,000g = 90 kg CO2
    expect(res.currentMonthlyCo2Kg).toBe(90);

    // Metro: 15g/km * 600km = 9,000g = 9 kg CO2
    expect(res.alternativeMonthlyCo2Kg).toBe(9);

    // Saved: 90 - 9 = 81 kg CO2
    expect(res.monthlyCo2SavedKg).toBe(81);
    expect(res.pctCo2Reduction).toBe(90);

    // Tree sequestration: (81 * 12) / 21 ~= 46.3 trees
    expect(res.annualEquivalentTrees).toBeCloseTo(46.3, 0);
  });

  it('correctly calculates exposure reduction when switching from two-wheeler to metro', () => {
    const res = compareCommuteOptions('twoWheeler', 'metro', 12);

    // Two-wheeler exposure factor = 3.8, Metro exposure factor = 0.2
    expect(res.currentExposureMultiplier).toBe(3.8);
    expect(res.alternativeExposureMultiplier).toBe(0.2);

    // Exposure reduction: (3.8 - 0.2) / 3.8 ~= 95%
    expect(res.pctExposureReduction).toBeGreaterThanOrEqual(90);
  });
});
