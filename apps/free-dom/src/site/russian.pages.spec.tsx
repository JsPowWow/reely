import { isNil } from '@reely/utils';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { docTopics } from '../pages/docs/docs.topics';
import { evolutionSteps } from '../pages/evolution/evolution.steps';
import { siteRoutes } from '../routing/routes';
import { mounted, stubDialogs } from '../testing/dom.testing';
import { englishIn } from '../testing/english.testing';
import { sitePackages } from './site.packages';
import { docHref, packageHref, sitePaths, stepHref } from './site.paths';

const addresses: readonly string[] = [
  sitePaths.home,
  sitePaths.dommy,
  sitePaths.dommyApi,
  sitePaths.labs,
  sitePaths.memory,
  ...docTopics.map(({ slug }) => docHref(slug)),
  ...evolutionSteps.map(({ slug }) => stepHref(slug)),
  ...sitePackages.filter((name) => name !== 'dommy').map(packageHref),
];

describe('a page in Russian', () => {
  beforeAll(() => {
    stubDialogs();
    chooseLocale('ru');
  });
  afterAll(() => {
    chooseLocale('en');
    localStorage.clear();
  });

  // JSX drops a line break between a word and the element beside it
  const written = (node: Node | null): string => (node?.nodeType === Node.TEXT_NODE ? (node.textContent ?? '') : '');
  const glued = (element: Element): boolean =>
    /[\p{L},.;:!?»)]$/u.test(written(element.previousSibling)) || /^[\p{L}«(—]/u.test(written(element.nextSibling));

  it.each(addresses)('shows no English words, and no words glued to code or a link, on %s', async (address) => {
    const view = await siteRoutes(address);
    if (isNil(view)) {
      throw new Error(`No page at ${address}`);
    }
    const page = mounted(() => <>{view()}</>);
    document.body.append(page.host);
    await textsLoaded();
    await vi.dynamicImportSettled();

    const english = englishIn(page.host);
    const stuck = Array.from(page.host.querySelectorAll(':is(p, li) > :is(code, a)'))
      .filter(glued)
      .map((element) => element.parentElement?.textContent);

    page.dispose();
    page.host.remove();
    expect(english).toEqual([]);
    expect(stuck).toEqual([]);
  });
});
