/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: '#54216D',
          'purple-dark': '#3D1552',
          'purple-light': '#F6F0FA',
          pink: '#E94B91',
          'pink-dark': '#D0347A',
          'pink-light': '#FDF1F7',
          lavender: '#F8F5FC',
          charcoal: '#27232F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(84, 33, 109, 0.14)',
        card: '0 4px 20px rgba(84, 33, 109, 0.08)',
      },
    },
  },
  plugins: [],
};
