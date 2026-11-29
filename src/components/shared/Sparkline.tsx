// ============================================================
// src/components/shared/Sparkline.tsx
// Pure inline SVG area trendline with WCAG SC 1.1.1 screen-reader twin
// ============================================================

import React, { memo, useId, useState } from 'react';
import { computeSparklineGeometry } from './sparklineGeometry';

interface SparklineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  label: string;
  unit?: string;
  timeLabels?: string[];
}

/**
 * Renders an inline SVG trend chart paired with hidden accessible screen-reader statistics.
 */
export const Sparkline: React.FC<SparklineProps> = memo(function Sparkline({
  values,
  color = '#10B981',
  width = 280,
  height = 76,
  label,
  unit = 'µg/m³',
  timeLabels,
}) {
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!values || values.length < 2) {
    return <div className="text-[11px] text-slate-400 italic py-4">Insufficient trend points</div>;
  }

  const padX = 8;
  const padY = 10;
  const geom = computeSparklineGeometry(values, width, height, padX, padY);
  const { coords, minVal, maxVal, latest, minIdx, maxIdx, innerW, linePath, areaPath } = geom;
  const lastPt = coords[coords.length - 1];
  const activeIdx = hoverIdx !== null && coords[hoverIdx] ? hoverIdx : null;
  const guideYList = [padY, height / 2, height - padY];

  return (
    <div className="relative select-none" onMouseLeave={() => setHoverIdx(null)}>
      <span className="sr-only">
        {label}: values ranging from {minVal} to {maxVal} {unit}, latest value {latest} {unit}.
      </span>

      {activeIdx !== null && (
        <div className="pointer-events-none absolute -top-2 right-0 z-10 px-2 py-0.5 rounded-md bg-[#071B2B] text-white text-[10px] font-bold shadow-sm tabular-nums">
          {timeLabels?.[activeIdx] ? `${timeLabels[activeIdx]} · ` : ''}
          {coords[activeIdx].v} {unit}
        </div>
      )}

      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" role="presentation" className="w-full h-20 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {guideYList.map((y) => (
          <line key={y} x1={padX} y1={y} x2={width - padX} y2={y} stroke="#CBD5E1" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="0.8" />
        ))}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />

        {coords[maxIdx] && <circle cx={coords[maxIdx].x} cy={coords[maxIdx].y} r="3" fill="#F97316" stroke="#ffffff" strokeWidth="1.2" />}
        {coords[minIdx] && minIdx !== maxIdx && (
          <circle cx={coords[minIdx].x} cy={coords[minIdx].y} r="3" fill="#14D4BD" stroke="#ffffff" strokeWidth="1.2" />
        )}
        <circle cx={lastPt.x} cy={lastPt.y} r="3.5" fill={color} stroke="#ffffff" strokeWidth="1.5" />

        {activeIdx !== null && (
          <>
            <line x1={coords[activeIdx].x} y1={4} x2={coords[activeIdx].x} y2={height - 2} stroke="#0D2838" strokeOpacity="0.3" strokeDasharray="2 2" strokeWidth="1" />
            <circle cx={coords[activeIdx].x} cy={coords[activeIdx].y} r="4.5" fill="#071B2B" stroke="#14D4BD" strokeWidth="1.8" />
          </>
        )}

        {coords.map((pt, idx) => (
          <rect
            key={idx}
            x={pt.x - innerW / Math.max(1, coords.length) / 2}
            y={0}
            width={innerW / Math.max(1, coords.length)}
            height={height}
            fill="transparent"
            onMouseEnter={() => setHoverIdx(idx)}
          />
        ))}
      </svg>
    </div>
  );
});
