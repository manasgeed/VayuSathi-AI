// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { Sparkline } from '../shared/Sparkline';
import { HourlyTrendCard } from '../aqi/HourlyTrendCard';
import { AqiHeroCard } from '../aqi/AqiHeroCard';
import { CpcbScaleGuide } from '../aqi/CpcbScaleGuide';
import { PollutantGrid } from '../aqi/PollutantGrid';
import { IndoorAirHub } from '../indoor/IndoorAirHub';
import { CommuteAssistant } from '../commute/CommuteAssistant';
import { DailyActionPlan } from '../planner/DailyActionPlan';
import { CommunityHub } from '../community/CommunityHub';
import { PersonaSwitcher } from '../household/PersonaSwitcher';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import HomeDashboard from '@/app/page';
import { getTranslations } from '@/lib/i18n';
import { JUDGE_PERSONAS } from '@/lib/store/household';
import { generateDailyActionPlan } from '@/lib/planner/generator';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
import { AirQualityData } from '@/lib/aqi/types';

const mockCamsData: AirQualityData = {
  id: 'cams-test-delhi',
  provider: 'Open-Meteo & Copernicus CAMS Global (ECMWF)',
  providerWebsite: 'https://open-meteo.com/en/docs/air-quality-api',
  attributionText: 'Copernicus Atmosphere Monitoring Service (CAMS Global) & Open-Meteo',
  dataType: 'cams-global-forecast',
  stationName: 'Delhi (Anand Vihar) CAMS Global Forecast Grid (Lat 28.65°, Lon 77.31°)',
  locationName: 'Delhi (Anand Vihar, NCT)',
  coordinates: { latitude: 28.6502, longitude: 77.315 },
  spatialResolution: '~45 km (0.4°) CAMS Global Grid',
  modelUpdateCycle: 'Three-hourly forecast steps, ~12-hour assimilation update cycle',
  spatialLimitation: 'Gridded numerical atmospheric forecast (~45 km grid), not point sensor.',
  observationTime: '2026-11-27T12:00:00Z',
  retrievalTime: '2026-11-27T12:05:00Z',
  freshnessStatus: 'fresh',
  freshnessNote: 'Live reading observed 10 minutes ago.',
  calculatedAqi: {
    officialAqi: null,
    officialCategory: null,
    indicativeIndex: 185,
    indicativeCategory: 'Moderate',
    aqi: null,
    category: null,
    provisionalAqi: 185,
    provisionalCategory: 'Moderate',
    isOfficialRegulatory: false,
    indexTypeLabel: 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)',
    prominentPollutant: { key: 'pm25', name: 'Fine Particulate Matter (PM2.5)', subIndex: 185 },
    subIndices: { pm25: 185, pm10: 140, no2: 45, so2: 20, co: 35, o3: 40, nh3: null, pb: null },
    meetsOfficialCriteria: false,
    criteriaExplanation: 'Copernicus CAMS Global non-regulatory model forecast.',
    calculatedAt: '2026-11-27T12:05:00Z',
  },
  pollutants: {
    pm25: {
      key: 'pm25',
      name: 'Fine Particulate Matter (PM2.5)',
      formula: 'PM₂.₅',
      concentration: 85.5,
      unit: 'µg/m³',
      averagingPeriod: '24-hour',
      subIndex: 185,
      category: 'Moderate',
      healthImpact: 'Breathing discomfort',
    },
    pm10: null,
    no2: null,
    so2: null,
    co: null,
    o3: null,
    nh3: null,
    pb: null,
  },
  hourlyForecast: {
    source: 'Copernicus CAMS Global (via Open-Meteo)',
    spatialResolution: '~45 km (0.4°) Grid Forecast',
    points: [
      { timeIso: '2026-11-27T10:00:00+05:30', hourLabel: '10:00', pm25: 92, pm10: 150 },
      { timeIso: '2026-11-27T14:00:00+05:30', hourLabel: '14:00', pm25: 68, pm10: 112 },
      { timeIso: '2026-11-27T18:00:00+05:30', hourLabel: '18:00', pm25: 105, pm10: 175 },
    ],
  },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('WCAG Accessibility & Pure SVG Visual Components', () => {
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
    render(
      <AqiHeroCard
        data={mockCamsData}
        isLoading={false}
        onRefresh={() => {}}
        lang="en"
        t={t}
      />
    );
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
});

describe('Interactive Household, Planner, and Community Workflows (JSDOM)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('switches Morning, Afternoon, and Evening tabs cleanly in DailyActionPlan with ARIA selected state', () => {
    const t = getTranslations('en');
    const plan = generateDailyActionPlan(mockCamsData, JUDGE_PERSONAS.scenarioA);
    render(<DailyActionPlan plan={plan} lang="en" t={t} />);

    const afternoonTab = screen.getByRole('tab', { name: /Afternoon Window/i });
    fireEvent.click(afternoonTab);
    expect(afternoonTab).toHaveAttribute('aria-selected', 'true');
  });

  it('updates PersonaSwitcher aria-pressed state when selecting personas', () => {
    const t = getTranslations('en');
    const onSelect = vi.fn();
    render(
      <PersonaSwitcher
        currentProfile={JUDGE_PERSONAS.scenarioA}
        onSelectPersona={onSelect}
        t={t}
      />
    );

    const elderlyBtn = screen.getByRole('button', { name: /Scenario B/i });
    expect(elderlyBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(elderlyBtn);
    expect(onSelect).toHaveBeenCalledWith(JUDGE_PERSONAS.scenarioB);
  });

  it('toggles community pledges, scales RWA home count, and generates grounded WhatsApp notice', () => {
    render(
      <CommunityHub
        aqData={mockCamsData}
        profile={JUDGE_PERSONAS.scenarioA}
        lang="en"
      />
    );

    const homesInput = screen.getByLabelText(/Participating Homes/i) as HTMLInputElement;
    fireEvent.change(homesInput, { target: { value: '20' } });
    expect(homesInput.value).toBe('20');

    // Join Wet-Sweeping pledge
    const joinBtns = screen.getAllByRole('button', { name: /Join Pledge/i });
    expect(joinBtns.length).toBeGreaterThan(0);
    fireEvent.click(joinBtns[0]);
    expect(screen.getByText(/3 active community pledges joined/i)).toBeInTheDocument();

    // Generate Bulletin
    const bulletinBtn = screen.getByRole('button', { name: /Generate Society Bulletin/i });
    fireEvent.click(bulletinBtn);
    expect(screen.getByText(/Neighborhood Air Quality Bulletin — Delhi/i)).toBeInTheDocument();
  });

  it('renders full HomeDashboard, switches tabs across all 6 modules, and toggles Hindi language', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: mockCamsData,
            metadata: { isFromCache: false, providerUsed: 'open-meteo' },
          }),
          { status: 200 }
        )
      )
    );

    render(<HomeDashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('185').length).toBeGreaterThanOrEqual(1);
    });

    // Verify ARIA tablist with all 6 navigation tabs & main landmark
    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'main-content');
    const tablist = screen.getByRole('tablist', { name: /VayuSathi AI modules/i });
    expect(tablist).toBeInTheDocument();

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

    // Toggle Hindi language
    const langBtn = screen.getByRole('button', { name: /हिन्दी/i });
    fireEvent.click(langBtn);
    expect(screen.getByRole('tab', { name: /सामुदायिक पहल/i })).toBeInTheDocument();
  });

  it('displays graceful error recovery banner when AQI API fails (502)', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ success: false, error: 'Upstream unavailable' }), {
          status: 502,
        })
      )
    );

    render(<HomeDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Environmental Monitoring Feed Unavailable/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Retry Live Connection/i })).toBeInTheDocument();
  });

  it('displays explicit unavailable states across Hero, Scale Guide, and Indoor Hub without fake 0/50/Good defaults', () => {
    const t = getTranslations('en');
    const unavailableData = buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: 'Test District',
      reason: 'Station telemetry temporarily unreachable.',
    });

    render(
      <>
        <AqiHeroCard
          data={unavailableData}
          isLoading={false}
          onRefresh={() => {}}
          lang="en"
          t={t}
        />
        <CpcbScaleGuide currentAqi={null} currentCategory={null} lang="en" t={t} />
        <IndoorAirHub aqData={unavailableData} lang="en" t={t} />
      </>
    );

    expect(screen.getAllByText(/Unavailable/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Scale marker unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/Telemetry Unavailable — Exercise Caution/i)).toBeInTheDocument();
    expect(screen.queryByText(/Safe for Natural Ventilation/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^AQI 0$/i)).not.toBeInTheDocument();
  });

  it('labels CommunityHub metrics clearly as browser-local illustrative simulation without shared backend', () => {
    render(
      <CommunityHub
        aqData={mockCamsData}
        profile={JUDGE_PERSONAS.scenarioA}
        lang="en"
      />
    );

    expect(screen.getByText(/Illustrative Local Simulation/i)).toBeInTheDocument();
    expect(screen.getAllByText(/no shared neighborhood backend/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Simulation Disclosure:/i)).toBeInTheDocument();
  });

  it('renders all 8 CPCB pollutants in PollutantGrid with Lead (Pb) shown as Unmonitored when null, and displays 24h Pb breakpoints in CpcbScaleGuide', () => {
    const t = getTranslations('en');
    render(
      <>
        <PollutantGrid data={mockCamsData} lang="en" t={t} />
        <CpcbScaleGuide currentAqi={185} currentCategory="Moderate" lang="en" t={t} />
      </>
    );

    // All 8 CPCB pollutant formulas render
    expect(screen.getByText('PM₂.₅')).toBeInTheDocument();
    expect(screen.getByText('PM₁₀')).toBeInTheDocument();
    expect(screen.getByText('NO₂')).toBeInTheDocument();
    expect(screen.getByText('SO₂')).toBeInTheDocument();
    expect(screen.getByText('CO')).toBeInTheDocument();
    expect(screen.getByText('O₃')).toBeInTheDocument();
    expect(screen.getByText('NH₃')).toBeInTheDocument();
    expect(screen.getByText('Pb')).toBeInTheDocument();
    expect(screen.getByText('Lead')).toBeInTheDocument();
    // 7 unmonitored cards in mockCamsData (all except PM2.5)
    expect(screen.getAllByText('Unmonitored')).toHaveLength(7);
    expect(screen.getByText('Indicative CPCB-breakpoint PM Score')).toBeInTheDocument();

    // Expand breakpoint table to confirm Pb 24h averaging and NAAQS annual standard distinction
    fireEvent.click(screen.getByRole('button', { name: /Inspect CPCB Table/i }));
    expect(screen.getByText(/Pb \(24h, µg\/m³\)/i)).toBeInTheDocument();
    expect(screen.getByText(/annual limit of 0\.50 µg\/m³/i)).toBeInTheDocument();
  });

  it('keeps IndoorAirHub CADR number inputs and sliders synchronized and shows inline validation on out-of-range values', () => {
    const t = getTranslations('en');
    render(<IndoorAirHub aqData={mockCamsData} lang="en" t={t} />);

    const heightInput = screen.getByLabelText(/Ceiling Height \(ft\)/i) as HTMLInputElement;
    const heightSlider = screen.getByRole('slider', { name: /Ceiling height slider/i }) as HTMLInputElement;
    expect(heightInput.min).toBe('7');
    expect(heightInput.max).toBe('20');
    expect(heightSlider.min).toBe('7');
    expect(heightSlider.max).toBe('20');

    // Out-of-range typing (e.g. 520 ft) triggers inline alert and clamps slider & calculator to 20 ft (95.1 m³ for 14x12x20)
    fireEvent.change(heightInput, { target: { value: '520' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Max is 20 ft \(clamped to 20\)/i);
    expect(heightSlider.value).toBe('20');
    expect(screen.getByText('95.1')).toBeInTheDocument();
    expect(screen.queryByText('4417.4')).not.toBeInTheDocument();

    // Blur snaps draft text cleanly to the clamped slider value (20)
    fireEvent.blur(heightInput);
    expect(heightInput.value).toBe('20');

    // Slider change synchronizes back to number input
    fireEvent.change(heightSlider, { target: { value: '12' } });
    expect(heightInput.value).toBe('12');

    // Purifier CADR input enforces bounds and synchronizes with slider
    const cadrInput = screen.getByLabelText(/Test Existing \/ Prospective Air Purifier CADR:/i) as HTMLInputElement;
    const cadrSlider = screen.getByRole('slider', { name: /Purifier CADR slider/i }) as HTMLInputElement;
    expect(cadrInput.min).toBe('50');
    expect(cadrInput.max).toBe('800');

    fireEvent.change(cadrInput, { target: { value: '1200' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Max is 800 m³\/h \(clamped to 800\)/i);
    expect(cadrSlider.value).toBe('800');
    fireEvent.blur(cadrInput);
    expect(cadrInput.value).toBe('800');

    // Purifier CADR slider change synchronizes immediately back to numeric input
    fireEvent.change(cadrSlider, { target: { value: '350' } });
    expect(cadrInput.value).toBe('350');
  });

  it('keeps CommuteAssistant exposure copy accurate when alternative mode has higher inhalation than current mode', () => {
    const t = getTranslations('en');
    render(<CommuteAssistant currentProfile={JUDGE_PERSONAS.scenarioB} lang="en" t={t} />);

    // Scenario B starts on Metro (0.2x) and defaults to WFH (0 kg CO2/mo)
    const altSelect = screen.getByLabelText(/Eco-Friendly Alternative/i) as HTMLSelectElement;
    expect(altSelect.value).toBe('wfh');

    // Switching alternative comparison to open-window Bus (2.2x) must never say "drops to 2.2x"
    fireEvent.change(altSelect, { target: { value: 'bus' } });
    expect(screen.queryByText(/drops to 2\.2x/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Higher Inhalation/i)).toBeInTheDocument();
    expect(screen.getByText(/exceeds Electric Metro \/ Rapid Rail \(0\.2x\)/i)).toBeInTheDocument();
  });
});

