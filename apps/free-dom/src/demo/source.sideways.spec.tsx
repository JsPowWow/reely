import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { runsOn } from './source.sideways';
import { SourceView } from './source.view';

import css from './demo.module.css';

const box = (scrollLeft: number): { scrollLeft: number; clientWidth: number; scrollWidth: number } => ({
  scrollLeft,
  clientWidth: 300,
  scrollWidth: 500,
});

describe('runsOn', () => {
  it('is true while code lies past the right edge', () => {
    expect([runsOn(box(0)), runsOn(box(199.5)), runsOn(box(200))]).toEqual([true, false, false]);
  });
});

describe('SourceView', () => {
  let dispose: VoidFunction = noop;

  afterEach(() => {
    dispose();
    vi.restoreAllMocks();
  });

  it('marks the right edge of a listing until its long lines are scrolled to', () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(500);
    const host = document.createElement('div');
    dispose = mount(host, () => <SourceView source={[[{ content: 'long' }]]} caption='long' />);
    const listing = host.querySelector('pre');
    const marked = (): boolean => host.querySelector(`.${css.more}`) !== null;
    listing?.dispatchEvent(new Event('scroll'));
    const before = marked();

    if (listing) {
      listing.scrollLeft = 200;
    }
    listing?.dispatchEvent(new Event('scroll'));

    expect([before, marked()]).toEqual([true, false]);
  });
});
