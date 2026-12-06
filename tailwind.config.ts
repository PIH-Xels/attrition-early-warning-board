import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { navy: "#16305c", accent: "#2f5ea8", canvas: "#f3f5f9", ink: "#1b2438", muted: "#6b7794", line: "#e3e8f1" },
    fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
    boxShadow: { card: "0 1px 2px rgba(22,48,92,.05), 0 4px 16px rgba(22,48,92,.05)" },
    borderRadius: { card: "16px" }
  } },
  plugins: []
} satisfies Config;
