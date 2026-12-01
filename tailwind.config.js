/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        grid: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36abf7',
          500: '#0c8fe9',
          600: '#0271c7',
          700: '#035ba1',
          800: '#074d85',
          900: '#0b416e',
          950: '#072a4a',
        },
        navy: {
          800: '#0f172a',
          900: '#0b1120',
          950: '#060a14',
        }
      },
    },
  },
  plugins: [],
};

