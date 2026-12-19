import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1B2559", 700: "#24306B", 900: "#121A42" },
        sky: { DEFAULT: "#6FA8FF", 50: "#F2F7FF", 100: "#E3EEFF", 200: "#C7DCFF" },
        coral: { DEFAULT: "#FF5D3A", 50: "#FFF1EC" },
        cream: "#FBFAF7",
        azure: { DEFAULT: "#3B6FE0", 600: "#2F5BC2" },
        line: "#E7E9F0",
      },
      fontFamily: {
        display: ["Unbounded", "system-ui", "sans-serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(27,37,89,0.18)",
        card: "0 2px 10px rgba(27,37,89,0.06), 0 18px 40px -20px rgba(27,37,89,0.25)",
      },
      keyframes: {
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        fadeUp: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        wordIn: { from: { opacity: "0", transform: "translateY(60%)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        fadeUp: "fadeUp .5s ease-out both",
        wordIn: "wordIn .45s cubic-bezier(.2,.8,.2,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
