import type { HtmlTagDescriptor } from 'vite';

/** The part of a Vite plugin this one is, typed so that a test can call its hook. */
type FontPreload = {
  name: string;
  transformIndexHtml: (html: string, context: { bundle?: Record<string, unknown> }) => HtmlTagDescriptor[];
};

/**
 * Vite plugin: preloads the one font file of the build whose name holds `face`, under its hashed name.
 * The development server has no bundle and preloads nothing.
 */
export const fontPreload = (face: string): FontPreload => ({
  name: 'free-dom:font-preload',
  transformIndexHtml: (_html, { bundle }): HtmlTagDescriptor[] => {
    if (!bundle) return [];
    const file = Object.keys(bundle).find((name) => name.includes(face));
    if (!file) throw new Error(`No font to preload: the build has no file named ${face}`);
    const attrs = { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: `/${file}` };
    return [{ tag: 'link', attrs, injectTo: 'head' }];
  },
});
