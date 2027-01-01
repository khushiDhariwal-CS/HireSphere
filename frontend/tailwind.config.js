/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Playfair Display Variable"', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#E7F3E9', 100: '#D2EBDD', 200: '#BEDFCE', 300: '#9ECBB9',
          400: '#65A99A', 500: '#398578', 600: '#16665D', 700: '#10594F',
          800: '#12473F', 900: '#18312E',
        },
        slate: {
          50: '#F6F5EF', 100: '#F0F1EB', 200: '#D9DFD7', 300: '#B7C8BF',
          400: '#748782', 500: '#516764', 600: '#435B57', 700: '#304A45',
          800: '#233D39', 900: '#18312E', 950: '#102723',
        },
        surface: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
        },
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        card: '0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -2px rgba(15, 23, 42, 0.03)',
        elevated: '0 12px 32px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};
