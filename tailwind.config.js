/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        barlow: ["Barlow_400Regular"],
        "barlow-medium": ["Barlow_500Medium"],
        "barlow-semibold": ["Barlow_600SemiBold"],
        "barlow-bold": ["Barlow_700Bold"],
        "barlow-condensed": ["BarlowCondensed_400Regular"],
        "barlow-condensed-medium": ["BarlowCondensed_500Medium"],
        "barlow-condensed-semibold": ["BarlowCondensed_600SemiBold"],
        "barlow-condensed-bold": ["BarlowCondensed_700Bold"],
      },
      colors: {
        primary: "#F97316",
        secondary: "#FB923C",
        cta: "#22C55E",
        background: "#F9FAFB",
        dark: "#1F2937",
      },
    },
  },
  plugins: [],
};
