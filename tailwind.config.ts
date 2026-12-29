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
        archive: {
          bg: "#09090b",
          surface: "#111114",
          elevated: "#18181c",
          border: "#26262c",
          "border-strong": "#3a3a44",
          text: "#f4f4f5",
          muted: "#a1a1aa",
          subtle: "#71717a",
          accent: "#e4e4e7",
          dead: "#dc2626",
          zombie: "#d97706",
          pivoted: "#a1a1aa",
          acquired: "#71717a",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
