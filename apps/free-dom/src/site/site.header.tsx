import { media } from '@reely/dommy-kit';
import { isInstanceOf } from '@reely/utils';

import { chooseLocale, locale } from '../i18n/locale';
import { Logo } from './site.logo';
import { sitePaths } from './site.paths';
import { siteText } from './site.text';
import { shownDark, toggleTheme } from './theme';

import css from './site.module.css';

import type { Locale } from '../i18n/locale';
import type { SiteText } from './site.text';

/** The parts of the site; the header marks the one the page belongs to. */
export type SiteSection = 'home' | 'packages' | 'games' | 'labs';

const sections = [
  { section: 'packages', href: sitePaths.packages },
  { section: 'games', href: sitePaths.memory },
  { section: 'labs', href: sitePaths.labs },
] as const satisfies readonly { section: keyof SiteText['nav'] & SiteSection; href: string }[];

/** Each language named in itself, so a reader finds theirs whichever is shown. */
const languages = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
] as const satisfies readonly { code: Locale; name: string }[];

// the page's heading, where the router puts the focus after a move too
const skipToContent = (event: MouseEvent): void => {
  const heading = document.querySelector('main h1');
  if (isInstanceOf(HTMLElement, heading)) {
    event.preventDefault();
    heading.tabIndex = -1;
    heading.focus();
  }
};

// a disc, half of it dark: drawn, so it takes the button's colour
const themeIcon = (): Node => (
  <svg viewBox='0 0 24 24' width='20' height='20' aria={{ ariaHidden: 'true' }}>
    <circle cx='12' cy='12' r='8' fill='none' stroke='currentColor' stroke-width='2' />
    <path d='M12 4a8 8 0 0 1 0 16z' fill='currentColor' />
  </svg>
);

/** The dark theme on or off; lit while the page is dark, by the reader's choice or the system's. */
const ThemeToggle = (): Node => {
  const systemDark = media('(prefers-color-scheme: dark)');
  const label = (): string => siteText().theme;
  return (
    <button
      type='button'
      className={css.theme}
      data-theme-toggle
      title={label}
      aria={{ ariaLabel: label, ariaPressed: () => shownDark(systemDark.value) }}
      onClick={() => toggleTheme(systemDark.value)}
    >
      {themeIcon()}
    </button>
  );
};

/** The bar on top of every page: the part of the site the page belongs to, and the language it is shown in. */
export const SiteHeader = ({ current }: { current?: SiteSection }): Node => (
  <header className={css.header}>
    <a className={css.skip} href='#main' onClick={skipToContent}>
      {() => siteText().skip}
    </a>
    <a
      className={css.wordmark}
      href={sitePaths.home}
      aria={{ ariaLabel: 'reely', ...(current === 'home' ? { ariaCurrent: 'page' } : {}) }}
    >
      <Logo className={css.logo} />
    </a>
    <nav className={css.nav} aria={{ ariaLabel: () => siteText().nav.label }}>
      {sections.map(({ section, href }) => (
        <a className={css.link} href={href} aria={section === current ? { ariaCurrent: 'true' } : {}}>
          {() => siteText().nav[section]}
        </a>
      ))}
      <a className={css.link} href='https://github.com/JsPowWow/reely'>
        GitHub
      </a>
    </nav>
    <div className={css.switches}>
      <ThemeToggle />
      <div className={css.languages} role='group' aria={{ ariaLabel: () => siteText().language.label }}>
        {languages.map(({ code, name }) => (
          <button
            type='button'
            className={css.language}
            lang={code}
            aria={{ ariaLabel: `${code.toUpperCase()}, ${name}`, ariaPressed: () => locale.value === code }}
            onClick={() => chooseLocale(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  </header>
);
