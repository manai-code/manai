import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f4f1ec",
          100: "#e7e0d4",
          800: "#1c1914",
          900: "#12100d",
          950: "#0b0a08",
        },
        gold: {
          400: "#d4b483",
          500: "#c4a068",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};

export default config;
