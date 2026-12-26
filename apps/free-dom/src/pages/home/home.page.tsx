import { hasSome } from '@reely/basics';
import { signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import { MutationMeter } from '../../demo/mutation.meter';
import { kB, measured, packages } from '../../measure/measures';
import band from '../../site/band.module.css';
import { dependenciesOf, stackLayers } from '../../site/package.layers';
import { packagesText } from '../../site/packages.text';
import { showHead } from '../../site/page.head';
import { SiteHeader } from '../../site/site.header';
import { sitePackages } from '../../site/site.packages';
import { docHref, packageHref, sitePaths } from '../../site/site.paths';
import { boardPackages, homeText } from './home.text';
import { Scoreboard } from './scoreboard/scoreboard';

import css from './home.module.css';

import type { PageHead } from '../../site/head.html';
import type { SitePackage } from '../../site/site.packages';
import type { Car } from './scoreboard/race';

// made up for the board: synthetic cars in a simulated race
const cars: readonly Car[] = [
  { name: 'Comet', color: '#3b6ea5' },
  { name: 'Falcon', color: '#c2912e' },
  { name: 'Lynx', color: '#5a7d3a' },
  { name: 'Orca', color: '#7a4f9a' },
  { name: 'Vega', color: '#b0703a' },
  { name: 'Kite', color: '#3d8a80' },
  { name: 'Mako', color: '#8d9aa6' },
  { name: 'Rook', color: '#8a5a44' },
];

const boardSourceHref = 'https://github.com/JsPowWow/reely/tree/main/apps/free-dom/src/pages/home/scoreboard';

const plateId = (name: SitePackage): string => `package-${name}`;

const facts = sitePackages.map((name) => packages[name]);
const outsideDependencies = new Set(facts.flatMap(({ outside }) => outside)).size;

const npmName = (name: string): string => `@reely/${name}`;

const usesOf = (name: SitePackage): readonly string[] => packages[name].uses;
const layers = stackLayers(sitePackages, usesOf);
const standsOn = new Map(sitePackages.map((name) => [name, dependenciesOf(name, sitePackages, usesOf)]));

const plateClass = (name: SitePackage, pointed: SitePackage | null): string => {
  if (!hasSome(pointed)) {
    return css.plate;
  }
  if (pointed === name) {
    return `${css.plate} ${css.pointed}`;
  }
  return `${css.plate} ${standsOn.get(pointed)?.has(name) ? css.below : css.dimmed}`;
};

const PackagePlate = ({ name, pointed }: { name: SitePackage; pointed: Signal<SitePackage | null> }): Node => {
  const { version, gzipBytes, uses } = packages[name];
  const point = (): void => {
    pointed.value = name;
  };
  const leave = (): void => {
    pointed.value = null;
  };
  return (
    <a
      id={plateId(name)}
      className={() => plateClass(name, pointed.value)}
      href={packageHref(name)}
      onPointerEnter={point}
      onPointerLeave={leave}
      onFocus={point}
      onBlur={leave}
    >
      <span className={css.plateHead}>
        {/* two cells of the plate, one name to a screen reader */}
        <span className='visually-hidden'>{npmName(name)}</span>
        <span className={css.scope} aria={{ ariaHidden: 'true' }}>
          @reely/
        </span>
        <span className={css.name} aria={{ ariaHidden: 'true' }}>
          {name}
        </span>
        <span className={css.version}>{version}</span>
      </span>
      <span className={css.why}>{() => packagesText().short[name]}</span>
      <span className={css.size}>
        <span className={css.figure}>{() => kB(gzipBytes)}</span>
        <span className={css.sizeLabel}>{() => (name === 'dommy' ? ` ${packagesText().wholePackage}` : ' gzip')}</span>
      </span>
      <span className={css.uses}>
        {() =>
          uses.length === 0 ? packagesText().standsAlone : `${packagesText().builtOn} ${uses.map(npmName).join(', ')}`
        }
      </span>
    </a>
  );
};

export const homeHead = (): PageHead => ({
  title: homeText().documentTitle,
  description: homeText().description,
  canonical: sitePaths.home,
});

export const HomePage = (): Node => {
  const pointed = signal<SitePackage | null>(null);

  showHead(homeHead);

  return (
    <>
      <SiteHeader current='home' />
      <main id='main'>
        <section className={`${band.start} ${css.start}`} aria={{ ariaLabelledby: 'start-title' }}>
          <div className={`${band.startCopy} ${css.claim}`}>
            <h1 id='start-title' className={`${band.title} ${css.title}`}>
              {() => homeText().title}
            </h1>
            <p className={band.pitch}>{() => homeText().lead(measured.jsxApp)}</p>
          </div>
          <div className={css.startBoard}>
            <MutationMeter onPit>
              <Scoreboard cars={cars} seed={2026} />
            </MutationMeter>
          </div>
          <div className={`${band.actions} ${css.actions}`}>
            <a className={band.primary} href={sitePaths.dommy}>
              {() => homeText().seeDommy}
            </a>
            <a className={band.link} href={docHref('getting-started')}>
              {() => homeText().gettingStarted}
            </a>
            <a className={band.link} href='#packages'>
              {() => homeText().allPackages}
            </a>
          </div>
          <div className={css.credits}>
            <p className={css.creditsTitle}>{() => homeText().board.madeWith}</p>
            <ul className={css.creditList}>
              {boardPackages.map((name) => (
                <li>
                  <a href={`#${plateId(name)}`}>@reely/{name}</a>
                  {() => `: ${homeText().board.parts[name]}`}
                </li>
              ))}
            </ul>
            <a className={css.boardSource} href={boardSourceHref}>
              {() => homeText().board.source}
            </a>
          </div>
          <dl className={`${band.facts} ${css.facts}`}>
            <div>
              <dt>{() => homeText().facts.jsxApp}</dt>
              <dd>{() => measured.jsxApp}</dd>
            </div>
            <div>
              <dt>{() => homeText().facts.outside}</dt>
              <dd>{String(outsideDependencies)}</dd>
            </div>
            <div>
              <dt>{() => homeText().facts.packages}</dt>
              <dd>{String(sitePackages.length)}</dd>
            </div>
          </dl>
        </section>
        <section id='packages' className={css.packages} aria={{ ariaLabelledby: 'packages-title' }}>
          <h2 id='packages-title' className={css.packagesTitle}>
            {() => homeText().packages.title}
          </h2>
          <p className={css.packagesLead}>
            {() => homeText().packages.lead}
            <span className={css.pointHint}> {() => homeText().packages.pointHint}</span>
          </p>
          <ol className={css.layers}>
            {layers.map((names, index) => (
              <li className={css.layer}>
                <h3 className={css.layerLabel}>
                  <span className={css.layerWord}>{() => homeText().packages.layer}</span>{' '}
                  <span className={css.layerNumber}>{String(index + 1)}</span>
                </h3>
                <ul className={css.plates}>
                  {names.map((name) => (
                    <li>
                      <PackagePlate name={name} pointed={pointed} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  );
};
