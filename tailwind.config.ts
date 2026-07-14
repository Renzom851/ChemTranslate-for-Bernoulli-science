import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#030712",
        navy: "#07111f",
        cyanGlow: "#22d3ee",
        greenGlow: "#34d399"
      },
      boxShadow: {
        glow: "0 0 42px rgba(34, 211, 238, 0.18)",
        soft: "0 20px 80px rgba(0, 0, 0, 0.35)"
      },
      backgroundImage: {
        "lab-grid":
          "linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
