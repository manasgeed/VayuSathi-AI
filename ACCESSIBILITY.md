# Accessibility Implementation (WCAG 2.2 AA Alignment) — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Landmarks & Keyboard Navigation
- **Skip Navigation Link (`src/app/layout.tsx`):** `<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to main content</a>` jumps directly to `<main id="main-content">`.
- **Semantic Landmarks:** Header uses `<header aria-label="VayuSathi AI application header">`, primary navigation uses `<nav aria-label="Main navigation tabs">`, active content region uses `<main id="main-content" role="tabpanel" tabIndex={-1} aria-labelledby="tab-...">`, and footer uses `<footer aria-label="Application footer">`.
- **Visible Focus Outlines (`src/app/globals.css`):** High-contrast `:focus-visible` `2px solid #059669` focus rings across interactive buttons, inputs, tabs, and links.
- **Modal Keyboard Support:** `LocationSearchModal` and `OnboardingModal` close on `Escape` keypress cleanly.

## 2. ARIA Widget Roles & Screen Reader Support
- **Module Tab Bar (`src/app/page.tsx`) & Diurnal Windows (`DailyActionPlan.tsx`):** Implemented with `role="tablist"`, `role="tab"`, `aria-selected`, and `aria-controls`.
- **Toggle Buttons (`PersonaSwitcher.tsx`, `CommunityHub.tsx`):** Expose `aria-pressed` state cleanly to assistive tech.
- **SVG Twin Representation (`Sparkline.tsx`):** Inline 24-hour PM₂.₅ / PM₁₀ SVG sparklines are marked `aria-hidden="true"` and paired with `.sr-only` text readouts conveying min, max, and latest concentrations.
- **Dynamic Live Regions (`src/app/page.tsx`):** Loading telemetry banners use `role="status" aria-live="polite"`.

## 3. Multilingual & Mobile Inclusivity
- Bilingual **English / Hindi (`हिन्दी`)** toggle (`src/lib/i18n/en.ts`, `hi.ts`) covering tabs, AQI categories, health advisories, evaluator prompts, and community bulletins.
- Responsive mobile layout tested at `390x844` without header clipping or unreadable touch targets.
