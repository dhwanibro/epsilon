/** @type {import('tailwindcss').Config} */
// "Ballet" theme: the whole neutral scale is remapped to a pink → plum ramp,
// so every neutral-* class in the app picks up the theme automatically.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neutral: {
          50: '#fbf0f2',   // paper
          100: '#f6e3e8',  // soft fills
          200: '#efdbe0',  // hairlines / borders
          300: '#e1c2cb',
          400: '#c4a1ae',
          500: '#a3838f',  // muted text
          600: '#856471',
          700: '#6b4a58',
          800: '#523342',
          900: '#3b2430',  // ink / plum
          950: '#2a1922',
        },
        accent: { DEFAULT: '#b5838d', soft: '#e3a3b5', deep: '#8e5566' },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: { card: '18px' },
    },
  },
  plugins: [],
};
