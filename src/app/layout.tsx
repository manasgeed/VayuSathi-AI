import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VayuSathi AI — Urban Air Quality & Household Decision Assistant',
  description:
    'A household-first environmental intelligence platform for Indian families navigating severe winter smog and urban air pollution. Real-time CPCB NAQI calculations, CADR room calculator, clean commute optimizer, and Gemini GenAI assistant.',
  keywords: [
    'AQI India',
    'CPCB Air Quality Index',
    'Delhi Air Pollution',
    'Winter Smog Assistant',
    'CADR Calculator',
    'VayuSathi AI',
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
      <body className="min-h-full flex flex-col antialiased selection:bg-emerald-500 selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-700 focus:text-white focus:rounded-lg focus:shadow-lg focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
