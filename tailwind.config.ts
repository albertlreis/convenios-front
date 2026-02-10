import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(22 25% 82%)",
        input: "hsl(22 25% 82%)",
        ring: "hsl(16 70% 45%)",
        background: "hsl(36 33% 97%)",
        foreground: "hsl(18 33% 15%)",
        primary: {
          DEFAULT: "hsl(16 70% 45%)",
          foreground: "hsl(36 33% 97%)"
        },
        secondary: {
          DEFAULT: "hsl(205 35% 30%)",
          foreground: "hsl(36 33% 97%)"
        },
        muted: {
          DEFAULT: "hsl(35 32% 90%)",
          foreground: "hsl(21 20% 40%)"
        },
        accent: {
          DEFAULT: "hsl(46 100% 68%)",
          foreground: "hsl(24 25% 20%)"
        },
        destructive: {
          DEFAULT: "hsl(0 72% 51%)",
          foreground: "hsl(36 33% 97%)"
        },
        card: {
          DEFAULT: "hsl(36 33% 99%)",
          foreground: "hsl(18 33% 15%)"
        }
      },
      borderRadius: {
        lg: "0.9rem",
        md: "0.6rem",
        sm: "0.4rem"
      },
      boxShadow: {
        card: "0 10px 30px rgba(0, 0, 0, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;