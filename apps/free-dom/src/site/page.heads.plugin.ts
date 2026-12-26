import { resolve } from 'node:path';

import { createServer } from 'vite';

import { codeFacePreload, fontFile } from './font.preload.ts';
import { headFiles } from './head.html.ts';
import { stylesOf } from './page.styles.ts';
import { siteOrigin } from './site.origin.ts';

import type { SiteHeads } from './head.html.ts';
import type { Plugin } from 'vite';

// the pages' modules are the app's: they are read with the app's own config, in a document like the browser's
const sitePagesIn = async (root: string): Promise<Parameters<typeof headFiles>[1]> => {
  // a server only to load modules: it listens to nothing and watches nothing
  const server = await createServer({
    root,
    configFile: resolve(root, 'vite.config.mts'),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null },
  });
  // measured before the document is there: esbuild reads nothing back under jsdom's globals
  await server.ssrLoadModule('virtual:measures');
  const { builtinEnvironments } = await import('vitest/runtime');
  const browser = await builtinEnvironments.jsdom.setup(globalThis, { jsdom: { url: siteOrigin } });
  // jsdom has no modal dialogs, and a closed one is closed by the page as it renders
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
    this.open = false;
  };
  try {
    const pages = await server.ssrLoadModule('/src/site/site.pages.ts');
    const { renderPage } = await server.ssrLoadModule('/src/site/prerender.tsx');
    const written = async (language: 'en' | 'ru'): Promise<SiteHeads> => {
      // chooses the language, which the pages rendered after it are written in
      const heads: SiteHeads = await pages['headsIn'](language);
      const bodies = [];
      // one at a time: a render has the document to itself
      for (const page of heads.pages) {
        bodies.push({ ...page, body: await renderPage(page.path) });
      }
      return { ...heads, pages: bodies };
    };
    return { en: await written('en'), ru: await written('ru') };
  } finally {
    await server.close();
    await browser.teardown(globalThis);
  }
};

/**
 * Vite plugin: writes a file for every page of the site with that page's own head and its markup as the app renders
 * it first, so a reader sees it before any script runs, and a crawler or a link preview that runs none reads it too.
 * The app takes the markup's place when it starts (`static.page.ts`).
 */
export const pageHeads = ({
  faces,
  russianFaces,
  codeFace,
}: {
  faces: readonly string[];
  russianFaces: readonly string[];
  /** The one of `faces` that code is set in, preloaded only where there is code. */
  codeFace: string;
}): Plugin => {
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
      // a Russian page is set in other faces: preload those, so that it does not move
      const russian = faces.reduce(
        (html, face, index) => html.replace(fontFile(bundle, face), fontFile(bundle, russianFaces[index] ?? face)),
        template
      );
      const written = await sitePagesIn(root);
      const styled = (heads: SiteHeads): SiteHeads => ({
        ...heads,
        pages: heads.pages.map((page) => ({ ...page, styles: stylesOf(page.body ?? '', bundle, template) })),
      });
      const { pages, redirects } = headFiles(
        template,
        { en: styled(written.en), ru: styled(written.ru) },
        siteOrigin,
        russian
      );
      const codeFile = fontFile(bundle, codeFace);
      for (const [fileName, html] of Object.entries(pages)) {
        const source = codeFacePreload(html, codeFile);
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
