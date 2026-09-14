import tailwindAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      spacing: {
        '84': '21rem',
      },
      colors: {
        cyan: {
          450: '#00d0f5',
        }
      },
    },
  },
  plugins: [
    tailwindAnimate,
  ],
};
