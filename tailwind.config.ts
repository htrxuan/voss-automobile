import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f6f5f3",
        surface: "#ffffff",
        ink: "#17181a",
        muted: "#5b5d61",
        muted2: "#7a7c80",
        faint: "#8a8c8f",
        faint2: "#9a9c9f",
        label: "#4a4c50",
        line: "#e5e3dd",
        divider: "#eeece7",
        inputline: "#d9d7d1",
        btnline: "#cfcdc7",
        syncbg: "#ecebe6",
        dark: "#1a1b1d",
        ondark: "#f3f2ef",
        ondarkmuted: "#b7b8bb",
        ondarkfaint: "#9fa1a4",
        darkline: "#33363a",
        darkline2: "#2c2e31"
      },
      fontFamily: {
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
        sans: ["var(--font-instrument)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SF Mono", "Menlo", "monospace"]
      },
      borderRadius: {
        DEFAULT: "4px",
        sm: "3px",
        xs: "2px"
      },
      keyframes: {
        "voss-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.25" }
        },
        "gallery-fade": {
          "0%": { opacity: "0", transform: "scale(1.015)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        }
      },
      animation: {
        "voss-pulse": "voss-pulse 2s infinite",
        "gallery-fade": "gallery-fade 350ms ease-out"
      }
    }
  },
  plugins: []
};

export default config;
