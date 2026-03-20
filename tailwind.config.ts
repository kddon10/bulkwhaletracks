import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Background layers
        bg: {
          base: "#080B10",       // Deepest background
          surface: "#0D1117",    // Card/panel bg
          elevated: "#111827",   // Raised panels
          overlay: "#1A2235",    // Hover/selected states
          border: "#1E2D42",     // Subtle borders
        },
        // Brand accent — electric cyan
        brand: {
          DEFAULT: "#00D4FF",
          dim: "#00A8CC",
          glow: "rgba(0,212,255,0.15)",
          muted: "rgba(0,212,255,0.08)",
        },
        // PnL colors
        bull: {
          DEFAULT: "#00E5A0",
          dim: "#00B87D",
          muted: "rgba(0,229,160,0.1)",
          glow: "rgba(0,229,160,0.2)",
        },
        bear: {
          DEFAULT: "#FF3B5C",
          dim: "#CC2E49",
          muted: "rgba(255,59,92,0.1)",
          glow: "rgba(255,59,92,0.2)",
        },
        // Warning / neutral
        warn: {
          DEFAULT: "#F59E0B",
          muted: "rgba(245,158,11,0.1)",
        },
        // Text hierarchy
        text: {
          primary: "#E8EDF5",
          secondary: "#8A9BB5",
          muted: "#4A5A72",
          inverse: "#080B10",
        },
      },

      fontFamily: {
        // Display font — sharp, technical
        display: ["'Share Tech Mono'", "monospace"],
        // Body font — clean, readable
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        // Monospace for numbers
        mono: ["'JetBrains Mono'", "monospace"],
      },

      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "1rem" }],
      },

      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(30,45,66,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30,45,66,0.3) 1px, transparent 1px)",
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "surface-gradient":
          "linear-gradient(135deg, #0D1117 0%, #111827 100%)",
        "brand-gradient":
          "linear-gradient(135deg, #00D4FF 0%, #0088FF 100%)",
        "bull-gradient":
          "linear-gradient(135deg, #00E5A0 0%, #00B87D 100%)",
        "bear-gradient":
          "linear-gradient(135deg, #FF3B5C 0%, #CC2E49 100%)",
      },

      backgroundSize: {
        grid: "24px 24px",
      },

      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(30,45,66,0.8)",
        "card-hover": "0 4px 20px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,212,255,0.2)",
        brand: "0 0 20px rgba(0,212,255,0.3), 0 0 40px rgba(0,212,255,0.1)",
        bull: "0 0 20px rgba(0,229,160,0.3)",
        bear: "0 0 20px rgba(255,59,92,0.3)",
        "inner-dark": "inset 0 1px 3px rgba(0,0,0,0.5)",
        glow: "0 0 30px rgba(0,212,255,0.2)",
      },

      borderRadius: {
        "4xl": "2rem",
      },

      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "ping-slow": "ping 2s cubic-bezier(0,0,0.2,1) infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
        ticker: "ticker 20s linear infinite",
        shimmer: "shimmer 1.5s infinite",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
      },

      keyframes: {
        slideIn: {
          from: { transform: "translateX(-10px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        ticker: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        glowPulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },

      backdropBlur: {
        xs: "2px",
      },

      transitionTimingFunction: {
        spring: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      },
    },
  },
  plugins: [],
};

export default config;
