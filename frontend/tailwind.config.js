/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        paper: '#F3F1E8',
        card: '#FFFDF8',
        ink: '#232B29',
        'ink-soft': '#5B6460',
        teal: {
          DEFAULT: '#1F4B4C',
          dark: '#153435',
        },
        amber: {
          DEFAULT: '#E3A23C',
          dark: '#C9862A',
        },
        line: '#DCD6C4',
        brick: '#B5473C',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(35,43,41,0.06), 0 8px 20px -8px rgba(35,43,41,0.18)',
        cardHover: '0 2px 4px rgba(35,43,41,0.08), 0 16px 28px -10px rgba(35,43,41,0.24)',
      },
    },
  },
  plugins: [],
};
