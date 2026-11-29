// ============================================================
// src/components/indoor/PurifierCadrControl.tsx
// Bounded commercial air purifier CADR input and slider control
// ============================================================

'use client';

import React, { memo } from 'react';
import { CADR_INPUT_BOUNDS } from '@/lib/calculators/cadr';
import { Fan } from 'lucide-react';

interface PurifierCadrControlProps {
  sliderValue: number;
  draftValue: string;
  errorMessage?: string;
  onSliderChange: (value: number) => void;
  onNumberChange: (raw: string) => void;
  onBlur: () => void;
}

/**
 * Synchronized slider and bounded numeric input for testing an existing air purifier's CADR.
 */
export const PurifierCadrControl: React.FC<PurifierCadrControlProps> = memo(
  function PurifierCadrControl({
    sliderValue,
    draftValue,
    errorMessage,
    onSliderChange,
    onNumberChange,
    onBlur,
  }) {
    return (
      <div className="mt-4 p-4 rounded-xl bg-[#071B2B]/[0.03] border border-[#DCE8EE] space-y-2 text-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#071B2B] text-[#14D4BD]">
              <Fan className="w-4 h-4" />
            </div>
            <div>
              <label htmlFor="purifier-cadr-input" className="font-bold text-[#071B2B] block">
                Test Existing / Prospective Air Purifier CADR:
              </label>
              <span className="text-[11px] text-slate-500">
                Compare purifier rating ({CADR_INPUT_BOUNDS.purifierCadrCmh.min}–
                {CADR_INPUT_BOUNDS.purifierCadrCmh.max} m³/h) against room requirement
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="range"
              aria-label="Purifier CADR slider"
              min={CADR_INPUT_BOUNDS.purifierCadrCmh.min}
              max={CADR_INPUT_BOUNDS.purifierCadrCmh.max}
              step="10"
              value={sliderValue}
              onChange={(e) => onSliderChange(parseFloat(e.target.value))}
              className="w-32 sm:w-40 h-1.5 accent-[#14D4BD] cursor-pointer"
            />
            <div className="flex items-center gap-2">
              <input
                id="purifier-cadr-input"
                type="number"
                min={CADR_INPUT_BOUNDS.purifierCadrCmh.min}
                max={CADR_INPUT_BOUNDS.purifierCadrCmh.max}
                step="10"
                placeholder="e.g. 280"
                value={draftValue}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? 'purifier-cadr-error' : undefined}
                onChange={(e) => onNumberChange(e.target.value)}
                onBlur={onBlur}
                className={`w-24 text-xs font-bold border rounded-xl px-3 py-2 bg-white tabular-nums focus:outline-none focus:ring-2 ${
                  errorMessage
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-[#C8DBE4] focus:border-[#10B981] focus:ring-[#10B981]/20'
                }`}
              />
              <span className="text-slate-600 font-semibold">m³/h CADR</span>
            </div>
          </div>
        </div>
        {errorMessage && (
          <p id="purifier-cadr-error" role="alert" className="text-[11px] font-semibold text-red-700 md:text-right">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }
);
