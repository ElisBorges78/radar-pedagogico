/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Lato', 'system-ui', 'sans-serif'],
      },
      colors: {
        ocean: {
          950: '#0a1628',
          900: '#0d1f3c',
          800: '#122a52',
          700: '#1a3a6b',
          600: '#1e4d8a',
          500: '#2563a8',
          400: '#4d8fc9',
          300: '#80b4de',
          200: '#b3d3ef',
          100: '#d9ebf7',
          50:  '#eef6fb',
        },
        sand: {
          900: '#4a3728',
          800: '#6b4f37',
          700: '#8a6548',
          600: '#a67c5a',
          500: '#c49a78',
          400: '#d9b99a',
          300: '#e8d3be',
          200: '#f2e6d8',
          100: '#f9f3ed',
          50:  '#fdf9f6',
        },
        mangrove: {
          900: '#1a2e1a',
          800: '#243d24',
          700: '#2e5230',
          600: '#3a6b3d',
          500: '#4a8a4e',
          400: '#6aaa6e',
          300: '#94c997',
          200: '#bde0bf',
          100: '#dcf0dd',
          50:  '#eef8ef',
        },
      },
    },
  },
  plugins: [],
};
