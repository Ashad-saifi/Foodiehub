/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Times New Roman"', 'Times', 'serif'],
        display: ['"Righteous"', 'Trebuchet MS', 'sans-serif'],
      },
      colors: {
        brand: '#2F624B',
        'brand-dark': '#214737',
        'gradient-start': '#315F4B',
        'gradient-end': '#C46448',
        gray: {
          50: '#F5F7F2', 100: '#E9EDE6', 200: '#D7DED4', 300: '#BDC8BC',
          400: '#879487', 500: '#68766B', 600: '#506054', 700: '#3A4A3E',
          800: '#29392F', 900: '#1D2B23',
        },
        slate: {
          50: '#F4F7F3', 100: '#E8EEE8', 200: '#D4DED6', 300: '#BAC9BE',
          400: '#839487', 500: '#64776A', 600: '#4B6052', 700: '#354A3C',
          800: '#25382C', 900: '#1A2C21',
        },
        orange: {
          50: '#EFF5EF', 100: '#DFEBE0', 200: '#C1D8C5', 300: '#9CBDA3',
          400: '#6F9B7D', 500: '#4E7E60', 600: '#3D694F', 700: '#31563F',
          800: '#294635', 900: '#20392C',
        },
        rose: {
          50: '#FBF0EC', 100: '#F5DED5', 200: '#E9BFB0', 300: '#D99882',
          400: '#CE8067', 500: '#C46448', 600: '#AF5038', 700: '#913F2E',
          800: '#77362B', 900: '#612F27',
        },
        amber: {
          50: '#FCF7E9', 100: '#F7EBC7', 200: '#EFD891', 300: '#E5C05F',
          400: '#D9AA3F', 500: '#C9932C', 600: '#A97824', 700: '#865F20',
          800: '#6E4E20', 900: '#5C421F',
        },
        red: {
          50: '#FBF0EC', 100: '#F5DED5', 200: '#E9BFB0', 300: '#D99882',
          400: '#CE8067', 500: '#C46448', 600: '#AF5038', 700: '#913F2E',
          800: '#77362B', 900: '#612F27',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-in': 'slideIn 0.6s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'scale-in': 'scaleIn 0.4s ease-out',
        'flip': 'flip 0.6s ease-in-out',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '50%': { transform: 'rotateY(90deg)' },
          '100%': { transform: 'rotateY(0deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      backgroundSize: {
        'shimmer': '1000px 100%',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(255, 107, 107, 0.3)',
        'glow-lg': '0 0 40px rgba(255, 107, 107, 0.2)',
      },
      transitionDuration: {
        '400': '400ms',
      },
      }
    },
  
  plugins: [],

  }