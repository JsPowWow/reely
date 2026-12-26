import { noop } from '@reely/utils';

// the faces a Russian page is set in (`styles.css`), and a letter of each of their two files
const faces = [
  '400 1em "Golos Text"',
  '700 1em "Golos Text"',
  '800 1em "Fira Sans Extra Condensed"',
  '400 1em "JetBrains Mono"',
];
const bothScripts = 'aя';

// as long as a prerendered page is held for its faces (`head.html.ts`)
const longest = 3000;

/** Settles once the faces of a Russian page are in, or have failed, or three seconds have passed. */
export const russianFaces = (): Promise<void> =>
  new Promise((done) => {
    // a document without the font loading API, as in a test, has nothing to wait for
    if (!document.fonts) {
      done();
      return;
    }
    setTimeout(done, longest);
    void Promise.allSettled(faces.map((face) => document.fonts.load(face, bothScripts)))
      .then(noop)
      .then(done);
  });
