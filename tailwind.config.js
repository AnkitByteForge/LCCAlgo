/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0b0c10',
        'dark-card': '#1f2833',
        'neon-teal': '#45a29e',
        'neon-cyan': '#66fcf1',
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          'from': { boxShadow: '0 0 5px #66fcf1' },
          'to': { boxShadow: '0 0 20px #66fcf1, 0 0 30px #66fcf1' }
        }
      }
    },
  },
  plugins: [],
}