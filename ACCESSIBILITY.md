# Accessibility Implementation (WCAG 2.2 AA Alignment) — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Landmarks & Keyboard Navigation
- **Skip Navigation Link (`src/app/layout.tsx`):** `<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to main content</a>` jumps directly to `<main id="main-content">`.
- **Semantic Landmarks:** Header uses `<header aria-label="VayuSathi AI application header">`, primary navigation (`SidebarNav.tsx`) uses `<nav aria-label="Main navigation tabs">`, active content region uses `<main id="main-content" role="tabpanel" tabIndex={-1} aria-labelledby="tab-...">`, and footer uses `<footer aria-label="Application footer">`.
- **Visible Focus Outlines (`src/app/globals.css`):** High-contrast `:focus-visible` `2px solid #10B981` focus rings across interactive buttons, inputs, tabs, and links.
- **Modal Keyboard Support:** `LocationSearchModal` and `OnboardingModalForm` close cleanly on `Escape` keypress and click-outside backdrop interaction.

## 2. ARIA Widget Roles, Inline Validation & Screen Reader Support
- **Module Tab Bar (`SidebarNav.tsx`) & Diurnal Windows (`DailyActionPlan.tsx`):** Implemented with `role="tablist"`, `role="tab"`, `aria-selected`, and `aria-controls`.
- **Toggle Buttons (`PersonaSwitcher.tsx`, `PledgeGridCards.tsx`):** Expose `aria-pressed` state cleanly to assistive technology.
- **Accessible Form Bounds (`CadrBoundField.tsx`, `PurifierCadrControl.tsx`):** Numeric CADR inputs associate `aria-invalid` and `aria-describedby` directly with `role="alert"` error banners and synchronized range sliders.
- **SVG Twin Representation (`Sparkline.tsx`):** Inline 24-hour PM₂.₅ / PM₁₀ SVG sparklines are marked `aria-hidden="true"` and paired with `.sr-only` text readouts conveying min, max, and latest concentrations.
- **Dynamic Live Regions (`src/app/page.tsx`):** Loading telemetry banners use `role="status" aria-live="polite"`.

## 3. Multilingual & Responsive Inclusivity
- Bilingual **English / Hindi (`हिन्दी`)** toggle (`src/lib/i18n/en.ts`, `hi.ts`) synchronizing `<html lang="en|hi">` dynamically via `useAirQualityDashboard.ts` and covering navigation tabs, AQI categories, health advisories, evaluator prompts, and community bulletins.
- Decorative vector icons inside controls carry `aria-hidden="true"` so assistive screen readers announce clean button labels without icon noise.
- Responsive mobile, tablet, laptop, and desktop layouts verified across `1440×900`, `1280×800`, `768×1024`, `390×844`, and `375×812` viewports without horizontal page overflow or inaccessible touch targets.
