/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        clavo: {
          burgundy: 'var(--color-primary)',
          burgundyDark: 'var(--color-primary-dark)',
          olive: 'var(--color-olive)',
          dark: 'var(--color-dark)',
          cream: 'var(--color-cream)',
          surface: 'var(--color-surface)',
          sand: 'var(--color-sand)',
          ivory: 'var(--color-surface)',
          border: 'var(--color-border)',
          gold: 'var(--color-gold)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
