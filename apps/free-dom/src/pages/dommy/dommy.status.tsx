import { measured } from '../../measure/measures';
import exampleCss from '../../site/example.module.css';
import { dommyText } from './dommy.text';

/** What dommy gives and what it does not yet: said of dommy alone. */
export const DommyStatus = (): Node => (
  <section id='status' className={exampleCss.example} aria={{ ariaLabelledby: 'status-title' }}>
    <div className={exampleCss.exampleHeading}>
      <h2 id='status-title' className={exampleCss.exampleTitle}>
        {() => dommyText().status.title}
      </h2>
      <p className={exampleCss.claim}>{() => dommyText().status.gives(measured.jsxApp)}</p>
      <p className={exampleCss.claim}>{() => dommyText().status.stage}</p>
      <p className={exampleCss.claim}>{() => dommyText().status.missing}</p>
    </div>
  </section>
);
