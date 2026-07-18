
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['General Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Base
        background: '#f4f4f4',
        card:       '#ffffff',
        border:     '#e8e8e8',
        sidebar:    '#1f1f1f',

        // Text
        primary:    '#1f1f1f',
        secondary:  '#6b7280',
        muted:      '#9ca3af',

        // Severity
        critical:   '#dc2626',
        high:       '#ea580c',
        medium:     '#ca8a04',
        low:        '#16a34a',
        info:       '#2563eb',

        // Accent (from palette)
        cream:      '#f6f7ed',
        surface:    '#f8f8f8',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        md:   '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)',
      },
    },
  },
  plugins: [],
}