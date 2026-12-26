/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Every colour is a CSS variable set per theme in src/index.css.
      colors: {
        bg: 'var(--bg)',
        panel: 'var(--panel)',
        'panel-2': 'var(--panel-2)',
        'panel-3': 'var(--panel-3)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        hair: 'color-mix(in srgb, var(--ink) 18%, transparent)',
        accent: 'var(--accent)',
        inv: 'var(--inv)',
        'inv-ink': 'var(--inv-ink)',
        field: 'var(--field)',
        night: '#060b14',
        sand: '#f4ede3',
        amber: '#e9b571',
      },
      fontFamily: {
        display: ['Gotu', 'Optima', 'Candara', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        build: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
