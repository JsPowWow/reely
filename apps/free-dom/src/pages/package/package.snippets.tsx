import { SourceView } from '../../demo/source.view';
import exampleCss from '../../site/example.module.css';
import { startSources } from './package.starts';
import { packageText } from './package.text';
import canvasSource from './snippets/canvas.fit.ts?highlight';

import type { SitePackage } from '../../site/site.packages';

/** A package's whole first program, to copy: what its live examples leave out to speak two languages. */
export const StartSnippet = ({ name }: { name: SitePackage }): Node => (
  <section className={exampleCss.example} aria={{ ariaLabelledby: 'paste-title' }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id='paste-title' className={exampleCss.exampleTitle}>
        {() => packageText().start.title}
      </h2>
      <p className={exampleCss.claim}>{() => packageText().start.claim}</p>
    </header>
    <SourceView source={startSources[name]} caption='main.ts' />
  </section>
);

/** The whole of a canvas fitted to its box, to copy: `canvasFit` of `@reely/dommy-kit` with its fields. */
export const CanvasSnippet = (): Node => (
  <section className={exampleCss.example} aria={{ ariaLabelledby: 'canvas-title' }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id='canvas-title' className={exampleCss.exampleTitle}>
        {() => packageText().canvas.title}
      </h2>
      <p className={exampleCss.claim}>{() => packageText().canvas.claim}</p>
    </header>
    <SourceView source={canvasSource} caption='main.ts' />
  </section>
);
