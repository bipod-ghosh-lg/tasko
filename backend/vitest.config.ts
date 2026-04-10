import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    envFiles: ['.env.test'],
    globals: true,
    sequence: { concurrent: false }, // tests share a DB — run sequentially
  },
})
