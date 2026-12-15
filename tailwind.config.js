/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FAFAFA",
          dark: "#0A0A0A",
        },
        ink: {
          DEFAULT: "#0A0A0A",
          dark: "#FAFAFA",
        },
        muted: {
          DEFAULT: "#737373",
          dark: "#A3A3A3",
        },
        line: {
          DEFAULT: "#E5E5E5",
          dark: "#262626",
        },
        accent: {
          DEFAULT: "#2563EB",
          soft: "#16A34A",
        },
      },
      fontFamily: {
        display: ['"Instrument Sans"', "system-ui", "sans-serif"],
        body: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s ease-out both",
        "fade-in": "fade-in 0.4s ease-out both",
      },
    },
  },
  plugins: [],
}
