/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Figtree', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['Figtree', 'ui-monospace', 'monospace'],
        figtree: ['Figtree', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        midnight: '#0B0B0B',
        'foodwala-dark': '#0B0B0B',
        'foodwala-card': '#151515',
        'foodwala-gold': '#D6A34A',
        'foodwala-cream': '#F7EFE2',
        'foodwala-orange': '#F47B20',
        tangerine: '#F47B20',
        cream: '#F7EFE2',
        gold: '#D6A34A',
        supporting: '#A1A1AA',
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#F47B20', // FoodWala Accent Orange
          600: '#ea580c',
          700: '#c2410c',
        }
      }
    },
  },
  plugins: [],
}
