/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': {
          DEFAULT: '#F05A28',
          dark: '#D94A1A',
          light: '#F27B51',
        },
        'secondary': {
          DEFAULT: '#0A2540',
          light: '#1A3A5C',
        },
        'accent': {
          DEFAULT: '#2D6A9F',
          light: '#4A8CC4',
        },
        'dark': '#1A1A1A',
        'light-gray': '#F5F5F5',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      ringColor: ({ theme }) => ({
        ...theme('colors'),
        'primary': '#F05A28',
      }),
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}