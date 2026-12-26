import { SourceView } from '../../demo/source.view';
import exampleCss from '../../site/example.module.css';
import { packageText } from './package.text';
import canvasSource from './snippets/canvas.fit.ts?highlight';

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
