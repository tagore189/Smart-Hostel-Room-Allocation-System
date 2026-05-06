/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B1120',
        surface: '#151E2E',
        surfaceHighlight: '#23314B',
        primary: '#3B82F6',
        secondary: '#6366F1',
        accent: '#06B6D4',
        danger: '#F43F5E',
        warning: '#F59E0B',
        success: '#10B981'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px -5px rgba(59, 130, 246, 0.4)',
        'glow-secondary': '0 0 20px -5px rgba(99, 102, 241, 0.4)',
      }
    },
  },
  plugins: [],
}
