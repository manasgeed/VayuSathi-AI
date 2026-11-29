// ============================================================
// src/components/indoor/CadrBoundField.tsx
// Synchronized bounded numeric input and slider control with inline role=alert
// ============================================================

'use client';

import React, { memo } from 'react';

interface CadrBoundFieldProps {
  id: string;
  errorId: string;
  sliderLabel: string;
  label: string;
  min: number;
  max: number;
  value: number;
  draftValue: string;
  errorMessage?: string;
  onNumberChange: (raw: string) => void;
  onBlur: () => void;
  onSliderChange: (value: number) => void;
}

/**
 * Reusable synchronized numeric input and range slider field with accessible validation alerts.
 */
export const CadrBoundField: React.FC<CadrBoundFieldProps> = memo(function CadrBoundField({
  id,
  errorId,
  sliderLabel,
  label,
  min,
  max,
  value,
  draftValue,
  errorMessage,
  onNumberChange,
  onBlur,
  onSliderChange,
}) {
  return (
    <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
      <div className="flex items-center justify-between gap-1">
        <label htmlFor={id} className="block text-xs font-bold text-[#071B2B]">
          {label}
        </label>
        <span className="text-[10px] font-medium text-slate-400">
          {min}–{max} ft
        </span>
      </div>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step="1"
        value={draftValue}
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
        onChange={(e) => onNumberChange(e.target.value)}
        onBlur={onBlur}
        className={`atmo-input tabular-nums ${
          errorMessage ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''
        }`}
      />
      <input
        type="range"
        aria-label={sliderLabel}
        min={min}
        max={max}
        step="1"
        value={value}
        onChange={(e) => onSliderChange(parseFloat(e.target.value))}
        className="w-full h-1.5 accent-[#10B981] cursor-pointer"
      />
      {errorMessage && (
        <p id={errorId} role="alert" className="text-[11px] font-semibold text-red-700 leading-tight">
          {errorMessage}
        </p>
      )}
    </div>
  );
});
