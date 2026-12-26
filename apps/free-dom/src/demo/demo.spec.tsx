import { isInstanceOf } from '@reely/utils';

import { evolutionSteps } from '../pages/evolution/evolution.steps';
import { clickButton, flushMutations, readWrites } from '../testing/dom.testing';
import { firstRenderMs, MutationMeter, unflashed, unmetered } from './mutation.meter';
import { SourceView } from './source.view';

import type { SourceLines } from '../highlight/source.types';

/** What `make` renders, once its first render is over: what is written from then on is counted. */
const pastFirstRender = async <T,>(make: () => T): Promise<T> => {
  vi.useFakeTimers();
  const made = make();
  await vi.advanceTimersByTimeAsync(firstRenderMs);
  vi.useRealTimers();
  return made;
};

const renderStep = (slug: string): Promise<HTMLElement> => {
  const step = evolutionSteps.find((item) => item.slug === slug);
  if (!step) {
    throw new Error(`No "${slug}" step`);
  }
  return pastFirstRender(() => MutationMeter({ children: step.Demo() }));
};

describe('demo', () => {
  describe('MutationMeter', () => {
    afterEach(() => {
      Reflect.deleteProperty(Element.prototype, 'animate');
    });

    it('counts nothing of a first page that arrives after the mount, and tells it as built', async () => {
      vi.useFakeTimers();
      const list = document.createElement('ul');
      const meter = MutationMeter({ children: list });
      setTimeout(() => list.append(document.createElement('li'), document.createElement('li')), 400);

      await vi.advanceTimersByTimeAsync(400);
      const first = readWrites(meter);
      await vi.advanceTimersByTimeAsync(firstRenderMs);
      list.append(document.createElement('li'));
      await vi.advanceTimersByTimeAsync(0);
      vi.useRealTimers();

      expect(first).toEqual(['3', '0', '0', '0', '0']);
      expect(readWrites(meter)).toEqual(['3', '0', '0', '0', '1+1']);
    });

    it.each(['click', 'pointerdown', 'keydown', 'input', 'change'])(
      'counts what a reader does with `%s` at once, the first render still going',
      async (type) => {
        const text = document.createTextNode('0');
        const box = document.createElement('div');
        box.append(text);
        box.addEventListener(type, () => (text.data = '1'));
        const meter = MutationMeter({ children: box });

        box.dispatchEvent(new Event(type, { bubbles: true }));
        await flushMutations();

        expect(readWrites(meter)[1]).toBe('1+1');
      }
    );

    it('explains once, behind a disclosure, what a node is', () => {
      const meter = MutationMeter({ children: <p>demo</p> });
      const details = meter.querySelector('figcaption details');

      expect(details?.hasAttribute('open')).toBe(false);
      expect(details?.querySelector('summary')?.textContent).toContain('What is a node?');
      expect(details?.textContent).toContain('one element or one piece of text');
    });

    it('announces what a click changed, and keeps quiet about what a timer writes', async () => {
      const output = document.createElement('output');
      const button = document.createElement('button');
      button.addEventListener('click', () => (output.textContent = 'clicked'));
      const meter = await pastFirstRender(() => MutationMeter({ children: [output, button] }));
      const announced = (): string => meter.querySelector('[aria-live]')?.textContent ?? '';

      output.textContent = 'tick';
      await flushMutations();
      const afterTimer = announced();
      button.click();
      await flushMutations();

      expect([afterTimer, announced()]).toEqual([
        '',
        'Last change: 2 nodes added or removed. 3 writes since the first render.',
      ]);
    });

    it('leaves a demo that has its own status to be heard, and keeps the sentence to be read', async () => {
      const status = document.createElement('p');
      status.setAttribute('aria-live', 'polite');
      const button = document.createElement('button');
      button.addEventListener('click', () => (status.textContent = 'found'));
      const meter = await pastFirstRender(() => MutationMeter({ children: [status, button] }));
      const sentence = meter.querySelector('figcaption p');

      button.click();
      await flushMutations();

      expect(sentence?.getAttribute('aria-live')).toBe('off');
      expect(sentence?.textContent).toMatch(/^Last change/);
    });

    it('says one sentence for what an action changed, not one for each write that follows', async () => {
      const text = document.createElement('p');
      const button = document.createElement('button');
      button.addEventListener('click', () => (text.textContent = 'started'));
      const meter = await pastFirstRender(() => MutationMeter({ children: [text, button] }));
      const announced = (): string | null | undefined => meter.querySelector('[aria-live]')?.textContent;

      button.click();
      await flushMutations();
      const first = announced();
      text.textContent = 'a tick of the timer the click started';
      await flushMutations();

      expect(announced()).toBe(first);
    });

    it('tints the written node and draws no line around it, which is what focus looks like', async () => {
      const animate = vi.fn<Element['animate']>();
      Element.prototype.animate = animate;
      const output = document.createElement('output');
      await pastFirstRender(() => MutationMeter({ children: output }));

      output.textContent = 'written';
      await flushMutations();
      const [from, to] = animate.mock.calls[0]?.[0] as Keyframe[];

      expect(animate.mock.contexts).toEqual([output]);
      expect([Object.keys(from ?? {}), Object.keys(to ?? {})]).toEqual([['boxShadow'], ['boxShadow']]);
      expect(from?.['boxShadow']).toMatch(/^inset /);
      expect(to?.['boxShadow']).toMatch(/ transparent$/);
      expect(animate.mock.calls[0]?.[1]).toMatchObject({ duration: 600 });
    });

    it('holds the tint still under reduced motion', async () => {
      const animate = vi.fn<Element['animate']>();
      Element.prototype.animate = animate;
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }));
      const output = document.createElement('output');
      await pastFirstRender(() => MutationMeter({ children: output }));

      output.textContent = 'written';
      await flushMutations();
      const [from, to] = animate.mock.calls[0]?.[0] as Keyframe[];
      vi.unstubAllGlobals();

      expect(to).toEqual(from);
    });

    it('takes the tones of a pit band only when it stands on one', () => {
      const onPanel = MutationMeter({ children: <p>demo</p> });
      const onPit = MutationMeter({ children: <p>demo</p>, onPit: true });

      expect(onPit.classList.length).toBe(onPanel.classList.length + 1);
      expect([...onPanel.classList].every((name) => onPit.classList.contains(name))).toBe(true);
    });

    it('marks a count still at zero, so the board can keep it quiet', async () => {
      const text = document.createTextNode('');
      const meter = await pastFirstRender(() => MutationMeter({ children: <div>{text}</div> }));
      await flushMutations();
      const zeros = (): (string | undefined)[] =>
        Array.from(
          meter.querySelectorAll<HTMLElement>('figcaption dl > div[data-zero]'),
          (item) => item.dataset['zero']
        );
      expect(zeros()).toEqual(['true', 'true', 'true', 'true']);

      text.data = 'written';
      await flushMutations();

      expect(zeros()).toEqual(['false', 'true', 'true', 'true']);
    });

    it('counts a node removed and added back in one change as moved, not as a node write', async () => {
      const list = document.createElement('ul');
      list.append(document.createElement('li'), document.createElement('li'));
      const meter = await pastFirstRender(() => MutationMeter({ children: list }));
      await flushMutations();

      list.prepend(list.lastChild ?? list);
      list.append(document.createElement('li'));
      await flushMutations();
      const [, text, attributes, moved, nodes] = readWrites(meter).map((count) => Number.parseInt(count, 10));

      expect([text, attributes, moved, nodes]).toEqual([0, 0, 1, 1]);
    });

    it('flashes the rows an update moved, not the list that holds them', async () => {
      const animate = vi.fn();
      Element.prototype.animate = animate;
      const meter = await renderStep('keyed-list');

      clickButton(meter, 'Update prices');
      await flushMutations();
      const flashed = new Set<unknown>(animate.mock.contexts);

      expect(flashed.has(meter.querySelector('ol'))).toBe(false);
      expect([...flashed].some((element) => isInstanceOf(HTMLLIElement, element))).toBe(true);
    });

    it('tells each write count how many digits it has, so the board can fit it into its column', async () => {
      const text = document.createTextNode('');
      const meter = await pastFirstRender(() => MutationMeter({ children: <div>{text}</div> }));
      await flushMutations();
      const digits = (): string | undefined =>
        meter.querySelectorAll<HTMLElement>('figcaption dd')[1]?.style.getPropertyValue('--digits');
      expect(digits()).toBe('1');

      for (let write = 0; write < 10; write++) {
        text.data = String(write);
        await flushMutations();
      }

      expect(digits()).toBe('2');
    });

    it('counts but does not flash the writes inside a part that animates itself', async () => {
      const animate = vi.fn();
      Element.prototype.animate = animate;
      const tile = document.createElement('span');
      tile.append('A');
      const board = <div {...unflashed}>{tile}</div>;
      const meter = await pastFirstRender(() => MutationMeter({ children: board }));
      await flushMutations();

      tile.firstChild?.replaceWith('B');
      tile.className = 'turn';
      await flushMutations();
      const [, text, attributes, , nodes] = readWrites(meter).map((count) => Number.parseInt(count, 10));

      expect(animate).not.toHaveBeenCalled();
      expect([text, attributes, nodes]).toEqual([0, 1, 2]);
    });

    it('leaves a part that is not of the demo out of the counts, the built figure and the flashes', async () => {
      const animate = vi.fn();
      Element.prototype.animate = animate;
      const aside = document.createElement('div');
      Object.entries(unmetered).forEach(([name, value]) => aside.setAttribute(name, value));
      aside.append('about');
      const list = document.createElement('ul');
      const meter = await pastFirstRender(() => MutationMeter({ children: [list, aside] }));
      await flushMutations();

      aside.setAttribute('open', '');
      aside.append(document.createElement('p'));
      (aside.firstChild ?? aside).textContent = 'more';
      await flushMutations();
      const ignored = readWrites(meter);
      list.append(document.createElement('li'));
      await flushMutations();

      expect(ignored).toEqual(['1', '0', '0', '0', '0']);
      expect(readWrites(meter)).toEqual(['1', '0', '0', '0', '1+1']);
      expect(animate).toHaveBeenCalledTimes(1);
    });

    it('posts each count of writes on split-flap tiles, one tile per digit', async () => {
      const text = document.createTextNode('0');
      const meter = await pastFirstRender(() => MutationMeter({ children: text }));
      const tiles = (): string =>
        Array.from(meter.querySelectorAll('figcaption dd'))[1]?.querySelector('[aria-hidden="true"]')?.textContent ??
        '';
      await flushMutations();

      for (let edit = 1; edit <= 10; edit++) {
        text.data = String(edit);
        await flushMutations();
      }
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(tiles()).toBe('10');
      expect(readWrites(meter)[1]).toBe('10+1');
    });

    it('flashes the nodes a small change touched, and leaves a large change to the counts', async () => {
      const animate = vi.fn();
      Element.prototype.animate = animate;
      const small = await renderStep('bind');
      const large = await renderStep('keyed-list');

      clickButton(small, '+1');
      await flushMutations();
      const flashedForSmall = animate.mock.calls.length;
      animate.mockClear();
      for (let update = 0; update < 12; update++) {
        clickButton(large, 'Update prices');
      }
      await flushMutations();

      expect(flashedForSmall).toBe(1);
      expect(animate).not.toHaveBeenCalled();
    });
  });

  describe('SourceView', () => {
    // one snippet may be listed twice on a page: as landmarks the two would be told apart by nothing
    it('names a listing a keyboard can scroll, without making it a landmark', () => {
      const view = SourceView({ source: [], caption: 'main.ts' });
      const listing = view.querySelector('pre');

      expect(listing?.getAttribute('role')).toBe('group');
      expect(listing?.tabIndex).toBe(0);
      expect(listing?.getAttribute('aria-labelledby')).not.toBeNull();
    });

    // a source without colors, one token per line
    const plain = (text: string): SourceLines => text.split('\n').map((line) => [{ content: line }]);

    it('marks lines that the previous step did not have', () => {
      const view = SourceView({
        source: plain('const a = 1;\nconst b = 2;'),
        caption: 'New',
        previous: plain('const a = 1;'),
      });

      expect(Array.from(view.querySelectorAll('ins')).map((line) => line.textContent)).toEqual(['const b = 2;\n']);
    });

    it('marks structural lines too, by a line diff rather than a lookup', () => {
      const view = SourceView({
        source: plain('run(() => {\n  one();\n});\nrun(() => {\n  two();\n});'),
        caption: 'New',
        previous: plain('run(() => {\n  one();\n});'),
      });

      expect(Array.from(view.querySelectorAll('ins')).map((line) => line.textContent)).toEqual([
        'run(() => {\n',
        '  two();\n',
        '});\n',
      ]);
    });

    it('marks blank lines inside an inserted block, but not around it', () => {
      const view = SourceView({
        source: plain('const a = 1;\n\nconst b = 2;\n\nconst c = 3;'),
        caption: 'New',
        previous: plain('const a = 1;\n'),
      });

      expect(Array.from(view.querySelectorAll('ins')).map((line) => line.textContent)).toEqual([
        'const b = 2;\n',
        '\n',
        'const c = 3;\n',
      ]);
    });

    it('colors each token with its theme color', () => {
      const view = SourceView({
        source: [[{ content: 'const', color: '#9CC3FF' }, { content: ' count = 0;' }]],
        caption: 'Source',
      });
      const [keyword, rest] = Array.from(view.querySelectorAll('code span span'));

      expect(keyword?.textContent).toBe('const');
      expect(isInstanceOf(HTMLElement, keyword) && keyword.style.color).toBe('rgb(156, 195, 255)');
      expect(rest?.textContent).toBe(' count = 0;');
    });

    it('marks nothing without a previous source', () => {
      const view = SourceView({ source: plain('const a = 1;'), caption: 'Source' });

      expect(view.querySelectorAll('ins')).toHaveLength(0);
    });
  });
});
