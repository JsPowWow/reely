import { media } from '@reely/dommy-kit';

import { advancedOutline } from './advanced.outline';
import { narrowQuery } from './docs.narrow';

import css from './docs.module.css';

import type { AdvancedId } from './advanced.outline';

interface ContentsProps {
  label: string;
  /** The heading each id names, in the language shown. */
  titles: Readonly<Record<AdvancedId, string>>;
}

/**
 * The headings of the advanced topic, each a link to its place on the page; on a narrow screen they wait in a
 * disclosure, so the page keeps the first screen.
 */
export const Contents = ({ label, titles }: ContentsProps): Node => {
  const narrow = media(narrowQuery);
  const count = advancedOutline.reduce((sum, [, parts]) => sum + 1 + parts.length, 0);

  return (
    <nav className={css.contents} aria={{ ariaLabel: label }}>
      <details className={css.fold} open={() => !narrow.value} data-closed-narrow={narrowQuery}>
        <summary className={css.foldToggle}>{`${label} · ${count}`}</summary>
        <ul>
          {advancedOutline.map(([section, parts]) => (
            <li>
              <a href={`#${section}`}>{titles[section]}</a>
              <ul>
                {parts.map((part) => (
                  <li>
                    <a href={`#${part}`}>{titles[part]}</a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
};
