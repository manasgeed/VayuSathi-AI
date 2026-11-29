// ============================================================
// src/components/layout/LocationSearchModal.tsx
// Interactive city, GPS, and Indian PIN code location picker dialog
// ============================================================

'use client';

import React, { useEffect, useState } from 'react';
import { GeocodeLocation, INDIAN_CITY_PRESETS } from '@/lib/geocoding';
import { Translations } from '@/lib/i18n';
import { Loader2, MapPin, Navigation, Search, X } from 'lucide-react';
import { LocationResultItem } from './LocationResultItem';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: GeocodeLocation;
  onSelectLocation: (loc: GeocodeLocation) => void;
  t: Translations;
}

/**
 * Dialog modal for selecting Indian cities, 6-digit PIN codes, or browser GPS coordinates.
 */
export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  onSelectLocation,
  t,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [results, setResults] = useState<GeocodeLocation[]>(INDIAN_CITY_PRESETS);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(INDIAN_CITY_PRESETS);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
      const data = (await res.json()) as { results?: GeocodeLocation[] };
      if (data.results && data.results.length > 0) {
        setResults(data.results);
      } else {
        setErrorMsg('No matching Indian localities or PIN codes found. Try city or state.');
      }
    } catch {
      setErrorMsg('Search request failed. Please check network.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        onSelectLocation({
          id: `gps-${lat.toFixed(4)}-${lon.toFixed(4)}`,
          name: 'My GPS Location',
          displayName: `Current Device Location (${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E)`,
          country: 'India',
          latitude: lat,
          longitude: lon,
        });
        onClose();
      },
      (err) => {
        setGpsLoading(false);
        setErrorMsg(`Location permission denied or unavailable: ${err.message}`);
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071B2B]/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.selectLocation}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#DCE8EE]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex items-center justify-between border-b border-cyan-500/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#14D4BD]/15 text-[#14D4BD] shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold tracking-tight truncate">{t.selectLocation}</h2>
              <p className="text-[11px] text-slate-300 truncate">
                Coverage across all Indian states, districts, and 6-digit PIN codes.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close location modal"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t.searchCityOrPin}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="atmo-input pl-10 pr-3 py-2.5 text-xs sm:text-sm"
                autoFocus
              />
            </div>
            <button type="submit" disabled={loading} className="atmo-btn-primary px-4 shrink-0">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
            </button>
          </form>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5]/70 border border-[#10B981]/30 rounded-xl transition-colors disabled:opacity-60"
          >
            {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5 text-[#10B981]" />}
            {t.detectLocation}
          </button>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">
              {query.trim() ? 'Matching Locations' : 'Major Indian Urban Monitoring Hubs'}
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              {results.map((loc) => (
                <LocationResultItem
                  key={loc.id}
                  loc={loc}
                  currentLocation={currentLocation}
                  onSelect={(chosen) => {
                    onSelectLocation(chosen);
                    onClose();
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
