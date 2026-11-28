'use client';

import React, { useState } from 'react';
import { calculateRoomCadr, CADR_INPUT_BOUNDS, RoomDimensions } from '@/lib/calculators/cadr';
import { Translations } from '@/lib/i18n';
import { Calculator } from 'lucide-react';
import { CadrBoundField } from './CadrBoundField';
import { CadrResultsGrid } from './CadrResultsGrid';
import { PurifierCadrControl } from './PurifierCadrControl';

type BoundedNumericField = 'lengthFt' | 'widthFt' | 'heightFt' | 'purifierCadrCmh';
type DraftInputs = Record<BoundedNumericField, string>;
type FieldErrors = Partial<Record<BoundedNumericField, string>>;

interface CadrCalculatorSectionProps {
  t: Translations;
}

/**
 * Interactive ANSI/AHAM AC-1 room CADR calculator with synchronized bounded inputs and sliders.
 */
export const CadrCalculatorSection: React.FC<CadrCalculatorSectionProps> = ({ t }) => {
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
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Enter a valid number (${bounds.min}–${bounds.max} ${unitLabel}).`,
      }));
      return;
    }

    if (parsed < bounds.min) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Min is ${bounds.min} ${unitLabel} (clamped to ${bounds.min}).`,
      }));
      setDimensions((prev) => ({ ...prev, [field]: bounds.min }));
      return;
    }

    if (parsed > bounds.max) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Max is ${bounds.max} ${unitLabel} (clamped to ${bounds.max}).`,
      }));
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

  const cadrResult = calculateRoomCadr(dimensions);
  const achFillPct =
    cadrResult.achievedAch !== undefined
      ? Math.max(4, Math.min(100, Math.round((cadrResult.achievedAch / dimensions.targetAch) * 100)))
      : 0;

  return (
    <section aria-label="CADR Room Calculator" className="atmo-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">{t.indoor.roomCalculator}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic room volume and clean air delivery rate (CADR) requirements.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold bg-[#F1F7F9] border border-[#DCE8EE] px-3 py-1.5 rounded-lg text-[#0D2838] self-start sm:self-auto">
          ANSI / AHAM AC-1 Formula
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CadrBoundField
          id="cadr-length-input"
          errorId="cadr-length-error"
          sliderLabel="Room length slider"
          label={t.indoor.roomLength}
          min={CADR_INPUT_BOUNDS.lengthFt.min}
          max={CADR_INPUT_BOUNDS.lengthFt.max}
          value={dimensions.lengthFt}
          draftValue={draftInputs.lengthFt}
          errorMessage={fieldErrors.lengthFt}
          onNumberChange={(raw) => updateDimensionFromNumber('lengthFt', raw)}
          onBlur={() => commitDimensionOnBlur('lengthFt')}
          onSliderChange={(val) => updateDimensionFromSlider('lengthFt', val)}
        />
        <CadrBoundField
          id="cadr-width-input"
          errorId="cadr-width-error"
          sliderLabel="Room width slider"
          label={t.indoor.roomWidth}
          min={CADR_INPUT_BOUNDS.widthFt.min}
          max={CADR_INPUT_BOUNDS.widthFt.max}
          value={dimensions.widthFt}
          draftValue={draftInputs.widthFt}
          errorMessage={fieldErrors.widthFt}
          onNumberChange={(raw) => updateDimensionFromNumber('widthFt', raw)}
          onBlur={() => commitDimensionOnBlur('widthFt')}
          onSliderChange={(val) => updateDimensionFromSlider('widthFt', val)}
        />
        <CadrBoundField
          id="cadr-height-input"
          errorId="cadr-height-error"
          sliderLabel="Ceiling height slider"
          label={t.indoor.ceilingHeight}
          min={CADR_INPUT_BOUNDS.heightFt.min}
          max={CADR_INPUT_BOUNDS.heightFt.max}
          value={dimensions.heightFt}
          draftValue={draftInputs.heightFt}
          errorMessage={fieldErrors.heightFt}
          onNumberChange={(raw) => updateDimensionFromNumber('heightFt', raw)}
          onBlur={() => commitDimensionOnBlur('heightFt')}
          onSliderChange={(val) => updateDimensionFromSlider('heightFt', val)}
        />

        <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
          <label htmlFor="cadr-ach-select" className="block text-xs font-bold text-[#071B2B]">
            {t.indoor.targetAch}
          </label>
          <select
            id="cadr-ach-select"
            value={dimensions.targetAch}
            onChange={(e) => setDimensions({ ...dimensions, targetAch: parseInt(e.target.value, 10) || 4 })}
            className="atmo-input"
          >
            <option value="3">3 ACH (Normal air / bedroom)</option>
            <option value="4">4 ACH (Recommended standard)</option>
            <option value="5">5 ACH (Severe winter smog)</option>
            <option value="6">6 ACH (Asthma / vulnerable care)</option>
          </select>
          <p className="text-[10px] text-slate-500">Higher ACH filters smog infiltration faster.</p>
        </div>
      </div>

      <PurifierCadrControl
        sliderValue={dimensions.purifierCadrCmh ?? CADR_INPUT_BOUNDS.purifierCadrCmh.min}
        draftValue={draftInputs.purifierCadrCmh}
        errorMessage={fieldErrors.purifierCadrCmh}
        onSliderChange={(val) => updateDimensionFromSlider('purifierCadrCmh', val)}
        onNumberChange={(raw) => updateDimensionFromNumber('purifierCadrCmh', raw)}
        onBlur={() => commitDimensionOnBlur('purifierCadrCmh')}
      />

      <CadrResultsGrid cadrResult={cadrResult} targetAch={dimensions.targetAch} achFillPct={achFillPct} t={t} />
    </section>
  );
};
