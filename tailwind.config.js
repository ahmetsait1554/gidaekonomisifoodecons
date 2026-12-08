/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#132238',
          50: '#f2f5f9',
          100: '#e2e9f2',
          200: '#c8d5e8',
          300: '#9db6d5',
          400: '#6c92bd',
          500: '#4a729f',
          600: '#385a83',
          700: '#2c4769',
          800: '#1d3350',
          900: '#132238',
        },
        brand: {
          DEFAULT: '#E67E22',
          dark: '#D35400',
          light: '#F5A34C',
        },
        gain: '#16A34A',
        loss: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        num: ['Inter', 'Roboto', 'ui-sans-serif', 'sans-serif'],
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        ticker: 'ticker 40s linear infinite',
      },
    },
  },
  plugins: [],
};
