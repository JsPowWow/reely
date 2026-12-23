import type { Nullable } from '@reely/utils';

import { pointing } from './demo.pointing';
import { MutationMeter } from './mutation.meter';
import { SourceView } from './source.view';

import type { SourceLines } from '../highlight/source.types';

interface DemoWithSourceProps {
  demo: () => Node;
  /** The module that renders `demo`, imported with `?highlight`. */
  source: SourceLines;
  caption: string | (() => string);
  previous?: Nullable<SourceLines>;
}

/** A demo in its meter and its listing, which lights the lines of what is pointed at or changes. */
export const DemoWithSource = ({ demo: Demo, source, caption, previous }: DemoWithSourceProps): Node => {
  const pointed = pointing();
  return (
    <>
      <MutationMeter pointed={pointed}>
        <Demo />
      </MutationMeter>
      <SourceView source={source} caption={caption} previous={previous} pointed={pointed} fold />
    </>
  );
};
