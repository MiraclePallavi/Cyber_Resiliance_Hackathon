/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: '#0F172A',
        card:       '#1E293B',
        border:     '#334155',
        critical:   '#EF4444',
        high:       '#F97316',
        medium:     '#EAB308',
        low:        '#22C55E',
        info:       '#3B82F6',
      }
    },
  },
  plugins: [],
}