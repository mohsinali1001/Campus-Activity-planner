/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0B2239', 800: '#12304F', 700: '#17406B', 500: '#41566B', 300: '#8A9BAD' },
        beacon: { DEFAULT: '#1F6FD1', dark: '#1859A8', light: '#E3EEFB' },
        mist: '#EEF3F8',
        signal: { DEFAULT: '#B45309', light: '#FFF4E0', border: '#F2C275' },
        ok: { DEFAULT: '#1E7B50', light: '#E3F5EC' },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
