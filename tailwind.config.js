/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pedi: {
          50:  '#e6f7f6',
          100: '#ccefed',
          200: '#99dfdb',
          300: '#66cfc9',
          400: '#33bfb7',
          500: '#00a99d',
          600: '#008880',
          700: '#006660',
          800: '#004440',
          900: '#002220',
        },
        'pedi-orange': {
          50:  '#fff8ed',
          100: '#fef0d6',
          200: '#fdd9a0',
          300: '#fcbc5e',
          400: '#f99e2a',
          500: '#f4831a',
          600: '#d96310',
          700: '#b44610',
          800: '#903614',
          900: '#762e13',
        },
      },
      keyframes: {
        wiggle: {
          '0%, 60%, 100%': { transform: 'rotate(0deg)' },
          '15%': { transform: 'rotate(-14deg)' },
          '30%': { transform: 'rotate(10deg)' },
          '45%': { transform: 'rotate(-6deg)' },
        },
        confetti: {
          '0%': { opacity: '1', transform: 'translate(0, 0) scale(0.4)' },
          '100%': { opacity: '0', transform: 'translate(var(--dx), var(--dy)) scale(1)' },
        },
      },
      animation: {
        wiggle: 'wiggle 1.2s ease-in-out 0.4s 2',
        confetti: 'confetti 0.9s ease-out 0.4s both',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
