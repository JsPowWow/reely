import { Localized } from '../../i18n/localized.view';
import { measured } from '../../measure/measures';
import band from '../../site/band.module.css';
import { sitePaths } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { dommyText } from './dommy.text';

import css from './dommy.module.css';

/** The band of measured figures that sums the page up: size and speed, and the ways on. */
export const DommyNumbers = (): Node => (
  <section id='numbers' className={css.numbers} aria={{ ariaLabelledby: 'numbers-title' }}>
    <div className={css.numbersInner}>
      <h2 id='numbers-title' className={css.numbersTitle}>
        {() => dommyText().numbers.title}
      </h2>
      <table className={css.times}>
        <caption className={css.timesCaption}>{() => dommyText().numbers.caption}</caption>
        <tbody>
          <tr>
            <th scope='row'>{() => dommyText().numbers.signalsOnly}</th>
            <td>{() => measured.signalsOnly}</td>
          </tr>
          <tr>
            <th scope='row'>{() => dommyText().numbers.jsxApp}</th>
            <td>{() => measured.jsxApp}</td>
          </tr>
          <tr>
            <th scope='row'>{() => dommyText().numbers.wholePackage}</th>
            <td>{() => measured.wholePackage}</td>
          </tr>
        </tbody>
      </table>
      <p className={css.numbersNote}>
        <Localized view={() => dommyText().numbers.Note} />
      </p>
      <div className={band.actions}>
        <a className={band.primary} href={sitePaths.docs}>
          {() => siteText().openDocs}
        </a>
        <a className={band.link} href={sitePaths.evolution}>
          {() => dommyText().numbers.stepByStep}
        </a>
        <a className={band.link} href={sitePaths.dommyApi}>
          {() => siteText().reference.link}
        </a>
        <a className={band.link} href='https://github.com/JsPowWow/reely'>
          {() => dommyText().numbers.github}
        </a>
      </div>
    </div>
  </section>
);
