/// <reference types='vitest' />
import { resolve } from 'node:path';

import { defineConfig } from 'vite';
import { nxCopyAssetsPlugin } from '@nx/vite/plugins/nx-copy-assets.plugin';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';

import { sourceHighlight } from './src/highlight/source.highlight';
import { sourceOrigins } from './src/highlight/source.origins.plugin';
import { dommyBundles } from './src/measure/measure.cases';
import { measures } from './src/measure/measure.plugin';
import { sitePackages } from './src/site/site.packages';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/free-dom',
  server: {
    port: 4200,
    host: 'localhost',
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  plugins: [
    nxViteTsPaths(),
    nxCopyAssetsPlugin(['netlify.toml']),
    sourceHighlight(),
    sourceOrigins(),
    measures({
      packagesDir: resolve(import.meta.dirname, '../../packages'),
      packages: sitePackages,
      bundles: dommyBundles,
    }),
  ],
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  css: {
    modules: {
      localsConvention: 'camelCase',
    },
  } as const,
  test: {
    name: 'free-dom',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
  oxc: {
    jsx: { runtime: 'automatic' as const, importSource: '@reely/dommy' },
  },
}));
