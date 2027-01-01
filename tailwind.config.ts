import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', './spa/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7f1',
          100: '#d4ecdc',
          200: '#a9d8b9',
          500: '#1f7a45',
          600: '#17663a',
          700: '#11512e',
          800: '#0c3d22',
          900: '#082a18',
        },
        accent: { 300: '#ffd970', 400: '#ffc93c', 500: '#f5b400', 600: '#d99a00' },
        // Navy and red come from the SVS Mart logo.
        navy: { 50: '#eef1fb', 600: '#1f3391', 800: '#121f5e', 900: '#0c1543' },
        offer: '#c2191f',
        mist: '#f3f6f4',
        ink: '#151b36',
      },
      fontFamily: {
        sans: ['"Anek Latin"', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
        display: ['"Anek Latin"', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      maxWidth: { site: '1280px' },
      boxShadow: { card: '0 0 0 1px rgba(21,27,54,.09)', pop: '0 12px 32px -8px rgba(12,21,67,.28)' },
      transitionTimingFunction: { out: 'cubic-bezier(0.23, 1, 0.32, 1)', drawer: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    },
  },
  plugins: [],
};
export default config;
