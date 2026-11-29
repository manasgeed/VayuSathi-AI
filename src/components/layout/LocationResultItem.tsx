// ============================================================
// src/components/layout/LocationResultItem.tsx
// Single geocoding result item showing coordinate availability status
// ============================================================

'use client';

import React, { memo } from 'react';
import { GeocodeLocation } from '@/lib/geocoding';
import { CheckCircle2, MapPin } from 'lucide-react';

interface LocationResultItemProps {
  loc: GeocodeLocation;
  currentLocation: GeocodeLocation;
  onSelect: (loc: GeocodeLocation) => void;
}

/**
 * Displays a single selectable Indian city or PIN locality result inside LocationSearchModal.
 */
export const LocationResultItem: React.FC<LocationResultItemProps> = memo(function LocationResultItem({
  loc,
  currentLocation,
  onSelect,
}) {
  if (loc.coordinatesAvailable === false) {
    return (
      <div className="w-full text-left p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold">{loc.name}</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
            Coordinates Unavailable
          </span>
        </div>
        <p className="text-[11px] text-amber-800 leading-relaxed">
          Postal locality resolved ({loc.displayName}), but exact coordinates could not be verified. Search a nearby
          district/city or use GPS instead of substituting unrelated city coordinates.
        </p>
      </div>
    );
  }

  const isSelected =
    currentLocation.coordinatesAvailable !== false &&
    Math.abs(loc.latitude - currentLocation.latitude) < 0.001 &&
    Math.abs(loc.longitude - currentLocation.longitude) < 0.001;

  return (
    <button
      type="button"
      onClick={() => onSelect(loc)}
      className={`w-full text-left p-3 rounded-xl border flex items-start gap-2.5 transition-all ${
        isSelected
          ? 'bg-[#ECFDF5] border-[#10B981] text-[#071B2B] ring-1 ring-[#14D4BD]/40'
          : 'bg-[#F8FBFD] border-[#E2ECF1] hover:bg-white hover:border-[#9EC0CF] text-slate-700'
      }`}
    >
      <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-[#10B981]' : 'text-slate-400'}`} />
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-[#071B2B] truncate">{loc.name}</div>
        <div className="text-[11px] text-slate-500 truncate">{loc.displayName}</div>
      </div>
      {isSelected && (
        <span className="inline-flex items-center gap-1 text-[10px] bg-[#059669] text-white font-bold px-2 py-0.5 rounded-full shrink-0">
          <CheckCircle2 className="w-3 h-3" />
          Active
        </span>
      )}
    </button>
  );
});
