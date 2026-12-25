import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { mounted } from '../testing/dom.testing';
import { englishIn } from '../testing/english.testing';
import { SiteFrame } from './site.frame';
import { sitePackages } from './site.packages';
import { packageHref, sitePaths } from './site.paths';

const footerLinks = (root: Element): (string | null)[] =>
  Array.from(root.querySelectorAll('footer a'), (link) => link.getAttribute('href'));

describe('SiteFrame', () => {
  afterEach(() => {
    chooseLocale('en');
    localStorage.clear();
  });

  it('puts the page between the loading bar and the footer', () => {
    const page = mounted(() => (
      <SiteFrame>
        <main>Page</main>
      </SiteFrame>
    ));
    const [bar, main, footer] = Array.from(page.host.children);

    expect(bar?.hasAttribute('hidden')).toBe(true);
    expect(main?.textContent).toBe('Page');
    expect(footer?.tagName).toBe('FOOTER');
    page.dispose();
  });

  it('leads from every page to every package, to dommy’s guides and to the source', () => {
    const page = mounted(() => <SiteFrame />);
    const links = footerLinks(page.host);

    expect(links).toEqual(expect.arrayContaining(sitePackages.map(packageHref)));
    expect(links).toEqual(
      expect.arrayContaining([sitePaths.docs, sitePaths.evolution, sitePaths.dommyApi, sitePaths.memory, sitePaths.labs])
    );
    expect(links).toContain('https://github.com/JsPowWow/reely');
    page.dispose();
  });

  it('speaks Russian when the site does, keeping the names as they are', async () => {
    const page = mounted(() => <SiteFrame />);
    chooseLocale('ru');
    await textsLoaded();

    expect(page.host.querySelector('footer nav')?.getAttribute('aria-label')).toBe('По всему сайту');
    expect(englishIn(page.host)).toEqual([]);
    page.dispose();
  });
});
