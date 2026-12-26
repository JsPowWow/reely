import { Prose } from '../../../../site/prose';
import { Diagram } from './diagram';
import { diagramsText } from './diagrams.text';

import css from './diagrams.module.css';

const parts = [
  { key: 'path', code: '/shop/lamps', mark: css.first },
  { key: 'query', code: '?sort=price', mark: css.second },
  { key: 'kept', code: '&q=oak', mark: css.kept },
  { key: 'hash', code: '#reviews', mark: css.place },
] as const;

export const AddressParts = (): Node => {
  const text = (): ReturnType<typeof diagramsText>['address'] => diagramsText().address;
  return (
    <Diagram id='address' title={() => text().title} alternative={() => text().alternative}>
      <p className={css.url}>
        {parts.map(({ code, mark }) => (
          <span className={mark}>{code}</span>
        ))}
      </p>
      <ul className={css.parts}>
        {parts.map(({ key, code, mark }) => (
          <li>
            <code className={mark}>{code}</code>
            <span>
              <Prose text={() => text()[key]} />
            </span>
          </li>
        ))}
      </ul>
    </Diagram>
  );
};
