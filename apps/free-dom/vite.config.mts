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

// the faces a page's first screen is set in, per language: its headline, its text in both weights and its code.
// A page painted before they arrive is set in other faces, and moves when they do
const codeFace = 'jetbrains-mono-latin-400-normal';
const faces = [
  'big-shoulders-display-latin-800-normal',
  'atkinson-hyperlegible-latin-400-normal',
  'atkinson-hyperlegible-latin-700-normal',
  codeFace,
];
const russianFaces = [
  'fira-sans-extra-condensed-cyrillic-800-normal',
  'golos-text-cyrillic-400-normal',
  'golos-text-cyrillic-700-normal',
  'golos-text-latin-400-normal',
];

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
    fontPreload(...faces),
    sourceHighlight(),
    sourceOrigins(),
    measures({
      packagesDir: resolve(import.meta.dirname, '../../packages'),
      packages: sitePackages,
      bundles: dommyBundles,
    }),
    reference({ packagesDir: resolve(import.meta.dirname, '../../packages'), packages: sitePackages }),
    pageHeads({ faces, russianFaces, codeFace }),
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
