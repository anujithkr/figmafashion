/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        boutique: {
          50: '#faf8f5',
          100: '#f5efe6',
          200: '#e5d5c0',
          300: '#d0b393',
          400: '#b89069',
          500: '#a37549',
          600: '#90613d',
          700: '#784d33',
          800: '#623f2b',
          900: '#503425',
          gold: {
            light: '#dfcfb7',
            DEFAULT: '#c5a880',
            dark: '#a88a61',
          },
          dark: {
            DEFAULT: '#111111',
            muted: '#1c1c1c',
            card: '#222222',
          }
        }
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-subtle': 'pulseSubtle 2s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [],
}
