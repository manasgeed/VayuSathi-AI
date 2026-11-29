// ============================================================
// src/components/__tests__/aqiWidgets.test.tsx
// Accessibility landmarks, SVG text twins, CPCB scale, and unavailable state UI tests
// ============================================================

// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Sparkline } from '../shared/Sparkline';
import { HourlyTrendCard } from '../aqi/HourlyTrendCard';
import { AqiHeroCard } from '../aqi/AqiHeroCard';
import { CpcbScaleGuide } from '../aqi/CpcbScaleGuide';
import { PollutantGrid } from '../aqi/PollutantGrid';
import { IndoorAirHub } from '../indoor/IndoorAirHub';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import { getTranslations } from '@/lib/i18n';
import { JUDGE_PERSONAS } from '@/lib/store/household';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
import { mockCamsData } from './uiFixtures';

afterEach(() => {
  cleanup();
});

describe('WCAG Accessibility & Air Quality Overview UI', () => {
  it('renders Sparkline SVG marked aria-hidden alongside screen-reader .sr-only text twin', () => {
    render(<Sparkline values={[42, 65, 88, 54]} label="PM2.5 forecast test" unit="µg/m³" />);
    const srTwin = screen.getByText(/PM2\.5 forecast test: values ranging from 42 to 88 µg\/m³, latest value 54 µg\/m³/i);
    expect(srTwin).toBeInTheDocument();
    expect(srTwin).toHaveClass('sr-only');
  });

  it('renders HourlyTrendCard displaying CAMS attribution and best dispersion hour', () => {
    render(<HourlyTrendCard data={mockCamsData} lang="en" />);
    expect(screen.getByText(/24-Hour Regional PM₂\.₅ & PM₁₀ Dispersion Trajectory/i)).toBeInTheDocument();
    expect(screen.getByText(/Copernicus CAMS Global \(via Open-Meteo\)/i)).toBeInTheDocument();
    expect(screen.getByText(/14:00 IST/i)).toBeInTheDocument();
  });

  it('renders AqiHeroCard with explicit non-regulatory badge for CAMS model forecast', () => {
    const t = getTranslations('en');
    render(<AqiHeroCard data={mockCamsData} isLoading={false} onRefresh={() => {}} lang="en" t={t} />);
    expect(screen.getByText(/Indicative CPCB Breakpoint Estimate \(Model\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Model Atmospheric Composition Forecast \(Copernicus CAMS Global ~45 km\)/i)).toBeInTheDocument();
    expect(screen.getByText('185')).toBeInTheDocument();
  });

  it('renders Header and Footer with semantic ARIA landmarks', () => {
    const t = getTranslations('en');
    render(
      <>
        <Header
          currentLocation={JUDGE_PERSONAS.scenarioA.location}
          currentProfile={JUDGE_PERSONAS.scenarioA}
          lang="en"
          onToggleLang={() => {}}
          onOpenLocationModal={() => {}}
          onOpenProfileModal={() => {}}
          t={t}
        />
        <Footer t={t} />
      </>
    );
    expect(screen.getByRole('banner', { name: /VayuSathi AI application header/i })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo', { name: /Application footer/i })).toBeInTheDocument();
  });

  it('displays explicit unavailable states across Hero, Scale Guide, and Indoor Hub without fake defaults', () => {
    const t = getTranslations('en');
    const unavailableData = buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: 'Test District',
      reason: 'Station telemetry temporarily unreachable.',
    });

    render(
      <>
        <AqiHeroCard data={unavailableData} isLoading={false} onRefresh={() => {}} lang="en" t={t} />
        <CpcbScaleGuide currentAqi={null} currentCategory={null} lang="en" t={t} />
        <IndoorAirHub aqData={unavailableData} lang="en" t={t} />
      </>
    );
    expect(screen.getAllByText(/Unavailable/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Scale marker unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/Telemetry Unavailable — Exercise Caution/i)).toBeInTheDocument();
    expect(screen.queryByText(/Safe for Natural Ventilation/i)).not.toBeInTheDocument();
  });

  it('renders all 8 CPCB pollutants with Unmonitored Lead (Pb) and displays 24h Pb breakpoints table', () => {
    const t = getTranslations('en');
    render(
      <>
        <PollutantGrid data={mockCamsData} lang="en" t={t} />
        <CpcbScaleGuide currentAqi={185} currentCategory="Moderate" lang="en" t={t} />
      </>
    );
    expect(screen.getByText('PM₂.₅')).toBeInTheDocument();
    expect(screen.getByText('Pb')).toBeInTheDocument();
    expect(screen.getByText('Lead')).toBeInTheDocument();
    expect(screen.getAllByText('Unmonitored')).toHaveLength(7);

    fireEvent.click(screen.getByRole('button', { name: /Inspect CPCB Table/i }));
    expect(screen.getByText(/Pb \(24h, µg\/m³\)/i)).toBeInTheDocument();
    expect(screen.getByText(/annual limit of 0\.50 µg\/m³/i)).toBeInTheDocument();
  });
});
