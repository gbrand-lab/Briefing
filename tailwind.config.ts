import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: "#D9A928", 50: "#FFF6DC", 100: "#FBEBB9", 200: "#F5DA8A", 500: "#D9A928", 600: "#B98A12", 700: "#8A6508", 800: "#614705" },
        canvas: "#FAFAF8",
        ink: "#171717",
        muted: "#737373",
        line: "#E8E8E5",
        success: { DEFAULT: "#2F7D4F", soft: "#E9F5EE" },
        danger: { DEFAULT: "#B3412E", soft: "#FBEDEA" },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Manrope Variable"', '"Inter Variable"', "ui-sans-serif", "sans-serif"],
      },
      borderRadius: { xl: "0.875rem", lg: "0.625rem", md: "0.5rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(23,23,23,.04), 0 1px 1px rgba(23,23,23,.03)",
        lift: "0 8px 24px -12px rgba(23,23,23,.18)",
      },
    },
  },
  plugins: [animate],
};
export default config;
