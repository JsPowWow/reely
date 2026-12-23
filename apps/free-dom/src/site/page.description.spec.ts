import { signal } from '@reely/dommy';

import { mounted } from '../testing/dom.testing';
import { describePage } from './page.description';

const described = (): string | null | undefined =>
  document.head.querySelector('meta[name="description"]')?.getAttribute('content');

describe('describePage', () => {
  it('describes the page while it is shown, follows its text, and leaves with it', () => {
    const text = signal('Sixteen cards, eight packages.');
    const page = mounted(() => {
      describePage(() => text.value);
      return document.createElement('main');
    });

    expect(described()).toBe('Sixteen cards, eight packages.');
    text.value = 'Шестнадцать карт.';
    expect(described()).toBe('Шестнадцать карт.');

    page.dispose();
    expect(described()).toBeUndefined();
  });

  it("takes the place of the site's own description, which returns when the page goes", () => {
    const own = document.createElement('meta');
    own.name = 'description';
    own.content = 'Small TypeScript packages.';
    document.head.append(own);
    const page = mounted(() => {
      describePage(() => 'A memory game.');
      return document.createElement('main');
    });

    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(described()).toBe('A memory game.');

    page.dispose();
    expect(described()).toBe('Small TypeScript packages.');
    own.remove();
  });
});
