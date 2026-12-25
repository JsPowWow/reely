// a CSS module's class as Vite names it: `_header_5kst1_19`
const moduleClass = /^_[\w-]+_[a-z0-9]{5}_\d+$/;

/**
 * The built style sheets, beyond those `template` links, that style the classes of `body`: a lazy page's own
 * sheet, which the app would otherwise link only once its script runs. Fails for markup the build cannot
 * serve: a module class no sheet has, or a source file's address.
 */
export const stylesOf = (body: string, bundle: Record<string, object>, template: string): string[] => {
  const source = /(?:src|href)="(?:\/src\/|\/@)[^"]*"/.exec(body)?.[0];
  if (source) {
    throw new Error(`A prerendered page names a source file: ${source}`);
  }
  const sheets = Object.entries(bundle).flatMap(([file, asset]): [string, string][] =>
    file.endsWith('.css') && 'source' in asset ? [[`/${file}`, String(asset.source)]] : []
  );
  const worn = new Set(
    [...body.matchAll(/ class="([^"]*)"/g)]
      .flatMap(([, names = '']) => names.split(/\s+/))
      .filter((name) => moduleClass.test(name))
  );
  const needed = new Set<string>();
  for (const name of worn) {
    const styling = sheets.filter(([, css]) => new RegExp(`\\.${name}(?![\\w-])`).test(css));
    // a class that only `composes` another has no rule, so its module is what must be known
    const hash = name.split('_').at(-2);
    if (styling.length === 0 && !sheets.some(([, css]) => new RegExp(`\\._[\\w-]+_${hash}_\\d`).test(css))) {
      throw new Error(`No built style sheet knows the class ${name}: is the page rendered as the build names it?`);
    }
    styling.forEach(([href]) => needed.add(href));
  }
  return sheets.map(([href]) => href).filter((href) => needed.has(href) && !template.includes(`href="${href}"`));
};
