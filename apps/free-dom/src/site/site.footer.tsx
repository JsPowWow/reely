import { sitePackages } from './site.packages';
import { packageHref, sitePaths } from './site.paths';
import { siteText } from './site.text';

import css from './site.footer.module.css';

const repository = 'https://github.com/JsPowWow/reely';

/** The foot of every page, past a start-finish line: every package, the ways into dommy, and where the source is. */
export const SiteFooter = (): Node => (
  <footer className={css.footer}>
    <div className={css.line} aria={{ ariaHidden: 'true' }} />
    <div className={css.body}>
      <p className={css.tagline}>
        <span className={css.mark} lang='en'>
          reely
        </span>
        {() => siteText().footer.tagline}
      </p>
      <nav className={css.nav} aria={{ ariaLabel: () => siteText().footer.label }}>
        <div className={css.group}>
          <h2 className={css.heading}>{() => siteText().footer.packages}</h2>
          <ul className={`${css.links} ${css.packages}`}>
            {sitePackages.map((name) => (
              <li>
                <a href={packageHref(name)} lang='en'>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={css.group}>
          <h2 className={css.heading} lang='en'>
            dommy
          </h2>
          <ul className={css.links}>
            <li>
              <a href={sitePaths.docs}>{() => siteText().footer.docs}</a>
            </li>
            <li>
              <a href={sitePaths.evolution}>{() => siteText().footer.evolution}</a>
            </li>
            <li>
              <a href={sitePaths.dommyApi}>{() => siteText().footer.api}</a>
            </li>
          </ul>
        </div>
        <div className={css.group}>
          <h2 className={css.heading}>{() => siteText().footer.more}</h2>
          <ul className={css.links}>
            <li>
              <a href={sitePaths.memory}>{() => siteText().footer.games}</a>
            </li>
            <li>
              <a href={sitePaths.labs}>{() => siteText().footer.labs}</a>
            </li>
            <li>
              <a href={repository} lang='en'>
                GitHub
              </a>
            </li>
            <li>
              <a href='https://www.npmjs.com/org/reely' lang='en'>
                npm
              </a>
            </li>
          </ul>
        </div>
      </nav>
      <p className={css.colophon}>
        <span>{() => siteText().footer.builtWith}</span>
        <a href={`${repository}/blob/main/LICENSE`}>{() => siteText().footer.license}</a>
      </p>
    </div>
  </footer>
);
