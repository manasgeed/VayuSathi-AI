# Efficiency & Resource Management — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Lightweight Rendering & Zero Visualization Bloat
- **Inline SVG Sparklines (`Sparkline.tsx` + `sparklineGeometry.ts`):** Eliminates external charting libraries (Chart.js, Recharts, D3) while pairing pure `<svg>` geometry with WCAG `.sr-only` text twins.
- **Memoization & Decoupled Hooks:** Extracted state orchestration into `useAirQualityDashboard.ts` + `useTelemetryFeed.ts` and dimension clamping into `useCadrDimensions.ts`, wrapped presentation modules (`AqiHeroCard`, `HeroTelemetryColumn`, `HourlyTrendCard`, `PollutantGrid`, `CpcbScaleGuide`, `CpcbBreakpointsMatrix`, `Header`, `Footer`, `SidebarNav`, `DailyActionPlan`, `PlannerActionCard`, `CadrCalculatorSection`, `GeminiChat`, `ChatHeaderBar`, `CommuteMetricsCards`, `CommunityHub`, etc.) in `React.memo`.

## 2. Tiered Caching, Failover & Readiness Telemetry
- **Telemetry-Pinned SHA-256 AI Cache (`src/lib/ai/chatCache.ts`):** Bounded `64`-entry LRU (`3`-minute TTL) keyed on query hash + exact verified telemetry (`observationTime`, `aqi`, `pm25`, `freshnessStatus`) and household flags—eliminating redundant Gemini calls on repeat queries (`X-Cache: HIT`) with zero stale AQI risk.
- **Open-Meteo CAMS Caching:** `ProviderCoordinator` caches open-access CAMS Global forecasts for `10` minutes in memory (`~1 km` coordinate grid) alongside HTTP `s-maxage=300`.
- **WAQI Compliance Without Archiving:** Physical station requests strictly set `cache: 'no-store'` and never reuse cached ground payloads.
- **Gemini Failover & Zero-Cost Deterministic Engine:** `15s` request timeouts with automatic `gemini-3.5-flash-lite` backup and instant zero-cost `fallback.ts` continuity; lightweight `GET /api/health` endpoint reports live readiness and cache occupancy.
