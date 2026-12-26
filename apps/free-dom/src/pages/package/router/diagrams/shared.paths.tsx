import { Prose } from '../../../../site/prose';
import { Diagram } from './diagram';
import { diagramsText } from './diagrams.text';

import css from './diagrams.module.css';

const Side = ({ name, steps }: { name: () => string; steps: () => readonly string[] }): Node => (
  <div className={css.sideBox}>
    <strong>{name}</strong>
    <ol>
      <li>
        <Prose text={() => steps()[0] ?? ''} />
      </li>
      <li>
        <Prose text={() => steps()[1] ?? ''} />
      </li>
    </ol>
  </div>
);

export const SharedPaths = (): Node => {
  const text = (): ReturnType<typeof diagramsText>['shared'] => diagramsText().shared;
  return (
    <Diagram id='shared' title={() => text().title} alternative={() => text().alternative}>
      <p className={css.shared}>
        <code>{() => text().file}</code>
      </p>
      <div className={css.sides}>
        <Side name={() => text().server} steps={() => text().serverSteps} />
        <Side name={() => text().browser} steps={() => text().browserSteps} />
      </div>
      <p className={css.both}>
        <Prose text={() => text().both} />
      </p>
    </Diagram>
  );
};
