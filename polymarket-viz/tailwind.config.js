/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pm-dark': '#0a0a1a',
        'pm-card': '#12122a',
        'pm-border': '#1e1e3a',
        'pm-yes': '#00d4ff',
        'pm-no': '#ff4d8d',
        'pm-purple': '#7c3aed',
        'pm-gold': '#f59e0b',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'neon-yes': '0 0 20px rgba(0, 212, 255, 0.3)',
        'neon-no': '0 0 20px rgba(255, 77, 141, 0.3)',
        'neon-purple': '0 0 20px rgba(124, 58, 237, 0.3)',
      },
    },
  },
  plugins: [],
}
