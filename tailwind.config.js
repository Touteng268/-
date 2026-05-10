/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 神话主题色
        mythic: {
          gold: '#D4AF37',
          dark: '#1a1a2e',
          earth: '#2d2d44',
          glow: '#ffd700',
        },
        // 国家主题色
        china: '#D93025',
        japan: '#FC541F',
        india: '#FF8F00',
        egypt: '#E6B91E',
        mesopotamia: '#8B4513',
        greece: '#005BAA',
        nordic: '#4B9CD3',
        maya: '#2E7D32',
        yoruba: '#FFB300',
        'native-american': '#8D6E63',
      },
      fontFamily: {
        mythic: ['"Noto Serif"', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor' },
          '100%': { boxShadow: '0 0 20px currentColor, 0 0 30px currentColor' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
