import type { HtmlTagDescriptor } from 'vite';

/** The part of a Vite plugin this one is, typed so that a test can call its hook. */
type FontPreload = {
  name: string;
  transformIndexHtml: (html: string, context: { bundle?: Record<string, unknown> }) => HtmlTagDescriptor[];
};

/** The one font file of the build whose name holds `face`, under its hashed name. */
export const fontFile = (bundle: Record<string, unknown>, face: string): string => {
  const file = Object.keys(bundle).find((name) => name.includes(face));
  if (!file) throw new Error(`No font to preload: the build has no file named ${face}`);
  return file;
};

/**
 * Vite plugin: preloads the font file of the build whose name holds each of `faces`, under its hashed name.
 * The development server has no bundle and preloads nothing.
 */
export const fontPreload = (...faces: readonly string[]): FontPreload => ({
  name: 'free-dom:font-preload',
  transformIndexHtml: (_html, { bundle }): HtmlTagDescriptor[] => {
    if (!bundle) return [];
    return faces.map((face) => {
      const href = `/${fontFile(bundle, face)}`;
      const attrs = { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href };
      return { tag: 'link', attrs, injectTo: 'head' };
    });
  },
});
