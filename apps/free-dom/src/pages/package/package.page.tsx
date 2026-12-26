import type { ReelyNode } from '@reely/dommy';

import { kB, packages } from '../../measure/measures';
import { ApiReference } from '../../reference/api.reference';
import band from '../../site/band.module.css';
import { InstallLine } from '../../site/install.line';
import { packagesText } from '../../site/packages.text';
import { showHead } from '../../site/page.head';
import { SiteHeader } from '../../site/site.header';
import { sitePackages } from '../../site/site.packages';
import { docHref, packageHref } from '../../site/site.paths';
import { Example } from './package.example';
import { CanvasSnippet, StartSnippet } from './package.snippets';
import { packageText } from './package.text';

import css from './package.module.css';

import type { PageHead } from '../../site/head.html';
import type { PagedPackage } from '../../site/site.packages';
import type { PackageExample } from './package.examples';

const readmeHref = (name: PagedPackage): string =>
  `https://github.com/JsPowWow/reely/tree/main/packages/${name}#readme`;

const npmHref = (name: PagedPackage): string => `https://www.npmjs.com/package/@reely/${name}`;

// a package that dommy's docs show at work in the DOM, and where
const dommyDocs: Partial<Record<PagedPackage, string>> = { signals: docHref('signals') };

export const packageHead = (name: PagedPackage): PageHead => ({
  title: `@reely/${name} | reely`,
  description: packagesText().why[name],
  canonical: packageHref(name),
});

interface PackagePageProps {
  name: PagedPackage;
  /** The package's live examples, the first of them leading the page. */
  examples: readonly PackageExample[];
  /** A page that says more than its examples lays them out among its topics itself, the API (`children`) last. */
  Guide?: (props: { examples: readonly PackageExample[]; children?: ReelyNode }) => Node;
}

/** A package's page: what it is for, how to install it, its measured facts, its live examples and its API. */
export const PackagePage = ({ name, examples, Guide }: PackagePageProps): Node => {
  const { version, gzipBytes, uses } = packages[name];
  const builtOn = sitePackages.filter((used) => uses.includes(used));
  showHead(() => packageHead(name));

  return (
    <>
      <SiteHeader current='packages' />
      <main id='main'>
        <section className={band.start} aria={{ ariaLabelledby: 'start-title' }}>
          <div className={band.startCopy}>
            <h1 id='start-title' className={css.name}>
              <span className={css.scope}>@reely/</span>
              {name}
            </h1>
            <p className={band.pitch}>{() => packagesText().why[name]}</p>
            <div className={band.actions}>
              <InstallLine name={name} />
              <a className={band.link} href={readmeHref(name)}>
                {() => packageText().readme}
              </a>
              <a className={band.link} href={npmHref(name)}>
                {() => packageText().npm}
              </a>
            </div>
          </div>
          <dl className={css.facts}>
            <div>
              <dt>{() => packageText().version}</dt>
              <dd>{version}</dd>
            </div>
            <div>
              <dt>{() => packagesText().gzip}</dt>
              <dd>{() => kB(gzipBytes)}</dd>
            </div>
            <div>
              <dt>{() => (builtOn.length === 0 ? packagesText().standsAlone : packagesText().builtOn)}</dt>
              <dd className={css.uses}>
                {builtOn.map((used) => (
                  <a href={packageHref(used)}>@reely/{used}</a>
                ))}
              </dd>
            </div>
          </dl>
        </section>
        {Guide ? (
          <Guide examples={examples}>
            <ApiReference name={name} />
          </Guide>
        ) : (
          <>
            {examples.map((example, index) => (
              <>
                <Example example={example}>
                  {index === 0 && dommyDocs[name] && (
                    <a className={css.inDocs} href={dommyDocs[name]}>
                      {() => packageText().inDommyDocs}
                    </a>
                  )}
                </Example>
                {index === 0 && <StartSnippet name={name} />}
              </>
            ))}
            {name === 'dommy-kit' && <CanvasSnippet />}
            <ApiReference name={name} />
          </>
        )}
      </main>
    </>
  );
};
