import { resolve } from 'node:path';

import { createServer } from 'vite';

import { fontFile } from './font.preload.ts';
import { headFiles } from './head.html.ts';
import { siteOrigin } from './site.origin.ts';

import type { Plugin } from 'vite';

// the pages' modules are the app's: they are read with the app's own config, in a document like the browser's
const siteHeads = async (root: string): Promise<Parameters<typeof headFiles>[1]> => {
  const { builtinEnvironments } = await import('vitest/runtime');
  const browser = await builtinEnvironments.jsdom.setup(globalThis, { jsdom: { url: siteOrigin } });
  // a server only to load modules: it listens to nothing and watches nothing
  const server = await createServer({
    root,
    configFile: resolve(root, 'vite.config.mts'),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    const pages = await server.ssrLoadModule('/src/site/site.pages.ts');
    const en = await pages['headsIn']('en');
    const ru = await pages['headsIn']('ru');
    return { en, ru };
  } finally {
    await server.close();
    await browser.teardown(globalThis);
  }
};

/**
 * Vite plugin: writes a file with its own head for every page of the site, so a crawler or a link preview that runs no
 * script reads that page's words, the same ones the page sets when its script runs. The body stays empty.
 */
export const pageHeads = ({ face, russianFace }: { face: string; russianFace: string }): Plugin => {
  let root = '';
  return {
    name: 'free-dom:page-heads',
    apply: 'build',
    // after Vite has written the built `index.html` into the bundle
    enforce: 'post',
    configResolved: (config): void => {
      root = config.root;
    },
    async generateBundle(_options, bundle): Promise<void> {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') {
        this.error('No built index.html to give the pages their heads');
      }
      const template = String(index.source);
      // a Russian page's headline is set in another face: preload that one, so the headline does not move
      const russian = template.replace(fontFile(bundle, face), fontFile(bundle, russianFace));
      const { pages, redirects } = headFiles(template, await siteHeads(root), siteOrigin, russian);
      for (const [fileName, source] of Object.entries(pages)) {
        if (fileName === 'index.html') {
          index.source = source;
        } else {
          this.emitFile({ type: 'asset', fileName, source });
        }
      }
      this.emitFile({ type: 'asset', fileName: '_redirects', source: redirects });
    },
  };
};
