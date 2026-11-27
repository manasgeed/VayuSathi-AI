'use client';

import React, { useState, useEffect } from 'react';
import { HouseholdProfile, CommuteMode } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { X, Save, RotateCcw, Home, Users } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: HouseholdProfile;
  onSaveProfile: (updated: HouseholdProfile) => void;
  onResetDefault: () => void;
  t: Translations;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile,
  onResetDefault,
  t,
}) => {
  const [form, setForm] = useState<HouseholdProfile>({ ...currentProfile });

  useEffect(() => {
    if (isOpen) {
      setForm({ ...currentProfile });
    }
  }, [isOpen, currentProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      isCustomProfile: true,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.householdProfile}
        className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 my-8"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t.householdProfile}</h2>
            <p className="text-xs text-slate-500">
              Personalize recommendations for your family members, schedule, and home environment.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Section 1: Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Household / Family Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Family Members
              </label>
              <input
                type="number"
                min="1"
                max="15"
                value={form.memberCount}
                onChange={(e) => setForm({ ...form, memberCount: parseInt(e.target.value) || 1 })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          {/* Section 2: Vulnerable Groups */}
          <div className="p-4 bg-slate-50 rounded-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600" />
              Family Vulnerability Profile
            </h3>

            {/* Children */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={form.hasChildren}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hasChildren: e.target.checked,
                      childrenDetails: e.target.checked
                        ? { count: 1, hasSchoolCommute: true, playsOutdoorSports: true }
                        : undefined,
                    })
                  }
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                Children residing in household (Ages ≤ 14)
              </label>
              {form.hasChildren && (
                <div className="ml-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.childrenDetails?.hasSchoolCommute ?? true}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          childrenDetails: {
                            ...form.childrenDetails!,
                            hasSchoolCommute: e.target.checked,
                          },
                        })
                      }
                    />
                    Daily morning school commute
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.childrenDetails?.playsOutdoorSports ?? true}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          childrenDetails: {
                            ...form.childrenDetails!,
                            playsOutdoorSports: e.target.checked,
                          },
                        })
                      }
                    />
                    Plays evening outdoor sports
                  </label>
                </div>
              )}
            </div>

            {/* Elderly */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={form.hasElderly}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hasElderly: e.target.checked,
                      elderlyDetails: e.target.checked
                        ? { count: 1, takesMorningWalk: true }
                        : undefined,
                    })
                  }
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                Elderly family members (Ages ≥ 60)
              </label>
              {form.hasElderly && (
                <div className="ml-6 text-xs text-slate-600">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.elderlyDetails?.takesMorningWalk ?? true}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          elderlyDetails: {
                            ...form.elderlyDetails!,
                            takesMorningWalk: e.target.checked,
                          },
                        })
                      }
                    />
                    Habitual morning park/temple walk
                  </label>
                </div>
              )}
            </div>

            {/* Respiratory Sensitivity */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={form.hasRespiratorySensitivity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hasRespiratorySensitivity: e.target.checked,
                      sensitivityDetails: e.target.checked
                        ? { conditions: ['asthma', 'dustAllergy'], prefersCautiousGuidance: true }
                        : undefined,
                    })
                  }
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                Respiratory or Cardiac Sensitivity (Asthma, COPD, Dust Allergies)
              </label>
              {form.hasRespiratorySensitivity && (
                <div className="ml-6 text-xs text-slate-600">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.sensitivityDetails?.prefersCautiousGuidance ?? true}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          sensitivityDetails: {
                            ...form.sensitivityDetails!,
                            prefersCautiousGuidance: e.target.checked,
                          },
                        })
                      }
                    />
                    Apply extra-cautious threshold advisories
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Commute Routine */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Daily Commute Mode
              </label>
              <select
                value={form.commuteMode}
                onChange={(e) => setForm({ ...form, commuteMode: e.target.value as CommuteMode })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="twoWheeler">Two-Wheeler / Motorcycle (Highest PM2.5 exposure)</option>
                <option value="bus">Public Bus (Medium exposure)</option>
                <option value="metro">Metro / Local Train (Low road exposure)</option>
                <option value="car">Personal Car (AC recirculate)</option>
                <option value="carpool">Shared Cab / Carpool</option>
                <option value="walkCycle">Walk / Bicycle</option>
                <option value="wfh">Work from Home / Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                One-Way Commute Distance (km)
              </label>
              <input
                type="number"
                min="0"
                max="80"
                value={form.commuteDistanceKm}
                onChange={(e) => setForm({ ...form, commuteDistanceKm: parseFloat(e.target.value) || 0 })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Section 4: Home Characteristics */}
          <div className="p-4 bg-slate-50 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Home className="w-4 h-4 text-emerald-600" />
              Home & Indoor Filtration
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={form.homeCharacteristics.nearTrafficCorridor}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      homeCharacteristics: {
                        ...form.homeCharacteristics,
                        nearTrafficCorridor: e.target.checked,
                      },
                    })
                  }
                />
                Within 100m of busy road / arterial highway
              </label>
              <label className="flex items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={form.homeCharacteristics.hasAirPurifier}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      homeCharacteristics: {
                        ...form.homeCharacteristics,
                        hasAirPurifier: e.target.checked,
                      },
                    })
                  }
                />
                HEPA Air Purifier currently in home
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                onClose();
              }}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Defaults
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                Save Preferences
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
