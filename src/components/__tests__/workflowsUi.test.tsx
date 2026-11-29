// ============================================================
// src/components/__tests__/workflowsUi.test.tsx
// End-to-end JSDOM household dashboard, planner, community, CADR & commute tests
// ============================================================

// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { IndoorAirHub } from '../indoor/IndoorAirHub';
import { CommuteAssistant } from '../commute/CommuteAssistant';
import { DailyActionPlan } from '../planner/DailyActionPlan';
import { CommunityHub } from '../community/CommunityHub';
import { PersonaSwitcher } from '../household/PersonaSwitcher';
import HomeDashboard from '@/app/page';
import { getTranslations } from '@/lib/i18n';
import { JUDGE_PERSONAS } from '@/lib/store/household';
import { generateDailyActionPlan } from '@/lib/planner/generator';
import { mockCamsData } from './uiFixtures';

describe('Interactive Household, Planner, and Community Workflows (JSDOM)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('switches Morning/Afternoon tabs in DailyActionPlan and updates PersonaSwitcher aria-pressed', () => {
    const t = getTranslations('en');
    const plan = generateDailyActionPlan(mockCamsData, JUDGE_PERSONAS.scenarioA);
    render(<DailyActionPlan plan={plan} lang="en" t={t} />);
    const afternoonTab = screen.getByRole('tab', { name: /Afternoon Window/i });
    fireEvent.click(afternoonTab);
    expect(afternoonTab).toHaveAttribute('aria-selected', 'true');

    const onSelect = vi.fn();
    render(<PersonaSwitcher currentProfile={JUDGE_PERSONAS.scenarioA} onSelectPersona={onSelect} t={t} />);
    const elderlyBtn = screen.getByRole('button', { name: /Scenario B/i });
    expect(elderlyBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(elderlyBtn);
    expect(onSelect).toHaveBeenCalledWith(JUDGE_PERSONAS.scenarioB);
  });

  it('toggles community pledges, labels illustrative simulation, and generates grounded bulletin', () => {
    render(<CommunityHub aqData={mockCamsData} profile={JUDGE_PERSONAS.scenarioA} lang="en" />);
    expect(screen.getByText(/Illustrative Local Simulation/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulation Disclosure:/i)).toBeInTheDocument();

    const homesInput = screen.getByLabelText(/Participating Homes/i) as HTMLInputElement;
    fireEvent.change(homesInput, { target: { value: '20' } });
    expect(homesInput.value).toBe('20');

    fireEvent.click(screen.getAllByRole('button', { name: /Join Pledge/i })[0]);
    expect(screen.getByText(/3 active community pledges joined/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Generate Society Bulletin/i }));
    expect(screen.getByText(/Neighborhood Air Quality Bulletin — Delhi/i)).toBeInTheDocument();
  });

  it('renders HomeDashboard across all 6 tabs and updates Hindi language + html lang', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({ success: true, data: mockCamsData, metadata: { isFromCache: false, providerUsed: 'open-meteo' } }),
          { status: 200 }
        )
      )
    );

    render(<HomeDashboard />);
    await waitFor(() => expect(screen.getAllByText('185').length).toBeGreaterThanOrEqual(1));

    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('tablist', { name: /VayuSathi AI modules/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Daily Planner/i }));
    expect(screen.getByText(/Personalized Household Action Plan/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Indoor & CADR/i }));
    expect(screen.getByText(/CADR & Room Purifier Calculator/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Clean Commute/i }));
    expect(screen.getByText(/Clean Commute & Exposure Optimizer/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Community Action/i }));
    expect(screen.getByText(/Neighborhood Action & RWA Collective Impact/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /AI Assistant/i }));
    expect(screen.getByText(/VayuSathi Environmental Intelligence Chat/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /हिन्दी/i }));
    expect(screen.getByRole('tab', { name: /सामुदायिक पहल/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('hi');
  });

  it('displays error recovery banner on 502 and validates IndoorAirHub & CommuteAssistant', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ success: false, error: 'Upstream unavailable' }), { status: 502 }))
    );
    render(<HomeDashboard />);
    await waitFor(() => expect(screen.getByText(/Environmental Monitoring Feed Unavailable/i)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Retry Live Connection/i })).toBeInTheDocument();
    cleanup();

    const t = getTranslations('en');
    render(<IndoorAirHub aqData={mockCamsData} lang="en" t={t} />);
    const heightInput = screen.getByLabelText(/Ceiling Height \(ft\)/i) as HTMLInputElement;
    const heightSlider = screen.getByRole('slider', { name: /Ceiling height slider/i }) as HTMLInputElement;
    fireEvent.change(heightInput, { target: { value: '520' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Max is 20 ft \(clamped to 20\)/i);
    expect(heightSlider.value).toBe('20');
    fireEvent.blur(heightInput);
    expect(heightInput.value).toBe('20');

    render(<CommuteAssistant currentProfile={JUDGE_PERSONAS.scenarioB} lang="en" t={t} />);
    fireEvent.change(screen.getByLabelText(/Eco-Friendly Alternative/i), { target: { value: 'bus' } });
    expect(screen.getByText(/Higher Inhalation/i)).toBeInTheDocument();
    expect(screen.getByText(/exceeds Electric Metro \/ Rapid Rail \(0\.2x\)/i)).toBeInTheDocument();
  });
});
