import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#050609',
          900: '#090b10',
          850: '#0e1118',
          800: '#141923',
          700: '#1d2433',
          600: '#283145',
        },
        vault: {
          red: '#e50914',
          cyan: '#22d3ee',
          amber: '#f59e0b',
          rose: '#f43f5e',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-outfit)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-vignette':
          'linear-gradient(90deg, #050609 0%, rgba(5,6,9,0.92) 28%, rgba(5,6,9,0.5) 60%, rgba(5,6,9,0.18) 100%)',
        'hero-bottom':
          'linear-gradient(180deg, rgba(5,6,9,0.4) 0%, rgba(5,6,9,0) 30%, rgba(5,6,9,0.85) 82%, #050609 100%)',
      },
      boxShadow: {
        'glow-red': '0 0 26px -4px rgba(229, 9, 20, 0.55)',
        'glow-red-soft': '0 0 20px -4px rgba(229, 9, 20, 0.35)',
        'card-hover': '0 22px 45px -12px rgba(0, 0, 0, 0.85)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        heartPop: {
          '0%': { transform: 'scale(0.8)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.45s ease-out both',
        'scale-in': 'scaleIn 0.25s ease-out both',
        shimmer: 'shimmer 1.8s infinite linear',
        'heart-pop': 'heartPop 0.35s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
