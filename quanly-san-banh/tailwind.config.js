/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F0F0F',
        surface: '#1A1A1A',
        surfaceHover: '#242424',
        primary: '#FF2E2E',
        primaryHover: '#E61C1C',
        textPrimary: '#FFFFFF',
        textSecondary: '#A3A3A3',
        border: '#2A2A2A',
      },
      boxShadow: {
        'glow-red': '0 4px 20px -2px rgba(255, 46, 46, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
      }
    },
  },
  plugins: [],
}
