import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      colors: {
        cream: "#FFF9F2",
        panel: "rgba(255, 255, 255, 0.82)",
        "pastel-pink": "#FFE4E1",
        "pastel-yellow": "#FFF4CC",
        "pastel-purple": "#EDE4FF",
        "pastel-green": "#7BC47F",
        "pastel-green-light": "#E8F5E9",
        "pastel-orange": "#FFE8D6",
        "pastel-peach": "#FFD4B8",
        "text-primary": "#3D3D3D",
        "text-secondary": "#6B6B6B",
        "text-muted": "#9A9A9A",
      },
      boxShadow: {
        panel: "0 8px 32px rgba(0, 0, 0, 0.08)",
        card: "0 2px 12px rgba(0, 0, 0, 0.06)",
      },
      borderRadius: {
        panel: "2rem",
        card: "1.25rem",
        chip: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;
