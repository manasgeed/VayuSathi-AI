// ============================================================
// src/components/indoor/useCadrDimensions.ts
// Hook synchronizing CADR numeric inputs, sliders, clamping bounds, and field alerts
// ============================================================

'use client';

import { useState } from 'react';
import { CADR_INPUT_BOUNDS, RoomDimensions } from '@/lib/calculators/cadr';

export type BoundedNumericField = 'lengthFt' | 'widthFt' | 'heightFt' | 'purifierCadrCmh';
type DraftInputs = Record<BoundedNumericField, string>;
type FieldErrors = Partial<Record<BoundedNumericField, string>>;

/**
 * Manages bounded room dimension and purifier CADR inputs with synced inline alerts.
 */
export function useCadrDimensions() {
  const [dimensions, setDimensions] = useState<RoomDimensions>({
    lengthFt: 14,
    widthFt: 12,
    heightFt: 10,
    targetAch: 4,
    purifierCadrCmh: 280,
  });
  const [draftInputs, setDraftInputs] = useState<DraftInputs>({
    lengthFt: '14',
    widthFt: '12',
    heightFt: '10',
    purifierCadrCmh: '280',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const updateDimensionFromNumber = (field: BoundedNumericField, raw: string) => {
    setDraftInputs((prev) => ({ ...prev, [field]: raw }));
    const bounds = CADR_INPUT_BOUNDS[field];
    const unitLabel = field === 'purifierCadrCmh' ? 'm³/h' : 'ft';
    const trimmed = raw.trim();

    if (trimmed === '') {
      if (field === 'purifierCadrCmh') {
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
        setDimensions((prev) => ({ ...prev, purifierCadrCmh: undefined }));
      } else {
        setFieldErrors((prev) => ({ ...prev, [field]: `Enter ${bounds.min}–${bounds.max} ${unitLabel}.` }));
      }
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setFieldErrors((prev) => ({ ...prev, [field]: `Enter a valid number (${bounds.min}–${bounds.max} ${unitLabel}).` }));
      return;
    }
    if (parsed < bounds.min) {
      setFieldErrors((prev) => ({ ...prev, [field]: `Min is ${bounds.min} ${unitLabel} (clamped to ${bounds.min}).` }));
      setDimensions((prev) => ({ ...prev, [field]: bounds.min }));
      return;
    }
    if (parsed > bounds.max) {
      setFieldErrors((prev) => ({ ...prev, [field]: `Max is ${bounds.max} ${unitLabel} (clamped to ${bounds.max}).` }));
      setDimensions((prev) => ({ ...prev, [field]: bounds.max }));
      return;
    }

    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setDimensions((prev) => ({ ...prev, [field]: parsed }));
  };

  const commitDimensionOnBlur = (field: BoundedNumericField) => {
    setDraftInputs((prev) => ({
      ...prev,
      [field]:
        field === 'purifierCadrCmh'
          ? dimensions.purifierCadrCmh !== undefined
            ? String(dimensions.purifierCadrCmh)
            : ''
          : String(dimensions[field]),
    }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateDimensionFromSlider = (field: BoundedNumericField, value: number) => {
    const bounds = CADR_INPUT_BOUNDS[field];
    const clamped = Math.max(bounds.min, Math.min(bounds.max, value));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setDimensions((prev) => ({ ...prev, [field]: clamped }));
    setDraftInputs((prev) => ({ ...prev, [field]: String(clamped) }));
  };

  const setTargetAch = (targetAch: number) => {
    setDimensions((prev) => ({ ...prev, targetAch }));
  };

  return {
    dimensions,
    draftInputs,
    fieldErrors,
    updateDimensionFromNumber,
    commitDimensionOnBlur,
    updateDimensionFromSlider,
    setTargetAch,
  };
}
