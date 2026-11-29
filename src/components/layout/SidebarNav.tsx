// ============================================================
// src/components/layout/SidebarNav.tsx
// Responsive desktop left rail and mobile horizontal ARIA tablist navigation
// ============================================================

'use client';

import React, { memo } from 'react';
import { GeocodeLocation } from '@/lib/geocoding';
import { HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { TabKey } from '@/hooks/useAirQualityDashboard';
import {
  Activity,
  CalendarCheck,
  Home,
  MessageSquare,
  Navigation2,
  Radio,
  ShieldCheck,
  Users,
  Wind,
} from 'lucide-react';

interface SidebarNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  location: GeocodeLocation;
  profile: HouseholdProfile;
  t: Translations;
}

function renderTabIcon(key: TabKey, isActive: boolean) {
  const cls = `w-4 h-4 shrink-0 transition-colors ${
    isActive ? 'text-[#14D4BD]' : 'text-slate-400 group-hover:text-[#38BDF8]'
  }`;
  switch (key) {
    case 'overview':
      return <Activity className={cls} />;
    case 'actionPlan':
      return <CalendarCheck className={cls} />;
    case 'indoor':
      return <Home className={cls} />;
    case 'commute':
      return <Navigation2 className={cls} />;
    case 'community':
      return <Users className={cls} />;
    case 'chat':
      return <MessageSquare className={cls} />;
  }
}

/**
 * Responsive navigation sidebar (desktop) and sticky horizontal tab rail (mobile).
 */
export const SidebarNav: React.FC<SidebarNavProps> = memo(function SidebarNav({
  activeTab,
  onSelectTab,
  location,
  profile,
  t,
}) {
  const tabs: { key: TabKey; label: string; badge?: string }[] = [
    { key: 'overview', label: t.tabs.overview },
    { key: 'actionPlan', label: t.tabs.actionPlan, badge: 'Dynamic' },
    { key: 'indoor', label: t.tabs.indoorAir },
    { key: 'commute', label: t.tabs.commute },
    { key: 'community', label: t.tabs.community },
    { key: 'chat', label: t.tabs.assistant, badge: 'GenAI' },
  ];

  return (
    <aside className="col-start-1 row-start-2 sticky top-16 z-30 lg:sticky lg:top-0 lg:h-screen lg:col-start-1 lg:row-start-1 lg:row-span-3 bg-[#071B2B] text-white border-b lg:border-b-0 lg:border-r border-cyan-500/15 flex flex-col justify-between overflow-hidden">
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#14D4BD]/10 blur-3xl"
      />

      <div className="relative flex flex-col lg:h-full">
        <div className="hidden lg:flex flex-col px-5 pt-6 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#14D4BD] flex items-center justify-center text-[#071B2B] shadow-atmo-glow shrink-0">
              <Wind className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-extrabold tracking-tight text-white truncate">{t.appName}</div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#14D4BD]">
                Atmospheric AI
              </div>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400 leading-snug">{t.tagline}</p>
        </div>

        <nav aria-label="Main navigation tabs" className="px-2.5 py-2 lg:px-3.5 lg:py-5 lg:flex-1 lg:overflow-y-auto">
          <div className="hidden lg:block px-2.5 mb-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Intelligence Modules
          </div>
          <div
            role="tablist"
            aria-label="VayuSathi AI modules"
            className="flex flex-row lg:flex-col items-center lg:items-stretch gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  id={`tab-${tab.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="main-content"
                  onClick={() => onSelectTab(tab.key)}
                  className={`group relative flex items-center gap-2 lg:gap-3 px-3 py-2 lg:px-3.5 lg:py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0D2838] to-[#12374A] text-white ring-1 ring-[#14D4BD]/40 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#14D4BD]"
                    />
                  )}
                  {renderTabIcon(tab.key, isActive)}
                  <span className="lg:flex-1 lg:text-left truncate">{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${
                        isActive ? 'bg-[#14D4BD]/20 text-[#14D4BD] border border-[#14D4BD]/30' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="hidden lg:block p-4 m-3.5 rounded-xl bg-[#0D2838]/90 border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Radio className="w-3.5 h-3.5 text-[#14D4BD]" />
              Active Node
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981]">
              Live API
            </span>
          </div>
          <div className="text-xs font-bold text-white truncate">{location.name}</div>
          <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span>Profile: {profile.name}</span>
          </div>
        </div>
      </div>
    </aside>
  );
});
