import { fontPreload } from './font.preload';

const preload = fontPreload('display-latin-800-normal');

describe('the font preload', () => {
  it('names the hashed file the build emitted', () => {
    const tags = preload.transformIndexHtml('', {
      bundle: { 'assets/body-latin-400-normal-a1.woff2': {}, 'assets/display-latin-800-normal-b2.woff2': {} },
    });

    expect(tags).toEqual([
      {
        tag: 'link',
        attrs: {
          rel: 'preload',
          as: 'font',
          type: 'font/woff2',
          crossorigin: true,
          href: '/assets/display-latin-800-normal-b2.woff2',
        },
        injectTo: 'head',
      },
    ]);
  });

  it('preloads each face named, in their order', () => {
    const tags = fontPreload('body', 'display').transformIndexHtml('', {
      bundle: { 'assets/display-a.woff2': {}, 'assets/body-b.woff2': {} },
    });

    expect(tags.map(({ attrs }) => attrs?.['href'])).toEqual(['/assets/body-b.woff2', '/assets/display-a.woff2']);
  });

  it('fails the build when the file is gone', () => {
    expect(() => preload.transformIndexHtml('', { bundle: {} })).toThrow('display-latin-800-normal');
  });

  it('adds nothing in development, where there is no bundle', () => {
    expect(preload.transformIndexHtml('', {})).toEqual([]);
  });
});
