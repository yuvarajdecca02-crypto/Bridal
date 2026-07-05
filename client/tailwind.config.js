/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        blush: {
          50: "#fdf3f4",
          100: "#fbe6e9",
          200: "#f5c9d1",
          300: "#eda3b1",
          400: "#e0748c",
          500: "#cf4d6c",
          600: "#b23456",
          700: "#932a48",
          800: "#7a2740",
          900: "#69243a",
        },
        gold: {
          50: "#fdf9ee",
          100: "#f9edc9",
          200: "#f2d98d",
          300: "#eabf4f",
          400: "#e2a728",
          500: "#c88a1a",
          600: "#a56815",
          700: "#824b16",
          800: "#6b3c18",
          900: "#5b3218",
        },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "serif"],
      },
    },
  },
  plugins: [],
};
