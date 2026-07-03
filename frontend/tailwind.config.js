/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand: {
          orange: '#f5a623',
          dark: '#0a0a0a',
          card: '#121212',
          border: '#2c2c2c'
        }
      }
    },
  },
  plugins: [],
}
