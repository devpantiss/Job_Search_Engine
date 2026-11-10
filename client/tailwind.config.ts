import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#0A0C10",
        surface: "#111318",
        elevated: "#1A1D26",
        border: "#2A2D3A",
        // Same brand as the dashboard: cobalt blue + safety yellow.
        primary: {
          DEFAULT: "#2454E6",
          hover: "#1D45C4",
          light: "#7DA2FF",
          dark: "#1A3BA8",
        },
        accent: "#F2B418",
        success: "#10B981",
        danger: "#EF4444",
        text: {
          primary: "#F1F5F9",
          secondary: "#94A3B8",
          muted: "#8391A6",
          faint: "#2A2D3A",
        },
        sector: {
          mining: "#F59E0B",
          aluminium: "#94A3B8",
          shipping: "#0EA5E9",
          petroleum: "#EA580C",
          logistics: "#16A34A",
          automotive: "#7C3AED",
        },
        glass: {
          DEFAULT: "rgba(17,19,24,0.7)",
          light: "rgba(255,255,255,0.04)",
          dark: "rgba(5,7,10,0.85)",
        },
      },
      fontFamily: {
        sans: ["\"Inter Variable\"", "Inter", "system-ui", "sans-serif"],
        mono: ["\"JetBrains Mono\"", "ui-monospace", "monospace"],
        display: ["\"Archivo Variable\"", "\"Inter Variable\"", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["10px", { lineHeight: "16px" }],
        "3xs": ["9px", { lineHeight: "14px" }],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(37,99,235,0.25), 0 0 20px rgba(37,99,235,0.15)",
        "glow-lg": "0 0 0 1px rgba(37,99,235,0.35), 0 0 40px rgba(37,99,235,0.2)",
        "glow-amber": "0 0 0 1px rgba(245,158,11,0.25), 0 0 20px rgba(245,158,11,0.12)",
        "glow-emerald": "0 0 0 1px rgba(16,185,129,0.25), 0 0 16px rgba(16,185,129,0.1)",
        card: "0 1px 3px rgba(0,0,0,0.4), 0 4px 16px rgba(0,0,0,0.3)",
        "card-hover": "0 4px 8px rgba(0,0,0,0.5), 0 16px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)",
        elevated: "0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
        "inner-glow": "inset 0 0 24px rgba(37,99,235,0.08)",
        none: "none",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "mesh-blue":
          "radial-gradient(ellipse at 20% 20%, rgba(37,99,235,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(56,189,248,0.08) 0%, transparent 60%)",
        "mesh-amber":
          "radial-gradient(ellipse at 30% 30%, rgba(245,158,11,0.1) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(251,191,36,0.05) 0%, transparent 60%)",
        "dot-grid":
          "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
        "line-grid":
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in-down": "fadeInDown 0.4s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fadeIn 0.4s ease both",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
        float: "float 3s ease-in-out infinite",
        "spin-slow": "spin-slow 8s linear infinite",
        shimmer: "shimmer 1.5s linear infinite",
        "shimmer-h": "shimmerH 2s linear infinite",
        "gradient-shift": "gradient-shift 4s ease infinite",
        "bounce-soft": "bounce-soft 2s ease-in-out infinite",
        "slide-in-right": "slide-in-right 0.35s cubic-bezier(0.16,1,0.3,1) both",
        "slide-in-up": "slide-in-up 0.35s cubic-bezier(0.16,1,0.3,1) both",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "count-up": "count-up 0.6s cubic-bezier(0.16,1,0.3,1) both",
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeInDown: {
          from: { opacity: "0", transform: "translateY(-16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.92)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        shimmerH: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "gradient-shift": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "slide-in-right": {
          from: { opacity: "0", transform: "translateX(100%)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-up": {
          from: { opacity: "0", transform: "translateY(100%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "bounce-soft": {
          "0%, 100%": { transform: "translateY(0)", animationTimingFunction: "ease-out" },
          "50%": { transform: "translateY(-8px)", animationTimingFunction: "ease-in" },
        },
        "pulse-glow": {
          "0%, 100%": {
            boxShadow: "0 0 0 1px rgba(37,99,235,0.25), 0 0 20px rgba(37,99,235,0.15)",
          },
          "50%": {
            boxShadow: "0 0 0 1px rgba(37,99,235,0.45), 0 0 24px rgba(37,99,235,0.3)",
          },
        },
        "count-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "in-out-circ": "cubic-bezier(0.85, 0, 0.15, 1)",
      },
      backdropBlur: {
        xs: "2px",
        "2xl": "40px",
        "3xl": "64px",
      },
      opacity: {
        "2": "0.02",
        "3": "0.03",
        "4": "0.04",
        "6": "0.06",
        "7": "0.07",
        "8": "0.08",
        "9": "0.09",
        "11": "0.11",
        "12": "0.12",
        "14": "0.14",
        "16": "0.16",
        "18": "0.18",
        "22": "0.22",
        "24": "0.24",
        "28": "0.28",
        "32": "0.32",
        "36": "0.36",
        "38": "0.38",
        "42": "0.42",
        "48": "0.48",
        "55": "0.55",
        "65": "0.65",
        "85": "0.85",
        "88": "0.88",
        "92": "0.92",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
