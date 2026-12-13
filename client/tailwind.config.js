/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14213D',
        cobalt: { DEFAULT: '#2F4BFF', dark: '#2338D6', soft: '#E9ECFF' },
        signal: '#FFB703',
        mist: '#F4F6F8',
        line: '#E2E6EC',
        ok: '#1B9A6C',
        bad: '#D64545',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
