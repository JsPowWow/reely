import { effect, link, meta } from '@reely/dommy';

import { locale } from '../i18n/locale';
import { addressesOf, ogLocales } from './head.html';
import { describePage } from './page.description';
import { siteOrigin } from './site.origin';

import type { PageHead } from './head.html';

const addressSelector = 'link[rel="canonical"], link[rel="alternate"][hreflang], meta[property="og:url"]';

// an Open Graph tag is named by `property`, which no DOM property writes
const share = (property: string, content: string): void => {
  const found = document.head.querySelector(`meta[property="${property}"]`);
  const tag = found ?? meta();
  tag.setAttribute('property', property);
  tag.setAttribute('content', content);
  found ?? document.head.append(tag);
};

// what a link preview reads, and the addresses of the page shown, not of the one the tab was opened at
const shareHead = ({ title, description, canonical }: PageHead): void => {
  const lang = locale.value;
  share('og:title', title);
  share('og:description', description);
  share('og:locale', ogLocales[lang]);
  document.head.querySelectorAll(addressSelector).forEach((tag) => tag.remove());
  if (canonical) {
    const { url, alternates } = addressesOf(canonical, lang, siteOrigin);
    share('og:url', url);
    document.head.append(
      link({ rel: 'canonical', href: url }),
      ...alternates.map(([hreflang, href]) => link({ rel: 'alternate', hreflang, href }))
    );
  }
};

/** Gives the tab and the head the page's own words and addresses while it is shown, following the language. */
export const showHead = (head: () => PageHead): void => {
  effect(() => {
    const words = head();
    document.title = words.title;
    shareHead(words);
  });
  describePage(() => head().description);
};
