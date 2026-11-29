// ============================================================
// src/lib/calculators/__tests__/cadr.test.ts
// Unit tests for ANSI/AHAM AC-1 room CADR & clamp validation
// ============================================================

import { describe, it, expect } from 'vitest';
import { calculateRoomCadr, CADR_INPUT_BOUNDS } from '../cadr';

describe('CADR & Room Purifier Calculator', () => {
  it('correctly calculates volume and required CADR for typical Indian bedroom', () => {
    // 14 ft x 12 ft x 10 ft room = 1680 cu ft ~= 47.6 m³
    const res = calculateRoomCadr({
      lengthFt: 14,
      widthFt: 12,
      heightFt: 10,
      targetAch: 4,
    });

    expect(res.floorAreaSqFt).toBe(168);
    expect(res.volumeCuFt).toBe(1680);
    expect(res.volumeCuM).toBeCloseTo(47.6, 0);

    // Required CADR in m³/h = 47.6 * 4 ~= 190 m³/h
    expect(res.requiredCadrCmh).toBeGreaterThanOrEqual(185);
    expect(res.requiredCadrCmh).toBeLessThanOrEqual(195);

    // Est clean down time for 4 ACH: (1.609 / 4) * 60 ~= 24 mins
    expect(res.estCleanDownMinutes).toBeGreaterThanOrEqual(20);
    expect(res.estCleanDownMinutes).toBeLessThanOrEqual(28);
  });

  it('correctly assesses purifier adequacy when model CADR is supplied', () => {
    // Underpowered purifier: 120 m³/h CADR for a 47.6 m³ room (achieved ~2.5 ACH)
    const under = calculateRoomCadr({
      lengthFt: 14,
      widthFt: 12,
      heightFt: 10,
      targetAch: 4,
      purifierCadrCmh: 120,
    });
    expect(under.isPurifierAdequate).toBe(false);
    expect(under.achievedAch).toBeLessThan(3);

    // Adequate purifier: 320 m³/h CADR for a 47.6 m³ room (achieved ~6.7 ACH)
    const strong = calculateRoomCadr({
      lengthFt: 14,
      widthFt: 12,
      heightFt: 10,
      targetAch: 4,
      purifierCadrCmh: 320,
    });
    expect(strong.isPurifierAdequate).toBe(true);
    expect(strong.achievedAch).toBeGreaterThanOrEqual(6);
  });

  it('handles small or large boundary dimensions safely', () => {
    const tiny = calculateRoomCadr({ lengthFt: 0, widthFt: 0, heightFt: 2, targetAch: 1 });
    expect(tiny.floorAreaSqFt).toBeGreaterThan(0);
    expect(tiny.requiredCadrCmh).toBeGreaterThan(0);

    // Clamps extreme oversized ceiling heights (e.g. 520 ft) to explicit upper bound (20 ft)
    const extremeHeight = calculateRoomCadr({
      lengthFt: 14,
      widthFt: 12,
      heightFt: 520,
      targetAch: 4,
      purifierCadrCmh: 9999,
    });
    const maxBounded = calculateRoomCadr({
      lengthFt: 14,
      widthFt: 12,
      heightFt: CADR_INPUT_BOUNDS.heightFt.max,
      targetAch: 4,
      purifierCadrCmh: CADR_INPUT_BOUNDS.purifierCadrCmh.max,
    });
    expect(extremeHeight.volumeCuM).toBe(maxBounded.volumeCuM);
    expect(extremeHeight.requiredCadrCmh).toBe(maxBounded.requiredCadrCmh);
    expect(extremeHeight.achievedAch).toBe(maxBounded.achievedAch);

    // Non-finite inputs fall back safely without NaN
    const invalid = calculateRoomCadr({
      lengthFt: Number.NaN,
      widthFt: Number.POSITIVE_INFINITY,
      heightFt: Number.NaN,
      targetAch: 4,
    });
    expect(Number.isFinite(invalid.volumeCuM)).toBe(true);
    expect(Number.isFinite(invalid.requiredCadrCmh)).toBe(true);
  });
});
