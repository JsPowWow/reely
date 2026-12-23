import { measured } from '../../measure/measures';
import exampleCss from '../../site/example.module.css';
import { dommyText } from './dommy.text';

import css from './dommy.compare.module.css';

import type { DommyText } from './dommy.text';

type Library = keyof DommyText['compare']['rows'];

// the counter of the other libraries, minified and gzipped, at the versions the caption names
const libraries = [
  { library: 'dommy', name: '@reely/dommy', size: measured.counterApp },
  { library: 'react', name: 'React', size: '69.3 kB' },
  { library: 'solid', name: 'Solid', size: '5.1 kB' },
  { library: 'preact', name: 'Preact + Signals', size: '8.3 kB' },
  { library: 'vanjs', name: 'VanJS', size: '1.2 kB' },
  { library: 'lit', name: 'Lit', size: '5.9 kB' },
] as const satisfies readonly { library: Library; name: string; size: string }[];

const columns = ['updates', 'compiler', 'jsx', 'size', 'ecosystem'] as const;

const readmeHref = 'https://github.com/JsPowWow/reely/tree/main/packages/dommy#coming-from-react-or-solid';

/** dommy beside the libraries a reader is likely to weigh it against, and when to take one of them. */
export const DommyCompare = (): Node => (
  <section id='compare' className={exampleCss.example} aria={{ ariaLabelledby: 'compare-title' }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id='compare-title' className={exampleCss.exampleTitle}>
        {() => dommyText().compare.title}
      </h2>
      <p className={exampleCss.claim}>{() => dommyText().compare.lead}</p>
    </header>
    {/* the roles keep it a table to a screen reader where the style stacks it on a phone */}
    <table className={css.table} aria={{ role: 'table' }}>
      <caption className={css.caption}>{() => dommyText().compare.caption}</caption>
      <thead className={css.head}>
        <tr aria={{ role: 'row' }}>
          <th scope='col' aria={{ role: 'columnheader' }}>
            {() => dommyText().compare.columns.library}
          </th>
          {columns.map((column) => (
            <th scope='col' aria={{ role: 'columnheader' }}>
              {() => dommyText().compare.columns[column]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {libraries.map(({ library, name, size }) => (
          <tr className={css.row} aria={{ role: 'row' }}>
            <th scope='row' className={css.name} lang='en' aria={{ role: 'rowheader' }}>
              {name}
            </th>
            {columns.map((column) => (
              <td
                className={column === 'size' ? css.size : css.cell}
                data-label={(): string => dommyText().compare.columns[column]}
                aria={{ role: 'cell' }}
              >
                {column === 'size' ? size : (): string => dommyText().compare.rows[library][column]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <div className={css.whenNot}>
      <h3 className={css.whenNotTitle}>{() => dommyText().compare.whenNotTitle}</h3>
      <ul className={css.reasons}>
        {dommyText().compare.whenNot.map((_, index) => (
          <li>{() => dommyText().compare.whenNot[index]}</li>
        ))}
      </ul>
      <a className={css.readme} href={readmeHref}>
        {() => dommyText().compare.readme}
      </a>
    </div>
  </section>
);
