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
        cream: '#faf8f2',
        ink: '#1c2420',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      maxWidth: { site: '1280px' },
      boxShadow: { card: '0 1px 2px rgba(16,40,24,.06), 0 4px 14px rgba(16,40,24,.06)' },
    },
  },
  plugins: [],
};
export default config;
