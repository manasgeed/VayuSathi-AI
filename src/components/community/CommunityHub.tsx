// ============================================================
// src/components/community/CommunityHub.tsx
// Illustrative neighborhood RWA action simulation & society bulletin generator
// ============================================================

'use client';

import React, { memo, useEffect, useMemo, useState } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { HouseholdProfile } from '@/lib/store/household';
import { Language } from '@/lib/i18n';
import {
  buildSocietyAdvisoryNotice,
  calculateCommunityImpact,
  CommunityActionCategory,
  CommunityPledge,
  DEFAULT_COMMUNITY_PLEDGES,
} from '@/lib/calculators/community';
import { Users } from 'lucide-react';
import { PledgeGridCards } from './PledgeGridCards';
import { NeighborhoodBulletinCard } from './NeighborhoodBulletinCard';

interface CommunityHubProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  lang: Language;
}

const STORAGE_KEY = 'vayusathi_community_pledges_v1';

/**
 * Interactive local neighborhood pledge simulation and RWA advisory hub.
 */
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

  const impact = useMemo(() => calculateCommunityImpact(pledges, homesCount), [pledges, homesCount]);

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
      <div className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">
                  {lang === 'hi' ? 'सामुदायिक स्वच्छ वायु एवं RWA अभियान' : 'Neighborhood Action & RWA Collective Impact'}
                </h2>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  {lang === 'hi' ? 'स्थानीय सिमुलेशन (कोई सर्वर डेटाबेस नहीं)' : 'Illustrative Local Simulation'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'hi'
                  ? 'पड़ोसियों और RWA के लिए अनुमानित मॉडल (केवल ब्राउज़र localStorage में सहेजा गया; कोई साझा सामुदायिक सर्वर नहीं)।'
                  : 'Modeled estimation worksheet saved only in your browser localStorage — no shared neighborhood backend or measured reductions.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs bg-[#F6FAFC] border border-[#DCE8EE] px-3.5 py-2 rounded-xl self-start sm:self-auto shrink-0">
            <label htmlFor="rwa-homes-input" className="text-[#071B2B] font-semibold">
              Participating Homes:
            </label>
            <input
              id="rwa-homes-input"
              type="number"
              min={1}
              max={500}
              value={homesCount}
              onChange={(e) => setHomesCount(Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)))}
              className="w-16 text-xs font-extrabold text-[#071B2B] border border-[#C8DBE4] rounded-lg px-2 py-1 bg-white tabular-nums focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
            />
          </div>
        </div>

        <PledgeGridCards pledges={pledges} impact={impact} lang={lang} onTogglePledge={togglePledge} />
      </div>

      <NeighborhoodBulletinCard
        lang={lang}
        advisoryText={advisoryText}
        copied={copied}
        onGenerate={handleGenerateAdvisory}
        onCopy={handleCopy}
      />
    </section>
  );
});
