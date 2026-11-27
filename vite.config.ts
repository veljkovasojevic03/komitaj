import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The site is served from https://<user>.github.io/komitaj/ on GitHub Pages.
export default defineConfig({
  base: '/komitaj/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})
