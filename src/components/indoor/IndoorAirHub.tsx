'use client';

import React, { useState } from 'react';
import {
  calculateRoomCadr,
  RoomDimensions,
  CADR_INPUT_BOUNDS,
} from '@/lib/calculators/cadr';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { Translations, Language } from '@/lib/i18n';
import {
  Fan,
  Calculator,
  DoorOpen,
  DoorClosed,
  AlertOctagon,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Flame,
  Leaf,
  Box,
} from 'lucide-react';

interface IndoorAirHubProps {
  aqData: AirQualityData;
  lang: Language;
  t: Translations;
}

type BoundedNumericField = 'lengthFt' | 'widthFt' | 'heightFt' | 'purifierCadrCmh';

interface DraftInputs {
  lengthFt: string;
  widthFt: string;
  heightFt: string;
  purifierCadrCmh: string;
}

type FieldErrors = Partial<Record<BoundedNumericField, string>>;

export const IndoorAirHub: React.FC<IndoorAirHubProps> = ({ aqData, lang: _lang, t }) => {
  const [dimensions, setDimensions] = useState<RoomDimensions>({
    lengthFt: 14,
    widthFt: 12,
    heightFt: 10,
    targetAch: 4,
    purifierCadrCmh: 280,
  });

  const [draftInputs, setDraftInputs] = useState<DraftInputs>({
    lengthFt: '14',
    widthFt: '12',
    heightFt: '10',
    purifierCadrCmh: '280',
  });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const updateDimensionFromNumber = (field: BoundedNumericField, raw: string) => {
    setDraftInputs((prev) => ({ ...prev, [field]: raw }));

    const bounds = CADR_INPUT_BOUNDS[field];
    const unitLabel = field === 'purifierCadrCmh' ? 'm³/h' : 'ft';
    const trimmed = raw.trim();

    if (trimmed === '') {
      if (field === 'purifierCadrCmh') {
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
        setDimensions((prev) => ({ ...prev, purifierCadrCmh: undefined }));
      } else {
        setFieldErrors((prev) => ({
          ...prev,
          [field]: `Enter ${bounds.min}–${bounds.max} ${unitLabel}.`,
        }));
      }
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Enter a valid number (${bounds.min}–${bounds.max} ${unitLabel}).`,
      }));
      return;
    }

    if (parsed < bounds.min) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Min is ${bounds.min} ${unitLabel} (clamped to ${bounds.min}).`,
      }));
      setDimensions((prev) => ({ ...prev, [field]: bounds.min }));
      return;
    }

    if (parsed > bounds.max) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: `Max is ${bounds.max} ${unitLabel} (clamped to ${bounds.max}).`,
      }));
      setDimensions((prev) => ({ ...prev, [field]: bounds.max }));
      return;
    }

    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setDimensions((prev) => ({ ...prev, [field]: parsed }));
  };

  const commitDimensionOnBlur = (field: BoundedNumericField) => {
    setDraftInputs((prev) => ({
      ...prev,
      [field]:
        field === 'purifierCadrCmh'
          ? dimensions.purifierCadrCmh !== undefined
            ? String(dimensions.purifierCadrCmh)
            : ''
          : String(dimensions[field]),
    }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateDimensionFromSlider = (field: BoundedNumericField, value: number) => {
    const bounds = CADR_INPUT_BOUNDS[field];
    const clamped = Math.max(bounds.min, Math.min(bounds.max, value));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setDimensions((prev) => ({ ...prev, [field]: clamped }));
    setDraftInputs((prev) => ({ ...prev, [field]: String(clamped) }));
  };

  const cadrResult = calculateRoomCadr(dimensions);
  const safeMetric = extractSafeAqiMetric(aqData);
  const outdoorAqi = safeMetric.aqi;
  const outdoorCategory = safeMetric.category;

  // Window opening decision based on verified outdoor telemetry (never fake 100/Good defaults)
  const getWindowAdvice = () => {
    if (!safeMetric.isAvailable || outdoorAqi === null || outdoorCategory === null) {
      return {
        allowed: false,
        status: 'Telemetry Unavailable — Exercise Caution',
        badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
        icon: AlertOctagon,
        recommendation:
          'Outdoor air quality measurements could not be verified for this location. Do NOT assume outdoor air is clean. Keep windows closed if haze, smoke, or road dust is visible, and check official CPCB feeds before ventilating.',
        bestHours: 'Verify current readings on official CPCB Sameer app before opening windows.',
      };
    }

    if (aqData.freshnessStatus === 'stale') {
      return {
        allowed: false,
        status: 'Stale Reading — Verify Before Opening',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: AlertOctagon,
        recommendation: `Latest recorded index is ${outdoorAqi} (${outdoorCategory}), but telemetry is stale. Inspect visible local haze and refresh data before leaving windows open for cross-ventilation.`,
        bestHours: 'Wait for a fresh reading or keep windows latched during morning/evening rush.',
      };
    }

    if (outdoorAqi <= 100) {
      return {
        allowed: true,
        status: 'Safe for Natural Ventilation',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        icon: DoorOpen,
        recommendation:
          'Open opposing windows for 20 to 30 minutes to create a fresh cross-breeze. Outdoor particulate load is within low-risk bounds to flush indoor CO2 and moisture.',
        bestHours: 'Anytime between 09:00 AM and 05:00 PM away from roadside traffic plumes.',
      };
    } else if (outdoorAqi <= 200) {
      return {
        allowed: true,
        status: 'Limited / Cautionary Ventilation',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: DoorOpen,
        recommendation:
          'Limit window opening to a single 15-minute window around 12:30 PM to 03:00 PM when afternoon daytime mixing peaks. Close windows afterward and run indoor filtration if available.',
        bestHours: '12:30 PM to 03:00 PM only. Avoid morning and evening traffic/inversion hours.',
      };
    } else {
      return {
        allowed: false,
        status: 'Keep All Windows Sealed',
        badgeColor: 'bg-red-100 text-red-800 border-red-300',
        icon: DoorClosed,
        recommendation:
          'Outdoor air is severely polluted. Open windows allow fine particulates to infiltrate rapidly indoors. Keep windows tightly latched and rely on mechanical indoor filtration.',
        bestHours: 'Do not ventilate continuously with outdoor air while elevated smog persists.',
      };
    }
  };

  const windowAdvice = getWindowAdvice();
  const WindowIcon = windowAdvice.icon;

  const achFillPct =
    cadrResult.achievedAch !== undefined
      ? Math.max(4, Math.min(100, Math.round((cadrResult.achievedAch / dimensions.targetAch) * 100)))
      : 0;

  return (
    <div className="space-y-6">
      {/* Section 1: CADR Room Calculator */}
      <section aria-label="CADR Room Calculator" className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">
                {t.indoor.roomCalculator}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Deterministic room volume and clean air delivery rate (CADR) requirements.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold bg-[#F1F7F9] border border-[#DCE8EE] px-3 py-1.5 rounded-lg text-[#0D2838] self-start sm:self-auto">
            ANSI / AHAM AC-1 Formula
          </span>
        </div>

        {/* Inputs + Synchronized Sliders */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Length */}
          <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="cadr-length-input" className="block text-xs font-bold text-[#071B2B]">
                {t.indoor.roomLength}
              </label>
              <span className="text-[10px] font-medium text-slate-400">
                {CADR_INPUT_BOUNDS.lengthFt.min}–{CADR_INPUT_BOUNDS.lengthFt.max} ft
              </span>
            </div>
            <input
              id="cadr-length-input"
              type="number"
              min={CADR_INPUT_BOUNDS.lengthFt.min}
              max={CADR_INPUT_BOUNDS.lengthFt.max}
              step="1"
              value={draftInputs.lengthFt}
              aria-invalid={Boolean(fieldErrors.lengthFt)}
              aria-describedby={fieldErrors.lengthFt ? 'cadr-length-error' : undefined}
              onChange={(e) => updateDimensionFromNumber('lengthFt', e.target.value)}
              onBlur={() => commitDimensionOnBlur('lengthFt')}
              className={`atmo-input tabular-nums ${
                fieldErrors.lengthFt ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''
              }`}
            />
            <input
              type="range"
              aria-label="Room length slider"
              min={CADR_INPUT_BOUNDS.lengthFt.min}
              max={CADR_INPUT_BOUNDS.lengthFt.max}
              step="1"
              value={dimensions.lengthFt}
              onChange={(e) => updateDimensionFromSlider('lengthFt', parseFloat(e.target.value))}
              className="w-full h-1.5 accent-[#10B981] cursor-pointer"
            />
            {fieldErrors.lengthFt && (
              <p
                id="cadr-length-error"
                role="alert"
                className="text-[11px] font-semibold text-red-700 leading-tight"
              >
                {fieldErrors.lengthFt}
              </p>
            )}
          </div>

          {/* Width */}
          <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="cadr-width-input" className="block text-xs font-bold text-[#071B2B]">
                {t.indoor.roomWidth}
              </label>
              <span className="text-[10px] font-medium text-slate-400">
                {CADR_INPUT_BOUNDS.widthFt.min}–{CADR_INPUT_BOUNDS.widthFt.max} ft
              </span>
            </div>
            <input
              id="cadr-width-input"
              type="number"
              min={CADR_INPUT_BOUNDS.widthFt.min}
              max={CADR_INPUT_BOUNDS.widthFt.max}
              step="1"
              value={draftInputs.widthFt}
              aria-invalid={Boolean(fieldErrors.widthFt)}
              aria-describedby={fieldErrors.widthFt ? 'cadr-width-error' : undefined}
              onChange={(e) => updateDimensionFromNumber('widthFt', e.target.value)}
              onBlur={() => commitDimensionOnBlur('widthFt')}
              className={`atmo-input tabular-nums ${
                fieldErrors.widthFt ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''
              }`}
            />
            <input
              type="range"
              aria-label="Room width slider"
              min={CADR_INPUT_BOUNDS.widthFt.min}
              max={CADR_INPUT_BOUNDS.widthFt.max}
              step="1"
              value={dimensions.widthFt}
              onChange={(e) => updateDimensionFromSlider('widthFt', parseFloat(e.target.value))}
              className="w-full h-1.5 accent-[#10B981] cursor-pointer"
            />
            {fieldErrors.widthFt && (
              <p
                id="cadr-width-error"
                role="alert"
                className="text-[11px] font-semibold text-red-700 leading-tight"
              >
                {fieldErrors.widthFt}
              </p>
            )}
          </div>

          {/* Height */}
          <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="cadr-height-input" className="block text-xs font-bold text-[#071B2B]">
                {t.indoor.ceilingHeight}
              </label>
              <span className="text-[10px] font-medium text-slate-400">
                {CADR_INPUT_BOUNDS.heightFt.min}–{CADR_INPUT_BOUNDS.heightFt.max} ft
              </span>
            </div>
            <input
              id="cadr-height-input"
              type="number"
              min={CADR_INPUT_BOUNDS.heightFt.min}
              max={CADR_INPUT_BOUNDS.heightFt.max}
              step="1"
              value={draftInputs.heightFt}
              aria-invalid={Boolean(fieldErrors.heightFt)}
              aria-describedby={fieldErrors.heightFt ? 'cadr-height-error' : undefined}
              onChange={(e) => updateDimensionFromNumber('heightFt', e.target.value)}
              onBlur={() => commitDimensionOnBlur('heightFt')}
              className={`atmo-input tabular-nums ${
                fieldErrors.heightFt ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''
              }`}
            />
            <input
              type="range"
              aria-label="Ceiling height slider"
              min={CADR_INPUT_BOUNDS.heightFt.min}
              max={CADR_INPUT_BOUNDS.heightFt.max}
              step="1"
              value={dimensions.heightFt}
              onChange={(e) => updateDimensionFromSlider('heightFt', parseFloat(e.target.value))}
              className="w-full h-1.5 accent-[#10B981] cursor-pointer"
            />
            {fieldErrors.heightFt && (
              <p
                id="cadr-height-error"
                role="alert"
                className="text-[11px] font-semibold text-red-700 leading-tight"
              >
                {fieldErrors.heightFt}
              </p>
            )}
          </div>

          {/* Target ACH */}
          <div className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <label htmlFor="cadr-ach-select" className="block text-xs font-bold text-[#071B2B]">
              {t.indoor.targetAch}
            </label>
            <select
              id="cadr-ach-select"
              value={dimensions.targetAch}
              onChange={(e) =>
                setDimensions({ ...dimensions, targetAch: parseInt(e.target.value) || 4 })
              }
              className="atmo-input"
            >
              <option value="3">3 ACH (Normal air / bedroom)</option>
              <option value="4">4 ACH (Recommended standard)</option>
              <option value="5">5 ACH (Severe winter smog)</option>
              <option value="6">6 ACH (Asthma / vulnerable care)</option>
            </select>
            <p className="text-[10px] text-slate-500">
              Higher ACH filters smog infiltration faster.
            </p>
          </div>
        </div>

        {/* Purifier Capacity Test */}
        <div className="mt-4 p-4 rounded-xl bg-[#071B2B]/[0.03] border border-[#DCE8EE] space-y-2 text-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#071B2B] text-[#14D4BD]">
                <Fan className="w-4 h-4" />
              </div>
              <div>
                <label htmlFor="purifier-cadr-input" className="font-bold text-[#071B2B] block">
                  Test Existing / Prospective Air Purifier CADR:
                </label>
                <span className="text-[11px] text-slate-500">
                  Compare purifier rating ({CADR_INPUT_BOUNDS.purifierCadrCmh.min}–
                  {CADR_INPUT_BOUNDS.purifierCadrCmh.max} m³/h) against room requirement
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="range"
                aria-label="Purifier CADR slider"
                min={CADR_INPUT_BOUNDS.purifierCadrCmh.min}
                max={CADR_INPUT_BOUNDS.purifierCadrCmh.max}
                step="10"
                value={dimensions.purifierCadrCmh ?? CADR_INPUT_BOUNDS.purifierCadrCmh.min}
                onChange={(e) =>
                  updateDimensionFromSlider('purifierCadrCmh', parseFloat(e.target.value))
                }
                className="w-32 sm:w-40 h-1.5 accent-[#14D4BD] cursor-pointer"
              />
              <div className="flex items-center gap-2">
                <input
                  id="purifier-cadr-input"
                  type="number"
                  min={CADR_INPUT_BOUNDS.purifierCadrCmh.min}
                  max={CADR_INPUT_BOUNDS.purifierCadrCmh.max}
                  step="10"
                  placeholder="e.g. 280"
                  value={draftInputs.purifierCadrCmh}
                  aria-invalid={Boolean(fieldErrors.purifierCadrCmh)}
                  aria-describedby={
                    fieldErrors.purifierCadrCmh ? 'purifier-cadr-error' : undefined
                  }
                  onChange={(e) => updateDimensionFromNumber('purifierCadrCmh', e.target.value)}
                  onBlur={() => commitDimensionOnBlur('purifierCadrCmh')}
                  className={`w-24 text-xs font-bold border rounded-xl px-3 py-2 bg-white tabular-nums focus:outline-none focus:ring-2 ${
                    fieldErrors.purifierCadrCmh
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-[#C8DBE4] focus:border-[#10B981] focus:ring-[#10B981]/20'
                  }`}
                />
                <span className="text-slate-600 font-semibold">m³/h CADR</span>
              </div>
            </div>
          </div>
          {fieldErrors.purifierCadrCmh && (
            <p
              id="purifier-cadr-error"
              role="alert"
              className="text-[11px] font-semibold text-red-700 md:text-right"
            >
              {fieldErrors.purifierCadrCmh}
            </p>
          )}
        </div>

        {/* Highlighted Calculated Results Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Featured CADR Hero Result */}
          <div className="sm:col-span-2 lg:col-span-1 p-5 rounded-xl bg-gradient-to-br from-[#071B2B] to-[#0D2838] text-white border border-cyan-500/20 shadow-sm">
            <div className="text-[11px] text-[#14D4BD] font-bold uppercase tracking-wider">
              {t.indoor.requiredCadr}
            </div>
            <div className="text-3xl font-black text-white mt-1.5 tabular-nums">
              {cadrResult.requiredCadrCmh}{' '}
              <span className="text-xs font-semibold text-slate-300">m³/h</span>
            </div>
            <div className="text-[11px] text-[#38BDF8] font-medium mt-1 tabular-nums">
              Equivalent to ~{cadrResult.requiredCadrCfm} CFM
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
            <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-slate-400" />
              Room Volume
            </div>
            <div className="text-2xl font-extrabold text-[#071B2B] mt-1.5 tabular-nums">
              {cadrResult.volumeCuM} <span className="text-xs font-semibold text-slate-500">m³</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {cadrResult.floorAreaSqFt} sq ft • {cadrResult.volumeCuFt} cu ft
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/80">
            <div className="text-xs text-[#0D2838] font-bold">
              {t.indoor.estimatedCleaningTime}
            </div>
            <div className="text-2xl font-extrabold text-[#071B2B] mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>{cadrResult.estCleanDownMinutes} mins</span>
            </div>
            <div className="text-[11px] text-sky-800 mt-1 font-medium">
              For 80% indoor PM2.5 drawdown
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#DCE8EE] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-500 font-semibold">Purifier Capacity Status</div>
              <div className="text-sm font-extrabold text-[#071B2B] mt-1.5">
                {cadrResult.isPurifierAdequate === undefined ? (
                  <span className="text-slate-500">Specify CADR above</span>
                ) : cadrResult.isPurifierAdequate ? (
                  <span className="text-[#047857] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> Fully Adequate
                  </span>
                ) : (
                  <span className="text-amber-700 flex items-center gap-1.5">
                    <AlertOctagon className="w-4 h-4" /> Underpowered
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2 space-y-1">
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    cadrResult.isPurifierAdequate ? 'bg-[#10B981]' : 'bg-amber-500'
                  }`}
                  style={{ width: `${achFillPct}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {cadrResult.achievedAch !== undefined
                  ? `Delivers ${cadrResult.achievedAch} ACH (target ${dimensions.targetAch})`
                  : 'Enter model CADR'}
              </div>
            </div>
          </div>
        </div>

        {/* Assessment Statement & Assumptions */}
        <div className="mt-4 p-4 bg-[#F6FAFC] rounded-xl border border-[#DCE8EE] text-xs text-slate-700 leading-relaxed">
          <p className="font-bold text-[#071B2B] mb-1.5">{cadrResult.suitabilityAssessment}</p>
          <div className="text-[11px] text-slate-500 space-y-0.5">
            {cadrResult.assumptions.map((a, i) => (
              <div key={i}>• {a}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Smart Window Opening Guidance */}
      <section aria-label="Smart Window Guidance" className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              <WindowIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#071B2B]">{t.indoor.windowGuidance}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {outdoorAqi !== null && outdoorCategory !== null
                  ? `Ventilation decisions grounded in current outdoor telemetry (${outdoorAqi} — ${outdoorCategory}).`
                  : `Outdoor telemetry currently unavailable (${aqData.freshnessStatus}); displaying precautionary guidance.`}
              </p>
            </div>
          </div>
          <span
            className={`self-start sm:self-auto text-xs font-bold px-3 py-1 rounded-full border shrink-0 ${windowAdvice.badgeColor}`}
          >
            {windowAdvice.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
            <div className="text-xs font-extrabold text-[#071B2B] mb-1.5">Recommended Protocol</div>
            <p className="text-xs leading-relaxed text-slate-700">{windowAdvice.recommendation}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
            <div className="text-xs font-extrabold text-[#071B2B] mb-1.5">
              Optimal Timing Window
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{windowAdvice.bestHours}</p>
            <div className="mt-2 text-[11px] text-slate-500">
              *Never open windows during early morning (05:00–09:00 AM) or evening rush hours
              (06:00–09:00 PM) when ground-level thermal inversion is peak.
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Evidence-Based IAQ Interventions & Myth-Busting */}
      <section aria-label="Evidence-Based IAQ Hacks" className="atmo-card p-5 sm:p-6">
        <div className="flex items-start gap-3 pb-4 border-b border-[#E8F1F5]">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#38BDF8] shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#071B2B]">{t.indoor.practicalHacks}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Scientifically validated source reductions and affordable air interventions for Indian homes.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
            <div className="flex items-center gap-2 font-extrabold text-amber-950 mb-1.5">
              <Flame className="w-4 h-4 text-amber-600 shrink-0" />
              Source Reduction: Incense & Mosquito Coils
            </div>
            <p className="text-slate-700 leading-relaxed">
              In controlled chamber tests (Liu et al., 2003), burning smoldering mosquito coils emitted
              fine particulate (PM2.5) mass equivalent to dozens of burning cigarettes on a
              mass-output basis. Particulate mass equivalence does not imply identical chemical
              carcinogenesis to tobacco smoke, yet indoor burning still creates heavy PM2.5 buildup in
              unventilated rooms. Substitute burning coils with electric vaporizers or window mesh,
              and burn dhoop or incense only outdoors.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/50">
            <div className="flex items-center gap-2 font-extrabold text-[#0D2838] mb-1.5">
              <Leaf className="w-4 h-4 text-[#0284C7] shrink-0" />
              Scientific Fact: Indoor Plants vs PM2.5
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>Plants do NOT filter fine particulate matter (PM2.5).</strong> While the 1989
              NASA study (Wolverton et al.) examined VOC reduction in sealed chambers, atmospheric
              engineering reviews (Cummings & Waring, 2020) show standard home air exchange dilutes
              gases orders of magnitude faster than potted houseplants. Plants remain great decor,
              not mechanical air cleaners.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#DCE8EE] bg-[#F6FAFC]">
            <div className="flex items-center gap-2 font-extrabold text-[#071B2B] mb-1.5">
              <Layers className="w-4 h-4 text-[#10B981] shrink-0" />
              Kitchen Exhaust Discipline During Tadka
            </div>
            <p className="text-slate-700 leading-relaxed">
              High-heat Indian frying and spice tempering (tadka) generates intense, short-duration
              ultrafine cooking aerosol plumes indoors. Turn on kitchen exhaust fans or chimneys
              shortly before heating oil to establish directional extraction, and keep the kitchen
              door closed to limit smoke drift into living rooms.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#DCE8EE] bg-[#F6FAFC]">
            <div className="flex items-center gap-2 font-extrabold text-[#071B2B] mb-1.5">
              <Fan className="w-4 h-4 text-[#10B981] shrink-0" />
              Affordable DIY Air Cleaner (Corsi-Rosenthal Style)
            </div>
            <p className="text-slate-700 leading-relaxed">
              When commercial purifiers exceed household budgets, securely taping MERV-13 pleated
              furnace filters to an intake box fan (Corsi-Rosenthal style) creates an affordable
              mechanical particulate cleaner. Delivered CADR varies substantially with fan airflow
              rate, filter pressure drop, and airtight perimeter sealing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
