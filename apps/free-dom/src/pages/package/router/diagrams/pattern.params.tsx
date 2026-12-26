import { Diagram } from './diagram';
import { diagramsText } from './diagrams.text';

import css from './diagrams.module.css';

const Row = ({ label, children }: { label: () => string; children?: (string | Node)[] }): Node => (
  <div className={css.row}>
    <span className={css.label}>{label}</span>
    <code className={css.value}>{children}</code>
  </div>
);

const first = (text: string): Node => <b className={css.first}>{text}</b>;
const second = (text: string): Node => <b className={css.second}>{text}</b>;

export const PatternParams = (): Node => {
  const text = (): ReturnType<typeof diagramsText>['params'] => diagramsText().params;
  return (
    <Diagram id='params' title={() => text().title} alternative={() => text().alternative}>
      <Row label={() => text().address}>{['/', first('inbox'), '/', second('42')]}</Row>
      <Row label={() => text().pattern}>{['/', first(':folder'), '/', second(':id')]}</Row>
      <Row label={() => text().params}>{['{ folder: ', first("'inbox'"), ', id: ', second("'42'"), ' }']}</Row>
      <Row label={() => text().page}>{[<span className={css.pageName}>{() => text().pageName}</span>]}</Row>
    </Diagram>
  );
};
