import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // HH Goa 2026 brand tokens — sourced from the official site (hhgoa.com)
        hh: {
          green: "#0B4D34",      // primary background — deep forest green
          "green-deep": "#062F20", // darkest shade, panels/footer
          "green-mid": "#146B47",  // mid green for illustrated layers
          yellow: "#F5CB1B",     // primary accent — mustard/gold
          "yellow-soft": "#FBE28A",
          pink: "#EC1876",       // secondary accent — hot pink / sticker badge
          "pink-deep": "#B60F58",
          cream: "#F7F3E8",      // off-white for light surfaces
          ink: "#08150F",        // near-black outline colour used across illustrations
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        mono: ["var(--font-space-mono)", "ui-monospace", "monospace"],
        sticker: ["var(--font-mukta)", "sans-serif"],
      },
      backgroundImage: {
        "hh-grain": "radial-gradient(circle at 1px 1px, rgba(247,243,232,0.06) 1px, transparent 0)",
      },
      keyframes: {
        rise: {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "sun-pulse": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-1.5deg)" },
          "50%": { transform: "rotate(1.5deg)" },
        },
        "badge-pop": {
          "0%": { transform: "scale(0.6) rotate(-14deg)", opacity: "0" },
          "70%": { transform: "scale(1.08) rotate(-8deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(-8deg)", opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        rise: "rise 0.6s cubic-bezier(0.16,1,0.3,1) both",
        "sun-pulse": "sun-pulse 6s ease-in-out infinite",
        sway: "sway 5s ease-in-out infinite",
        "badge-pop": "badge-pop 0.55s cubic-bezier(0.34,1.56,0.64,1) both",
        marquee: "marquee 22s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
