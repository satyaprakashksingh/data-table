/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', '../../packages/core/src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
  presets: [require('../../tailwind.config.js')],
}
