import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        hush: {
          bg: "#0D0F12",
          panel: "#14171D",
          card: "#1C2029",
          elevated: "#222733",
          indigo: "#6366F1",
          sage: "#34D399",
          amber: "#FBBF24",
          rose: "#F43F5E",
          border: "rgba(255, 255, 255, 0.07)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        calm: "0 1px 2px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.07)",
        glow: "0 0 24px rgba(99, 102, 241, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
