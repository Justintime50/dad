import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.js'],
    coverage: {
      include: ['utils/**'],
      reporter: ['text', 'lcov'],
    },
  },
});
