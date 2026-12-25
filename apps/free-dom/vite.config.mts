/// <reference types='vitest' />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { defineConfig } from 'vite';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';

import { sourceHighlight } from './src/highlight/source.highlight.ts';
import { sourceOrigins } from './src/highlight/source.origins.plugin.ts';
import { dommyBundles } from './src/measure/measure.cases.ts';
import { measures } from './src/measure/measure.plugin.ts';
import { reference } from './src/reference/reference.plugin.ts';
import { fontPreload } from './src/site/font.preload.ts';
import { pageHeads } from './src/site/page.heads.plugin.ts';
import { sitePackages } from './src/site/site.packages.ts';

// each language's headline face
const headlineFace = 'big-shoulders-display-latin-800-normal';
const russianHeadlineFace = 'fira-sans-extra-condensed-cyrillic-800-normal';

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
    {
      name: 'netlify-config',
      generateBundle(): void {
        const source = readFileSync(resolve(import.meta.dirname, 'netlify.toml'), 'utf8');
        this.emitFile({ type: 'asset', fileName: 'netlify.toml', source });
      },
    },
    // the first screen's headline face, one preload a page: a second one moved nothing
    fontPreload(headlineFace),
    sourceHighlight(),
    sourceOrigins(),
    measures({
      packagesDir: resolve(import.meta.dirname, '../../packages'),
      packages: sitePackages,
      bundles: dommyBundles,
    }),
    reference({ packagesDir: resolve(import.meta.dirname, '../../packages'), packages: sitePackages }),
    pageHeads({ face: headlineFace, russianFace: russianHeadlineFace }),
    nxReadySignal(),
  ],
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    // the page heads and the API reference are the build's work, not slow plugins to tune
    rolldownOptions: { checks: { pluginTimings: false } },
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
