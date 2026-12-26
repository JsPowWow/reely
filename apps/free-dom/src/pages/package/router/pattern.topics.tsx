import { Prose } from '../../../site/prose';
import { AddressParts } from './diagrams/address.parts';
import { PatternParams } from './diagrams/pattern.params';
import { anchorSource, searchSource } from './router.snippets';
import { routerText } from './router.text';
import { Code, Topic } from './router.topic';
import { TryUrl } from './try.url';

import css from './router.page.module.css';

const patterns = [
  { code: '/about', row: 'exact' },
  { code: '/users/:id', row: 'one' },
  { code: '/files/*path', row: 'rest' },
  { code: '/*rest', row: 'all' },
] as const;

const rules = ['order', 'pass', 'decoded', 'untrusted'] as const;

const Rules = (): Node => (
  <>
    <table className={css.table}>
      <caption>{() => routerText().table.caption}</caption>
      <thead>
        <tr>
          <th scope='col'>{() => routerText().table.pattern}</th>
          <th scope='col'>{() => routerText().table.matches}</th>
        </tr>
      </thead>
      <tbody>
        {patterns.map(({ code, row }) => (
          <tr>
            <td>
              <code>{code}</code>
            </td>
            <td>
              <Prose text={() => routerText().table.rows[row]} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <ul className={css.notes}>
      {rules.map((rule) => (
        <li>
          <Prose text={() => routerText().table[rule]} />
        </li>
      ))}
    </ul>
  </>
);

/** What a pattern matches, and what the rest of an address does. */
export const PatternTopics = (): Node => (
  <>
    <Topic id='rules' text={() => routerText().rules} section='how-an-address-is-matched'>
      <Rules />
      <PatternParams />
      <TryUrl />
    </Topic>
    <Topic id='address' text={() => routerText().address} section='search-as-you-type'>
      <AddressParts />
      <Code source={searchSource} caption='search.ts' />
      <p className={css.note}>
        <Prose text={() => routerText().address.note} />
      </p>
      <p className={css.note}>
        <Prose text={() => routerText().address.anchor} />
      </p>
      <Code source={anchorSource} caption='orders.ts' />
    </Topic>
  </>
);
