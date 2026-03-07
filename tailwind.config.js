/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: "#FFF8F0",
          100: "#FFF0DB",
          200: "#FFE0B2",
          300: "#FFCC80",
          400: "#FFB74D",
          500: "#FF9933",
          600: "#FB8C00",
          700: "#EF6C00",
          800: "#E65100",
          900: "#BF360C",
        },
        maroon: {
          50: "#FCE4EC",
          100: "#F8BBD0",
          200: "#F48FB1",
          300: "#E57373",
          400: "#C62828",
          500: "#800020",
          600: "#6A001A",
          700: "#550015",
          800: "#400010",
          900: "#2B000B",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "serif"],
        body: ['"Nunito"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
