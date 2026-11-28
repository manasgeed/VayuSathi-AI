/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        atmo: {
          navy: "#071B2B",
          deep: "#0D2838",
          slate: "#133549",
          bg: "#F1F7F9",
          border: "#DCE8EE",
          emerald: "#10B981",
          teal: "#14D4BD",
          cyan: "#38BDF8",
        },
        aqi: {
          good: "#10B981",
          satisfactory: "#84CC16",
          moderate: "#EAB308",
          poor: "#F97316",
          veryPoor: "#EF4444",
          severe: "#7F1D1D",
        },
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Segoe UI"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Noto Sans Devanagari"',
          "sans-serif",
        ],
      },
      boxShadow: {
        "atmo-card": "0 1px 2px rgba(7, 27, 43, 0.04), 0 8px 24px -14px rgba(7, 27, 43, 0.12)",
        "atmo-hero": "0 20px 45px -20px rgba(7, 27, 43, 0.45)",
        "atmo-glow": "0 0 24px -6px rgba(20, 212, 189, 0.35)",
      },
    },
  },
  plugins: [],
};
