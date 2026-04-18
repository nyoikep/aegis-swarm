/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'enterprise-blue': '#0052CC',
        'enterprise-dark': '#172B4D',
      }
    },
  },
  plugins: [],
}
