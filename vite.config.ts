import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the build also works when served from a subpath (GitHub Pages).
  base: './',
  test: {
    environment: 'node',
  },
});
