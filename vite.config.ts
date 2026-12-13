import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Project site on GitHub Pages: https://coachschoen22-zach.github.io/security-plus-sprint/
  base: '/security-plus-sprint/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
