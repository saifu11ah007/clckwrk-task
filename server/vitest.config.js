import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    // All tests share one local test database, so files run one at a time.
    fileParallelism: false,
    testTimeout: 15000,
  },
})
