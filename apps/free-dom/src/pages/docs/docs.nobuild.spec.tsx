import * as dommy from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { packages } from '../../measure/measures';
import { mounted, typeInto } from '../../testing/dom.testing';
import { DocsPage } from './docs.page';

const listed = async (language: 'en' | 'ru'): Promise<Document> => {
  chooseLocale(language);
  await textsLoaded();
  const page = mounted(() => <DocsPage slug='getting-started' />);
  const listing = Array.from(page.host.querySelectorAll('pre code')).find((code) =>
    code.textContent?.includes('importmap')
  );
  const html = listing?.textContent ?? '';
  page.dispose();
  return new DOMParser().parseFromString(html, 'text/html');
};

const scriptOf = (file: Document, type: 'importmap' | 'module'): string =>
  file.querySelector(`script[type="${type}"]`)?.textContent ?? '';

describe('getting started without a build step', () => {
  afterEach(() => {
    chooseLocale('en');
    document.body.replaceChildren();
  });

  it.each(['en', 'ru'] as const)('maps every import of its page to the published version, in %s', async (language) => {
    const file = await listed(language);
    const imports = [...scriptOf(file, 'module').matchAll(/from '([^']+)'/g)].map(([, from]) => from);

    expect(imports).toEqual(['@reely/dommy']);
    expect(JSON.parse(scriptOf(file, 'importmap'))).toEqual({
      imports: { '@reely/dommy': `https://esm.sh/@reely/dommy@${packages.dommy.version}` },
    });
  });

  it('runs: the total follows the field, which keeps what was typed', async () => {
    const script = scriptOf(await listed('en'), 'module').replace(
      /import \{([^}]+)\} from '@reely\/dommy';/,
      'const {$1} = dommy;'
    );

    // eslint-disable-next-line sonarjs/code-eval -- it runs the very listing the page shows
    new Function('dommy', script)(dommy);
    const total = (): string => document.querySelector('output')?.textContent ?? '';
    const first = total();
    typeInto(document.body, '5');
    const five = total();
    typeInto(document.body, '');

    expect([first, five, total()]).toEqual(['24', '60', '0']);
    expect(document.querySelector('input')?.value).toBe('');
  });
});
