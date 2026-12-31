/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lavender: {
          DEFAULT: '#B99BCB',
          50: '#F9F6FB',
          100: '#F2EBF6',
          200: '#E2D3EB',
          300: '#CDB4DC',
          400: '#B99BCB',
          500: '#9F7BB5',
          600: '#825C99',
        },
        pastelPink: {
          DEFAULT: '#F4CADD',
          50: '#FEF7FA',
          100: '#FCEEF4',
          200: '#F8DCE9',
          300: '#F4CADD',
          400: '#EBABC9',
        },
        cream: {
          DEFAULT: '#FFF9F5',
          50: '#FFFFFF',
          100: '#FFF9F5',
          200: '#FDF0E8',
        },
        roseAccent: {
          DEFAULT: '#D98BA6',
          500: '#D98BA6',
          600: '#C46F8D',
        },
        charcoal: {
          DEFAULT: '#302C35',
          light: '#5A5362',
          muted: '#8A8194',
        },
        night: {
          bg: '#18151D',
          card: '#221E29',
          border: '#322C3C',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        telugu: ['"Noto Sans Telugu"', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -6px rgba(48, 44, 53, 0.06), 0 2px 8px -2px rgba(185, 155, 203, 0.12)',
        glow: '0 10px 35px -5px rgba(217, 139, 166, 0.25)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
