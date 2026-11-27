import { defineConfig } from 'vitest/config'

// Real-git comparison harness (needs git on PATH). Run with `npm run git-compare`.
export default defineConfig({
  test: {
    include: ['tests/git-compare/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
})
