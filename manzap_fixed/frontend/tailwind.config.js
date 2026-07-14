/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        manzap: {
          primary: '#00f0ff',
          secondary: '#ff00e5',
          accent: '#ffd700',
          dark: '#0a0a1a',
          darker: '#050510',
          glass: 'rgba(255,255,255,0.05)',
          'glass-border': 'rgba(255,255,255,0.1)',
        },
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 4s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'logo-glow': 'logo-glow 3s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.2)' },
        },
        'logo-glow': {
          from: { filter: 'brightness(1) drop-shadow(0 0 20px #00f0ff)' },
          to: { filter: 'brightness(1.3) drop-shadow(0 0 40px #ff00e5)' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
