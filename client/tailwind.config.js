/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        clavo: {
          burgundy: 'var(--color-primary)',
          burgundyDark: 'var(--color-primary-dark)',
          dark: 'var(--color-dark)',
          cream: 'var(--color-cream)',
          sand: 'var(--color-sand)',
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
