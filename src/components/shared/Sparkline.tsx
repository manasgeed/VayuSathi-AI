import React, { memo, useId, useState } from 'react';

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
 * Pure inline SVG area trendline with WCAG SC 1.1.1 screen-reader twin description
 * and optional interactive hover point inspection.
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
    return (
      <div className="text-[11px] text-slate-400 italic py-4">Insufficient trend points</div>
    );
  }

  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const latest = values[values.length - 1];
  const span = Math.max(1, maxVal - minVal);
  const padX = 8;
  const padY = 10;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = values.map((v, idx) => {
    const x = padX + (idx / (values.length - 1)) * innerW;
    const y = padY + (1 - (v - minVal) / span) * innerH;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, v };
  });

  // Smooth cubic bezier curve path for crisp meteorological aesthetics
  const buildSmoothPath = (pts: typeof coords) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - 2} L ${coords[0].x} ${height - 2} Z`;
  const lastPt = coords[coords.length - 1];

  const minIdx = values.indexOf(minVal);
  const maxIdx = values.indexOf(maxVal);
  const activeIdx = hoverIdx !== null && coords[hoverIdx] ? hoverIdx : null;

  return (
    <div className="relative select-none" onMouseLeave={() => setHoverIdx(null)}>
      {/* WCAG SC 1.1.1 Twin Textual Representation */}
      <span className="sr-only">
        {label}: values ranging from {minVal} to {maxVal} {unit}, latest value {latest} {unit}.
      </span>

      {/* Interactive Tooltip (rendered only while hovering/focusing a point) */}
      {activeIdx !== null && (
        <div className="pointer-events-none absolute -top-2 right-0 z-10 px-2 py-0.5 rounded-md bg-[#071B2B] text-white text-[10px] font-bold shadow-sm tabular-nums">
          {timeLabels?.[activeIdx] ? `${timeLabels[activeIdx]} · ` : ''}
          {coords[activeIdx].v} {unit}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        role="presentation"
        className="w-full h-20 overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle reference lines */}
        <line
          x1={padX}
          y1={padY}
          x2={width - padX}
          y2={padY}
          stroke="#CBD5E1"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
          strokeWidth="0.8"
        />
        <line
          x1={padX}
          y1={height / 2}
          x2={width - padX}
          y2={height / 2}
          stroke="#CBD5E1"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
          strokeWidth="0.8"
        />
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#CBD5E1"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
          strokeWidth="0.8"
        />

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Peak & Low highlights */}
        {coords[maxIdx] && (
          <circle
            cx={coords[maxIdx].x}
            cy={coords[maxIdx].y}
            r="3"
            fill="#F97316"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        )}
        {coords[minIdx] && minIdx !== maxIdx && (
          <circle
            cx={coords[minIdx].x}
            cy={coords[minIdx].y}
            r="3"
            fill="#14D4BD"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        )}

        {/* Latest value marker */}
        <circle cx={lastPt.x} cy={lastPt.y} r="3.5" fill={color} stroke="#ffffff" strokeWidth="1.5" />

        {/* Active hover guideline + point */}
        {activeIdx !== null && (
          <>
            <line
              x1={coords[activeIdx].x}
              y1={4}
              x2={coords[activeIdx].x}
              y2={height - 2}
              stroke="#0D2838"
              strokeOpacity="0.3"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
            <circle
              cx={coords[activeIdx].x}
              cy={coords[activeIdx].y}
              r="4.5"
              fill="#071B2B"
              stroke="#14D4BD"
              strokeWidth="1.8"
            />
          </>
        )}

        {/* Interactive invisible hit targets */}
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
