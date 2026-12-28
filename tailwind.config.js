/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0E14',
          50: '#F4F5F7',
          100: '#E4E7EC',
          400: '#5B6472',
          500: '#3A4150',
          600: '#232833',
          700: '#171B23',
          800: '#111520',
          900: '#0A0E14',
          950: '#060811',
        },
        amber: {
          DEFAULT: '#FF8A1E',
          50: '#FFF6EC',
          100: '#FFE8CC',
          200: '#FFCF99',
          300: '#FFB35C',
          400: '#FF9E38',
          500: '#FF8A1E',
          600: '#E86E00',
          700: '#C25800',
          800: '#8F4200',
        },
      },

      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },

      boxShadow: {
        card:
          '0 1px 2px rgba(10,14,20,0.04), 0 8px 24px -8px rgba(10,14,20,0.10)',
        'card-hover':
          '0 4px 8px rgba(10,14,20,0.06), 0 16px 40px -12px rgba(10,14,20,0.16)',
        glow:
          '0 0 0 1px rgba(255,138,30,0.15), 0 8px 30px -8px rgba(255,138,30,0.35)',
      },

      backgroundImage: {
        'hazard-stripe':
          'repeating-linear-gradient(135deg, rgba(255,138,30,0.9) 0px, rgba(255,138,30,0.9) 14px, rgba(10,14,20,0.9) 14px, rgba(10,14,20,0.9) 28px)',
      },

      keyframes: {
        'fade-up': {
          '0%': {
            opacity: 0,
            transform: 'translateY(12px)',
          },
          '100%': {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },

        'gauge-fill': {
          '0%': {
            strokeDashoffset: 'var(--gauge-start, 251)',
          },
          '100%': {
            strokeDashoffset: 'var(--gauge-end, 0)',
          },
        },

        'pulse-soft': {
          '0%, 100%': {
            opacity: 1,
          },
          '50%': {
            opacity: 0.55,
          },
        },
      },

      animation: {
        'fade-up': 'fade-up 0.5s ease both',
        'pulse-soft': 'pulse-soft 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};