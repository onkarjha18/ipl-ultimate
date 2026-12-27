/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        stadium: {
          950: '#050811',
          900: '#090F1E',
          850: '#0E172C',
          800: '#14203B',
        },
        gold: {
          400: '#FCD34D',
          500: '#F5B301',
          600: '#D99100',
        },
      },
    },
  },
  plugins: [],
};
