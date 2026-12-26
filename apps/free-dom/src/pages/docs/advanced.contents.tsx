import { advancedOutline } from './advanced.outline';

import css from './docs.module.css';

import type { AdvancedId } from './advanced.outline';

interface ContentsProps {
  label: string;
  /** The heading each id names, in the language shown. */
  titles: Readonly<Record<AdvancedId, string>>;
}

/** The headings of the advanced topic, each a link to its place on the page. */
export const Contents = ({ label, titles }: ContentsProps): Node => (
  <nav className={css.contents} aria={{ ariaLabel: label }}>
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
  </nav>
);
