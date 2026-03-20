import type { Config } from "tailwindcss";

const color = (token: string) => `rgb(var(${token}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree"', "sans-serif"]
      },
      colors: {
        border: color("--border"),
        borderStrong: color("--border-strong"),
        input: color("--input"),
        ring: color("--ring"),
        background: color("--background"),
        foreground: color("--foreground"),
        tablehead: color("--table-header"),
        link: {
          DEFAULT: color("--link"),
          hover: color("--link-hover")
        },
        surface: {
          DEFAULT: color("--surface"),
          foreground: color("--surface-foreground")
        },
        primary: {
          DEFAULT: color("--primary"),
          foreground: color("--primary-foreground"),
          hover: color("--primary-hover")
        },
        secondary: {
          DEFAULT: color("--secondary"),
          foreground: color("--secondary-foreground")
        },
        muted: {
          DEFAULT: color("--muted"),
          foreground: color("--muted-foreground")
        },
        accent: {
          DEFAULT: color("--accent"),
          foreground: color("--accent-foreground")
        },
        info: {
          DEFAULT: color("--info"),
          foreground: color("--info-foreground")
        },
        success: {
          DEFAULT: color("--success"),
          foreground: color("--success-foreground")
        },
        warning: {
          DEFAULT: color("--warning"),
          foreground: color("--warning-foreground")
        },
        destructive: {
          DEFAULT: color("--destructive"),
          foreground: color("--destructive-foreground")
        },
        card: {
          DEFAULT: color("--card"),
          foreground: color("--card-foreground")
        },
        sidebar: {
          DEFAULT: color("--sidebar"),
          foreground: color("--sidebar-foreground"),
          accent: color("--sidebar-accent"),
          "accent-foreground": color("--sidebar-accent-foreground"),
          border: color("--sidebar-border"),
          ring: color("--sidebar-ring")
        }
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "calc(var(--radius-xl) + 0.5rem)"
      },
      boxShadow: {
        card: "var(--shadow-card)",
        soft: "var(--shadow-soft)",
        elevated: "var(--shadow-elevated)",
        sidebar: "var(--shadow-sidebar)"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" }
        }
      },
      animation: {
        shimmer: "shimmer 2s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
