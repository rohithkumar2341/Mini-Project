/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#4F46E5',
          primaryHover: '#4338CA',
          emerald: '#059669',
          emeraldLight: '#ECFDF5',
          amber: '#D97706',
          rose: '#E11D48',
          sky: '#0284C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card-soft': '0 4px 20px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 10px 30px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
