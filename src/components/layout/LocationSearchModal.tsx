'use client';

import React, { useState, useEffect } from 'react';
import { GeocodeLocation, INDIAN_CITY_PRESETS } from '@/lib/geocoding';
import { Translations } from '@/lib/i18n';
import { X, Search, MapPin, Navigation, Loader2 } from 'lucide-react';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: GeocodeLocation;
  onSelectLocation: (loc: GeocodeLocation) => void;
  t: Translations;
}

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
      const data = await res.json();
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
        const gpsLoc: GeocodeLocation = {
          id: `gps-${lat.toFixed(4)}-${lon.toFixed(4)}`,
          name: 'My GPS Location',
          displayName: `Current Device Location (${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E)`,
          country: 'India',
          latitude: lat,
          longitude: lon,
        };
        onSelectLocation(gpsLoc);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.selectLocation}
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.selectLocation}</h2>
            <p className="text-xs text-slate-500">
              Coverage across all Indian states, districts, and pin codes.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t.searchCityOrPin}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shrink-0 flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* GPS Button */}
        <div className="mt-3">
          <button
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            )}
            {t.detectLocation}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-3 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
            {errorMsg}
          </div>
        )}

        {/* Results / Presets */}
        <div className="mt-4">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            {query.trim() ? 'Matching Locations' : 'Major Indian Urban Monitoring Hubs'}
          </div>
          <div className="max-h-60 overflow-y-auto space-y-1.5 divide-y divide-slate-100">
            {results.map((loc) => {
              const coordsUnavailable = loc.coordinatesAvailable === false;
              const isSelected =
                !coordsUnavailable &&
                currentLocation.coordinatesAvailable !== false &&
                Math.abs(loc.latitude - currentLocation.latitude) < 0.001 &&
                Math.abs(loc.longitude - currentLocation.longitude) < 0.001;

              if (coordsUnavailable) {
                return (
                  <div
                    key={loc.id}
                    className="w-full text-left p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{loc.name}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-amber-200 text-amber-900">
                        Coordinates Unavailable
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      Postal locality resolved ({loc.displayName}), but exact coordinates could not be verified. Search a nearby district/city or use GPS instead of substituting unrelated city coordinates.
                    </p>
                  </div>
                );
              }

              return (
                <button
                  key={loc.id}
                  onClick={() => {
                    onSelectLocation(loc);
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 rounded-lg flex items-start gap-2.5 transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-950'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <MapPin
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{loc.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{loc.displayName}</div>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-sm">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
