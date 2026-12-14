import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F5F0E8",
        surface: "#FFFFFF",
        ink: "#2D2D2D",
        "ink-soft": "#444444",
        line: "#E4DCCF",
        teal: "#4ECDC4",
        sky: "#45B7D1",
        coral: "#FF6B6B",
        mint: "#96CEB4",
        peach: "#E8A87C",
        sun: "#FFD93D",
        success: "#43A047",
        danger: "#E53935",
      },
      borderRadius: {
        card: "1.5rem",
        key: "1rem",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Noto Sans",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
