'use client';

import React, { useState, useEffect } from 'react';
import { HouseholdProfile, CommuteMode } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { X, Save, RotateCcw, Home, Users, Navigation2 } from 'lucide-react';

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071B2B]/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.householdProfile}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#DCE8EE]"
      >
        {/* Dark Atmospheric Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex items-center justify-between border-b border-cyan-500/20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-[#14D4BD]/15 text-[#14D4BD] shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                {t.householdProfile}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Personalize air quality guidance for your family members, commute, and home.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close household profile modal"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
          {/* Scrollable Form Content */}
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
            {/* Section 1: Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5">
                  Household / Family Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="atmo-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5">
                  Total Family Members
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={form.memberCount}
                  onChange={(e) => setForm({ ...form, memberCount: parseInt(e.target.value) || 1 })}
                  className="atmo-input tabular-nums"
                  required
                />
              </div>
            </div>

            {/* Section 2: Vulnerable Groups */}
            <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE] space-y-3.5">
              <h3 className="text-[11px] font-extrabold text-[#0D2838] uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#10B981]" />
                Family Vulnerability Profile
              </h3>

              {/* Children */}
              <div className="p-3 rounded-xl bg-white border border-[#E2ECF1] space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#071B2B]">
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
                    className="w-4 h-4 rounded text-[#10B981] accent-[#10B981]"
                  />
                  Children residing in household (Ages ≤ 14)
                </label>
                {form.hasChildren && (
                  <div className="ml-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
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
                        className="accent-[#10B981]"
                      />
                      Daily morning school commute
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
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
                        className="accent-[#10B981]"
                      />
                      Plays evening outdoor sports
                    </label>
                  </div>
                )}
              </div>

              {/* Elderly */}
              <div className="p-3 rounded-xl bg-white border border-[#E2ECF1] space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#071B2B]">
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
                    className="w-4 h-4 rounded text-[#10B981] accent-[#10B981]"
                  />
                  Elderly family members (Ages ≥ 60)
                </label>
                {form.hasElderly && (
                  <div className="ml-6 text-xs text-slate-600 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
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
                        className="accent-[#10B981]"
                      />
                      Habitual morning park/temple walk
                    </label>
                  </div>
                )}
              </div>

              {/* Respiratory Sensitivity */}
              <div className="p-3 rounded-xl bg-white border border-[#E2ECF1] space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#071B2B]">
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
                    className="w-4 h-4 rounded text-[#10B981] accent-[#10B981]"
                  />
                  Respiratory or Cardiac Sensitivity (Asthma, COPD, Dust Allergies)
                </label>
                {form.hasRespiratorySensitivity && (
                  <div className="ml-6 text-xs text-slate-600 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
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
                        className="accent-[#10B981]"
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
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5 flex items-center gap-1.5">
                  <Navigation2 className="w-3.5 h-3.5 text-[#10B981]" />
                  Primary Daily Commute Mode
                </label>
                <select
                  value={form.commuteMode}
                  onChange={(e) => setForm({ ...form, commuteMode: e.target.value as CommuteMode })}
                  className="atmo-input"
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
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5">
                  One-Way Commute Distance (km)
                </label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  value={form.commuteDistanceKm}
                  onChange={(e) =>
                    setForm({ ...form, commuteDistanceKm: parseFloat(e.target.value) || 0 })
                  }
                  className="atmo-input tabular-nums"
                />
              </div>
            </div>

            {/* Section 4: Home Characteristics */}
            <div className="p-4 bg-[#F6FAFC] rounded-xl border border-[#DCE8EE] space-y-3">
              <h3 className="text-[11px] font-extrabold text-[#0D2838] uppercase tracking-wider flex items-center gap-1.5">
                <Home className="w-4 h-4 text-[#10B981]" />
                Home & Indoor Filtration
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2 text-slate-700 font-medium p-2.5 rounded-lg bg-white border border-[#E2ECF1] cursor-pointer">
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
                    className="accent-[#10B981]"
                  />
                  Within 100m of busy road / arterial highway
                </label>
                <label className="flex items-center gap-2 text-slate-700 font-medium p-2.5 rounded-lg bg-white border border-[#E2ECF1] cursor-pointer">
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
                    className="accent-[#10B981]"
                  />
                  HEPA Air Purifier currently in home
                </label>
              </div>
            </div>
          </div>

          {/* Sticky Modal Footer Actions */}
          <div className="px-5 sm:px-6 py-4 bg-[#F8FBFD] border-t border-[#DCE8EE] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                onClose();
              }}
              className="atmo-btn-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Defaults
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="atmo-btn-primary px-5">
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
