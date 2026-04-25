/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2933',
        paper: '#f7f8fa',
        line: '#d8dee8'
      },
      boxShadow: {
        panel: '0 14px 40px rgba(31, 41, 51, 0.10)'
      }
    }
  },
  plugins: []
};
