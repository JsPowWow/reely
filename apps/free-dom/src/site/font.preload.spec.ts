import { codeFacePreload, fontPreload } from './font.preload';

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

describe('the preload of the code face', () => {
  const link = (href: string): string => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${href}">`;
  const page = (body: string): string => `<head>\n    ${link('/body.woff2')}\n    ${link('/mono.woff2')}\n</head>${body}`;

  it('stays on a page that shows code', () => {
    for (const body of ['<p><code>a</code></p>', '<pre class="x">a</pre>', '<kbd>a</kbd>']) {
      expect(codeFacePreload(page(body), 'mono.woff2')).toBe(page(body));
    }
  });

  it('leaves a page that shows none, so that nothing is fetched beside what is painted', () => {
    const made = codeFacePreload(page('<p>codex and prefix</p>'), 'mono.woff2');

    expect(made).not.toContain('/mono.woff2');
    expect(made).toContain(link('/body.woff2'));
  });
});
