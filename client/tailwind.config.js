/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        blueprint: {
          950: "#070C14",
          900: "#0B1220",
          800: "#111B2E",
          700: "#182640",
          600: "#233257",
          line: "#2A3F63",
        },
        steel: {
          400: "#7FA8C9",
          500: "#4A7FA7",
          600: "#3A6389",
        },
        safety: {
          400: "#FFB84D",
          500: "#F5A623",
          600: "#D98A0F",
        },
        concrete: {
          100: "#E8E6E1",
          300: "#C7C3BB",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'IBM Plex Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      backgroundImage: {
        "blueprint-grid":
          "linear-gradient(rgba(127,168,201,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(127,168,201,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};
