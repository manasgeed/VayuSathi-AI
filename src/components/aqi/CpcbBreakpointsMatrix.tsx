// ============================================================
// src/components/aqi/CpcbBreakpointsMatrix.tsx
// Expandable official CPCB NAQI pollutant breakpoint matrix (Oct 2014)
// ============================================================

'use client';

import React, { memo } from 'react';
import { CpcbCategory, PollutantKey } from '@/lib/aqi/types';
import { CPCB_CATEGORIES, POLLUTANT_BREAKPOINTS } from '@/lib/aqi/constants';

interface CpcbBreakpointsMatrixProps {
  categories: CpcbCategory[];
}

function formatBreakpointCell(cat: CpcbCategory, key: PollutantKey): string {
  const bp = POLLUTANT_BREAKPOINTS[key]?.find((b) => b.category === cat);
  return bp ? `${bp.bLow} – ${bp.bHigh}` : '—';
}

/**
 * Renders the 8-pollutant official CPCB NAQI breakpoint matrix and Pb averaging caveats.
 */
export const CpcbBreakpointsMatrix: React.FC<CpcbBreakpointsMatrixProps> = memo(
  function CpcbBreakpointsMatrix({ categories }) {
    const columns: Array<{ key: PollutantKey; header: string }> = [
      { key: 'pm25', header: 'PM2.5 (24h, µg/m³)' },
      { key: 'pm10', header: 'PM10 (24h, µg/m³)' },
      { key: 'no2', header: 'NO2 (24h, µg/m³)' },
      { key: 'so2', header: 'SO2 (24h, µg/m³)' },
      { key: 'co', header: 'CO (8h, mg/m³)' },
      { key: 'o3', header: 'O3 (8h, µg/m³)' },
      { key: 'nh3', header: 'NH3 (24h, µg/m³)' },
      { key: 'pb', header: 'Pb (24h, µg/m³)' },
    ];

    return (
      <div className="mt-6 pt-5 border-t border-[#E8F1F5] overflow-x-auto">
        <div className="text-xs font-extrabold text-[#071B2B] mb-2.5">
          Official Indian National Air Quality Index (NAQI) Breakpoint Matrix (Oct 2014)
        </div>
        <table className="w-full text-xs text-left border-collapse rounded-xl overflow-hidden border border-[#DCE8EE]">
          <thead>
            <tr className="bg-[#071B2B] text-slate-100">
              <th className="p-2.5 border border-[#133549] font-bold">AQI Category (Range)</th>
              {columns.map((col) => (
                <th key={col.key} className="p-2.5 border border-[#133549] font-semibold">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((cat, idx) => {
              const meta = CPCB_CATEGORIES[cat];
              return (
                <tr
                  key={cat}
                  className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#F6FAFC]'} hover:bg-[#ECFDF5]/60 transition-colors tabular-nums`}
                >
                  <td className="p-2.5 border border-[#E2ECF1] font-bold" style={{ color: meta.color }}>
                    {cat} ({meta.range[0]}–{meta.range[1]})
                  </td>
                  {columns.map((col) => (
                    <td key={col.key} className="p-2.5 border border-[#E2ECF1]">
                      {formatBreakpointCell(cat, col.key)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-[11px] text-slate-600 leading-relaxed">
          *CPCB Regulation: Calculation requires minimum 3 monitored pollutants with at least one
          particulate matter (PM2.5 or PM10). Overall AQI is the maximum of all computed sub-indices.
        </p>
        <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
          *Lead (Pb) Averaging Distinction: The Indian National AQI breakpoint table specifies Pb
          using a 24-hour averaging period (µg/m³), separate from India&apos;s CPCB National
          Ambient Air Quality Standard (NAAQS) annual limit of 0.50 µg/m³ (and 24-hour ambient
          standard of 1.0 µg/m³). Pb AQI sub-indices are only computed from valid 24-hour averaged
          concentrations, never instantaneous readings.
        </p>
      </div>
    );
  }
);
