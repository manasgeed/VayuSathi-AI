// ============================================================
// src/app/layout.tsx
// Root Next.js App Router layout with WCAG skip-to-content link and fonts
// ============================================================

import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VayuSathi AI — Atmospheric Intelligence & Household Air Quality Assistant',
  description:
    'A household-first atmospheric intelligence platform for Indian families navigating severe winter smog and urban air pollution. Live environmental telemetry, CPCB breakpoint engine, CADR room calculator, clean commute optimizer, and Gemini GenAI assistant.',
  keywords: [
    'AQI India',
    'CPCB Air Quality Index',
    'Delhi Air Pollution',
    'Winter Smog Assistant',
    'CADR Calculator',
    'VayuSathi AI',
    'Atmospheric Intelligence',
    'PromptWars 2026',
  ],
  authors: [{ name: 'VayuSathi Engineering Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full flex flex-col font-sans bg-[#F1F7F9] text-[#071B2B] antialiased selection:bg-[#14D4BD]/30 selection:text-[#071B2B]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#071B2B] focus:text-[#14D4BD] focus:border focus:border-[#14D4BD] focus:rounded-xl focus:shadow-lg focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
