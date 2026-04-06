/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF6B35',
          navy: '#1B2B4B',
          'navy-light': '#2D4270',
          'orange-light': '#FF8C5A',
          'orange-dark': '#E55520',
        },
      },
    },
  },
  plugins: [],
}
