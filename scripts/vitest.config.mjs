import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../node_modules/.vite/scripts',
  test: {
    name: 'scripts',
    watch: false,
    environment: 'node',
    include: ['**/*.spec.mjs'],
    reporters: ['default'],
  },
});
