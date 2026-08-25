import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F5F1EB",
        surface: "#FFFFFF",
        primary: "#2C4A6B",
        accent: "#C9A66B",
        text: "#1A1A1A",
        "text-2": "#4A4A4A",
        border: "#E5DDD1",
        terracotta: "#8C3A2B",
        "terracotta-soft": "#F0E2DD",
        "gold-soft": "#F2E9D8",
        "indigo-soft": "#E8EDF2",
      },
      fontFamily: {
        display: ["var(--font-montserrat)", "sans-serif"],
        body: ["var(--font-montserrat)", "sans-serif"],
        mono: ["var(--font-montserrat)", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "4px",
        card: "16px",
      },
      boxShadow: {
        none: "none",
      },
      maxWidth: {
        shell: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
