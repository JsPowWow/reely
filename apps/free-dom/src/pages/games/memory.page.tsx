import { MutationMeter } from '../../demo/mutation.meter';
import band from '../../site/band.module.css';
import { showHead } from '../../site/page.head';
import { SiteHeader } from '../../site/site.header';
import { packageHref, sitePaths } from '../../site/site.paths';
import { gamesText, memoryPackages } from './games.text';
import { MemoryGame } from './memory/memory.game';
import { MemoryStory } from './memory.story';

import css from './games.module.css';

import type { PageHead } from '../../site/head.html';

export const memoryHead = (): PageHead => ({
  title: gamesText().documentTitle,
  description: gamesText().description,
  canonical: sitePaths.memory,
});

/** The memory game, played on a live write board, then the story of how it is built. */
export const MemoryPage = (): Node => {
  // the game plays at once; its highlighted sources, most of the page's weight, follow in a chunk of their own
  const sources = import('./memory/memory.sources');

  showHead(memoryHead);

  return (
    <>
      <SiteHeader current='games' />
      <main id='main'>
        <section className={`${band.start} ${css.start}`} aria={{ ariaLabelledby: 'memory-title' }}>
          <div className={`${band.startCopy} ${css.intro}`}>
            <h1 id='memory-title' className={css.title}>
              {() => gamesText().title}
            </h1>
            <p className={css.pitch}>{() => gamesText().pitch}</p>
          </div>
          <div className={css.play}>
            <MutationMeter beside>
              <MemoryGame />
            </MutationMeter>
          </div>
          <div className={`${band.startCopy} ${css.about}`}>
            <div className={css.credits}>
              <p className={css.creditsTitle}>{() => gamesText().madeWith}</p>
              <ul className={css.creditList}>
                {memoryPackages.map((name) => (
                  <li>
                    <a href={packageHref(name)}>@reely/{name}</a>
                    {() => `: ${gamesText().parts[name]}`}
                  </li>
                ))}
              </ul>
            </div>
            <p className={band.builtWith}>{() => gamesText().builtWith}</p>
          </div>
        </section>
        <MemoryStory sources={sources} />
      </main>
    </>
  );
};
