import { Prose } from '../../../../site/prose';
import { Diagram } from './diagram';
import { diagramsText } from './diagrams.text';

import css from './diagrams.module.css';

const routes = [
  { pattern: '/', outcome: 'skipped' },
  { pattern: '/:folder/:id', outcome: 'wins' },
  { pattern: '/*rest', outcome: null },
] as const;

const Step = ({ text, code, side }: { text: () => string; code?: string; side?: () => string }): Node => (
  <li className={css.step}>
    <div className={css.box}>
      <span>
        <Prose text={text} />
      </span>
      {code !== undefined && <code className={css.chip}>{code}</code>}
    </div>
    {side && (
      <p className={css.side}>
        <Prose text={side} />
      </p>
    )}
  </li>
);

export const ClickFlow = (): Node => {
  const text = (): ReturnType<typeof diagramsText>['click'] => diagramsText().click;
  return (
    <Diagram id='click' title={() => text().title} alternative={() => text().alternative}>
      <ol className={css.flow}>
        <Step text={() => text().click} code='<a href="/inbox/42">' />
        <Step text={() => text().mine} side={() => text().browser} />
        <Step text={() => text().url} code='/inbox/42' />
        <li className={css.step}>
          <div className={css.box}>
            {() => text().routes}
            <ul className={css.routes}>
              {routes.map(({ pattern, outcome }) => (
                <li className={outcome === 'wins' ? css.wins : css.route}>
                  <code>{pattern}</code>
                  {outcome !== null && <span>{() => text()[outcome]}</span>}
                </li>
              ))}
            </ul>
          </div>
          <p className={css.side}>
            <Prose text={() => text().next} />
            <br />
            <Prose text={() => text().none} />
          </p>
        </li>
        <Step text={() => text().loading} />
        <Step text={() => text().show} />
        <Step text={() => text().after} />
      </ol>
    </Diagram>
  );
};
