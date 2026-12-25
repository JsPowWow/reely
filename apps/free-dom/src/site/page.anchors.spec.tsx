import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { ApiReference } from '../reference/api.reference';
import { mounted } from '../testing/dom.testing';

// the head every page is served with: what it says of relative addresses holds for its links
const served = new DOMParser().parseFromString(
  readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8'),
  'text/html'
);

describe('a link to a place on the page', () => {
  const bases = Array.from(served.querySelectorAll('base'), (base) => document.importNode(base));

  beforeEach(() => {
    document.head.append(...bases);
    history.replaceState(null, '', '/dommy/api?lang=ru');
  });

  afterEach(() => {
    bases.forEach((base) => base.remove());
    history.replaceState(null, '', '/');
  });

  it('stays on the page, in the language it is shown in', () => {
    const page = mounted(() => <ApiReference name='signals' />);
    document.body.append(page.host);
    const links = Array.from(page.host.querySelectorAll<HTMLAnchorElement>('nav a'));

    expect(links.length).toBeGreaterThan(0);
    expect(new Set(links.map((link) => `${link.pathname}${link.search}`))).toEqual(new Set(['/dommy/api?lang=ru']));

    page.host.remove();
    page.dispose();
  });
});
