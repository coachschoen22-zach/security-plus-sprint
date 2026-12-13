/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        card: 'var(--card)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        line: 'var(--line)',
        accent: 'var(--accent)',
        onaccent: 'var(--on-accent)',
        soft: 'var(--accent-soft)',
        pass: 'var(--pass)',
        passsoft: 'var(--pass-soft)',
        fail: 'var(--fail)',
        failsoft: 'var(--fail-soft)',
        warn: 'var(--warn)',
        warnsoft: 'var(--warn-soft)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'Segoe UI', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 24, 28, 0.04), 0 10px 28px rgba(20, 24, 28, 0.04)',
      },
    },
  },
  plugins: [],
}
