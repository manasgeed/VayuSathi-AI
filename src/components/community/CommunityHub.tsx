'use client';

import React, { memo, useState, useMemo, useEffect } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { HouseholdProfile } from '@/lib/store/household';
import { Language } from '@/lib/i18n';
import {
  DEFAULT_COMMUNITY_PLEDGES,
  CommunityPledge,
  CommunityActionCategory,
  calculateCommunityImpact,
  buildSocietyAdvisoryNotice,
} from '@/lib/calculators/community';
import {
  Users,
  Leaf,
  Wind,
  Trees,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Sparkles,
  Info,
} from 'lucide-react';

interface CommunityHubProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  lang: Language;
}

const STORAGE_KEY = 'vayusathi_community_pledges_v1';

export const CommunityHub: React.FC<CommunityHubProps> = memo(function CommunityHub({
  aqData,
  profile,
  lang,
}) {
  const [pledges, setPledges] = useState<CommunityPledge[]>(DEFAULT_COMMUNITY_PLEDGES);
  const [homesCount, setHomesCount] = useState<number>(15);
  const [advisoryText, setAdvisoryText] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<CommunityActionCategory, boolean>;
        setPledges((prev) =>
          prev.map((p) => (typeof parsed[p.id] === 'boolean' ? { ...p, userJoined: parsed[p.id] } : p))
        );
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const togglePledge = (id: CommunityActionCategory) => {
    setPledges((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, userJoined: !p.userJoined } : p));
      try {
        const stateMap: Record<string, boolean> = {};
        next.forEach((p) => {
          stateMap[p.id] = p.userJoined;
        });
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateMap));
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  };

  const impact = useMemo(
    () => calculateCommunityImpact(pledges, homesCount),
    [pledges, homesCount]
  );

  const handleGenerateAdvisory = () => {
    setAdvisoryText(buildSocietyAdvisoryNotice(aqData, profile, lang, pledges));
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!advisoryText) return;
    try {
      await navigator.clipboard.writeText(advisoryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section aria-label="Community Action and Neighborhood Smog Resilience Hub" className="space-y-6">
      {/* Collective Neighborhood Impact Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                {lang === 'hi'
                  ? 'सामुदायिक स्वच्छ वायु एवं RWA अभियान'
                  : 'Neighborhood Action & RWA Collective Impact'}
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                {lang === 'hi' ? 'स्थानीय सिमुलेशन (कोई सर्वर डेटाबेस नहीं)' : 'Illustrative Local Simulation'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'hi'
                ? 'पड़ोसियों और RWA के लिए अनुमानित मॉडल (केवल ब्राउज़र localStorage में सहेजा गया; कोई साझा सामुदायिक सर्वर नहीं)।'
                : 'Modeled estimation worksheet saved only in your browser localStorage — no shared neighborhood backend or measured reductions.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg self-start sm:self-auto">
            <label htmlFor="rwa-homes-input" className="text-slate-600 font-medium">
              Participating Homes:
            </label>
            <input
              id="rwa-homes-input"
              type="number"
              min={1}
              max={500}
              value={homesCount}
              onChange={(e) => setHomesCount(Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)))}
              className="w-16 text-xs font-bold text-slate-900 border border-slate-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Explicit Modeled Simulation Notice */}
        <div className="mt-4 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Simulation Disclosure:</strong> Interactive metrics below are browser-local modeled estimates stored only in your device&apos;s{' '}
            <code>localStorage</code>. VayuSathi AI does not connect to a shared RWA database or track measured real-world neighborhood emissions.
          </span>
        </div>

        {/* KPI Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-emerald-600" />
              {lang === 'hi' ? 'अनुमानित मासिक CO₂ बचाव' : 'Modeled Est. CO₂ Averted'}
            </div>
            <div className="text-2xl font-black text-emerald-950 mt-1">
              {impact.monthlyCo2SavedKg}{' '}
              <span className="text-xs font-normal text-emerald-800">kg / month (est.)</span>
            </div>
            <div className="text-[11px] text-emerald-700 mt-0.5">
              ~{impact.weeklyCo2SavedKg} kg modeled CO₂/week across {impact.participatingHomes} simulated homes
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
            <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-blue-600" />
              {lang === 'hi' ? 'अनुमानित PM₂.₅ कमी' : 'Est. Local PM₂.₅ Curbed'}
            </div>
            <div className="text-2xl font-black text-blue-950 mt-1">
              {impact.weeklyPm25AvertedGrams}{' '}
              <span className="text-xs font-normal text-blue-800">g / week</span>
            </div>
            <div className="text-[11px] text-blue-700 mt-0.5">
              Illustrative biomass & dust suppression estimate
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200">
            <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
              <Trees className="w-4 h-4 text-teal-600" />
              {lang === 'hi' ? 'वार्षिक वृक्ष समतुल्य' : 'Annual Tree Equivalent'}
            </div>
            <div className="text-2xl font-black text-teal-950 mt-1">
              {impact.annualEquivalentTrees}{' '}
              <span className="text-xs font-normal text-teal-800">Mature Trees</span>
            </div>
            <div className="text-[11px] text-teal-700 mt-0.5">
              {impact.activeInitiativesCount} active community pledges joined
            </div>
          </div>
        </div>

        {/* Interactive Pledges Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {pledges.map((pledge) => {
            const isJoined = pledge.userJoined;
            return (
              <div
                key={pledge.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                  isJoined
                    ? 'bg-emerald-50/40 border-emerald-400 shadow-xs'
                    : 'bg-slate-50/60 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {lang === 'hi' ? pledge.titleHi : pledge.title}
                    </h3>
                    <button
                      type="button"
                      aria-pressed={isJoined}
                      onClick={() => togglePledge(pledge.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 transition-colors flex items-center gap-1 ${
                        isJoined
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {isJoined && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{isJoined ? 'Joined' : 'Join Pledge'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {lang === 'hi' ? pledge.descriptionHi : pledge.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{pledge.benchmarkBasis}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Transparent Assumptions Note */}
        <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-0.5">
          {impact.assumptions.map((a, idx) => (
            <div key={idx}>• {a}</div>
          ))}
        </div>
      </div>

      {/* Shareable Live Society / School Smog Bulletin */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-emerald-600" />
              {lang === 'hi'
                ? 'सोसाइटी व स्कूल व्हाट्सएप सूचना जनरेटर'
                : 'Live Society / School Bulletin Generator'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Draft a grounded alert for your neighborhood WhatsApp group or school board using real local air telemetry.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateAdvisory}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs shrink-0 self-start sm:self-auto transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === 'hi' ? 'लाइव सूचना तैयार करें' : 'Generate Society Bulletin'}
            </span>
          </button>
        </div>

        {advisoryText && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900 text-slate-100 text-xs space-y-3">
            <pre className="whitespace-pre-wrap font-sans leading-relaxed">{advisoryText}</pre>
            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Bulletin'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});
