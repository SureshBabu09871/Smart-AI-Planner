import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#eff8ff", 100: "#dbeefe", 500: "#0e8fd8", 600: "#0a74b5", 700: "#095c91" },
        teal: { 500: "#14b8a6", 600: "#0d9488" },
      },
      boxShadow: { soft: "0 8px 30px rgba(15, 23, 42, 0.08)" },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
