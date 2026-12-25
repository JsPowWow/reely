import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { mounted } from '../../testing/dom.testing';
import { DocsPage } from './docs.page';

// the config the package's README gives, which is the one checked against TypeScript 5.x
const readme = readFileSync(resolve(import.meta.dirname, '../../../../../packages/dommy/README.md'), 'utf8');
const [, documented = ''] = /## TypeScript and JSX setup[\s\S]*?```json\n([\s\S]*?)\n```/.exec(readme) ?? [];

describe('the tsconfig of getting started', () => {
  afterEach(() => chooseLocale('en'));

  it.each(['en', 'ru'] as const)('is the one the README gives, in %s', async (language) => {
    chooseLocale(language);
    await textsLoaded();
    const page = mounted(() => <DocsPage slug='getting-started' />);
    const listing = Array.from(page.host.querySelectorAll('pre code')).find((code) =>
      code.textContent?.includes('jsxImportSource')
    );

    expect(documented).toContain('moduleResolution');
    expect(listing?.textContent?.trimEnd()).toBe(documented);
    expect(page.text()).toContain('TypeScript 5.4');
    page.dispose();
  });
});
