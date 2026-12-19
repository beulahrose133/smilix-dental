/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#0D9488',
          tealLight: '#14B8A6',
          tealDark: '#0F766E',
          sky: '#0284C7',
          skySoft: '#E0F2FE',
          skyMist: '#F0F9FF',
          navy: '#0F172A',
          slate: '#475569',
          surface: '#F8FAFC',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -10px rgba(15, 23, 42, 0.08)',
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 10px 24px -12px rgba(13, 148, 136, 0.12)',
      },
      animation: {
        marquee: 'marquee 34s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
