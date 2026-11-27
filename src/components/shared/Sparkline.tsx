import React, { memo } from 'react';

interface SparklineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  label: string;
  unit?: string;
}

/**
 * Pure inline SVG sparkline with WCAG SC 1.1.1 screen-reader twin description.
 * Zero external charting libraries required.
 */
export const Sparkline: React.FC<SparklineProps> = memo(function Sparkline({
  values,
  color = '#059669',
  width = 240,
  height = 56,
  label,
  unit = 'µg/m³',
}) {
  if (!values || values.length < 2) {
    return (
      <div className="text-[11px] text-slate-400 italic">Insufficient trend points</div>
    );
  }

  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const latest = values[values.length - 1];
  const span = Math.max(1, maxVal - minVal);
  const padX = 6;
  const padY = 8;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = values.map((v, idx) => {
    const x = padX + (idx / (values.length - 1)) * innerW;
    const y = padY + (1 - (v - minVal) / span) * innerH;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - 2} L ${coords[0].x} ${height - 2} Z`;
  const lastPt = coords[coords.length - 1];

  return (
    <div className="relative">
      {/* WCAG SC 1.1.1 Twin Textual Representation */}
      <span className="sr-only">
        {label}: values ranging from {minVal} to {maxVal} {unit}, latest value {latest} {unit}.
      </span>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        role="presentation"
        className="w-full h-14 overflow-visible"
      >
        <path d={areaPath} fill={color} fillOpacity="0.12" />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={lastPt.x} cy={lastPt.y} r="3.5" fill={color} stroke="#ffffff" strokeWidth="1.5" />
      </svg>
    </div>
  );
});
