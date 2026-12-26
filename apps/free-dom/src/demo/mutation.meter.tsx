import { isString } from '@reely/basics';
import type { ReelyNode, Signal } from '@reely/dommy';
import {
  batch,
  computed,
  dd,
  details,
  div,
  dl,
  dt,
  figcaption,
  figure,
  Keyed,
  onCleanup,
  p,
  signal,
  span,
  summary,
} from '@reely/dommy';
import { later } from '@reely/dommy-kit';
import { exhaustiveGuard, hasSome, isInstanceOf, isNil, isSomeFunction, noop } from '@reely/utils';

import { FlapText } from '../flap/flap.text';
import { isTranslating } from '../i18n/translation';
import { flashMs } from './demo.flash';
import { pointFrom } from './demo.pointing';
import { demoText } from './demo.text';

import css from './demo.module.css';

import type { Pointed } from './demo.pointing';
import type { WriteKind } from './demo.types';

const writeKinds: readonly WriteKind[] = ['text', 'attribute', 'move', 'node'];

const countSignals = (): Record<WriteKind, Signal<number>> => ({
  text: signal(0),
  attribute: signal(0),
  move: signal(0),
  node: signal(0),
});

/** Props of a part that is not the demo (the code under a game's board): neither its nodes nor its writes are told. */
export const unmetered = { 'data-meter': 'off' } as const;

const isUnmetered = (node: Node): boolean => {
  const element = isInstanceOf(Element, node) ? node : node.parentElement;
  return hasSome(element?.closest('[data-meter="off"]'));
};

// a roving `tabindex` only says where focus goes next: nothing on the screen changes
const isWrite = (record: MutationRecord): boolean => !isUnmetered(record.target) && record.attributeName !== 'tabindex';

/** The nodes one change removed, and those it inserted; a node in both was moved. */
interface ChildListChange {
  removed: Set<Node>;
  added: Set<Node>;
}

const toChildListChange = (records: readonly MutationRecord[]): ChildListChange => {
  const change: ChildListChange = { removed: new Set(), added: new Set() };
  for (const record of records) {
    record.removedNodes.forEach((node) => isUnmetered(node) || change.removed.add(node));
    record.addedNodes.forEach((node) => isUnmetered(node) || change.added.add(node));
  }
  return change;
};

/** Counts one change by kind: a node removed and inserted again within it is one move. */
const countWrites = (records: readonly MutationRecord[]): Record<WriteKind, number> => {
  const counts = { text: 0, attribute: 0, move: 0, node: 0 } satisfies Record<WriteKind, number>;
  for (const record of records) {
    switch (record.type) {
      case 'characterData':
        counts.text += 1;
        break;
      case 'attributes':
        counts.attribute += 1;
        break;
      case 'childList':
        break;
      default:
        exhaustiveGuard(record.type);
    }
  }
  const { removed, added } = toChildListChange(records);
  counts.move = [...added].filter((node) => removed.has(node)).length;
  counts.node = added.size + removed.size - 2 * counts.move;
  return counts;
};

/** Counts the elements and non-blank text nodes inside `root`, without `root` itself. */
const countNodes = (root: Node): number => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => {
    if (isUnmetered(node)) {
      return NodeFilter.FILTER_REJECT;
    }
    return node.nodeType === Node.TEXT_NODE && node.textContent?.trim() === ''
      ? NodeFilter.FILTER_SKIP
      : NodeFilter.FILTER_ACCEPT;
  });
  let count = 0;
  while (walker.nextNode()) {
    count++;
  }
  return count;
};

/** The running total keeps the text different on every change, so a live region announces repeated clicks too. */
const describeChange = (delta: Readonly<Record<WriteKind, number>>, total: number): string => {
  const { count, change } = demoText().meter;
  const writes = writeKinds.filter((kind) => delta[kind] > 0).map((kind) => count[kind](delta[kind]));
  return writes.length === 0 ? '' : change(writes, total);
};

/** More records than this in one change are shown by the counts alone: flashing them all would cost the frame. */
const flashLimit = 100;

const prefersReducedMotion = (): boolean =>
  isSomeFunction(window.matchMedia) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The added nodes, so a moved row lights up itself, or the edited node; a removed node is gone. */
const touchedBy = (record: MutationRecord): Node[] =>
  record.type === 'childList' ? Array.from(record.addedNodes).filter((node) => !isUnmetered(node)) : [record.target];

/** Props of a part that shows its own changes (a split-flap board turning its letters): its writes are counted, not flashed. */
export const unflashed = { 'data-flash': 'off' } as const;

/* A tint laid over the node's own background: an inset shadow takes no room and, unlike an outline, never reads as focus. */
const fill = (color: string): string => `inset 0 0 0 100vmax ${color}`;

const flash = (record: MutationRecord, moved: ReadonlySet<Node>): void => {
  for (const node of touchedBy(record)) {
    const token = record.type === 'childList' && !moved.has(node) ? '--tint-node' : '--tint-edit';
    const element = isInstanceOf(Element, node) ? node : node.parentElement;
    if (isNil(element) || !isSomeFunction(element.animate) || element.closest('[data-flash="off"]')) {
      continue;
    }
    const boxShadow = fill(getComputedStyle(element).getPropertyValue(token));
    const fadeOut = prefersReducedMotion() ? boxShadow : fill('transparent');
    element.animate([{ boxShadow }, { boxShadow: fadeOut }], { duration: flashMs, easing: 'ease-out' });
  }
};

const readoutClass = {
  text: css.readoutEdit,
  attribute: css.readoutEdit,
  move: css.readoutMove,
  node: css.readoutNode,
} satisfies Record<WriteKind, string | undefined>;

/** A count posted on split-flap tiles, one tile per digit: a longer count gets a new row of tiles. */
const FlapCount = ({ count }: { count: Signal<number> }): Node => {
  const digits = computed(() => String(count.value).length);
  return Keyed({
    value: digits,
    children: (width) => FlapText({ text: () => String(count.value), width, align: 'end' }),
  });
};

interface MutationMeterProps {
  children?: ReelyNode;
  /** Told the source lines of the element pointed at or just changed, for the listing beside the demo. */
  pointed?: Pointed;
  /** The write board stands beside the demo where the page is wide, and in one compact row under it elsewhere. */
  beside?: boolean;
  /** The meter stands on a pit band, in the band's own dark tones, with no panel of its own. */
  onPit?: boolean;
}

/**
 * How long after its mount a demo's writes still belong to its first render, a first page or answer that
 * arrives late included; a reader's first action ends it sooner.
 */
export const firstRenderMs = 1200;

const userActions = ['pointerdown', 'click', 'input', 'change', 'keydown'] as const;
const announceAfterActionMs = 1000;

// a demo that speaks for itself: the meter does not talk over it
const ownStatus = '[role="status"], [aria-live]:not([aria-live="off"]), output:not([aria-live="off"])';

/** The label of a count, and the short one a narrow screen shows instead. */
const term = (kind: 'built' | WriteKind): HTMLElement =>
  dt(
    null,
    span({ className: css.long }, () => (kind === 'built' ? demoText().meter.built : demoText().meter.labels[kind])),
    span({ className: css.short }, () => demoText().meter.short[kind])
  );

/** Wraps a demo: counts its first-render nodes and its later DOM writes by kind, flashes each change and announces what a visitor's action changed, unless the demo has a status of its own. */
export const MutationMeter = ({
  children,
  pointed,
  beside = false,
  onPit = false,
}: MutationMeterProps): HTMLElement => {
  const totals = countSignals();
  const deltas = countSignals();
  // kept as figures, so it is said in the language the site is in now
  const lastChange = signal({ delta: { text: 0, attribute: 0, move: 0, node: 0 }, total: 0 });

  const stage = div({ className: css.stage }, children);
  const built = signal(countNodes(stage));
  let rendering = true;
  const rendered = (): void => {
    rendering = false;
  };
  later(firstRenderMs, rendered);
  const quiet = signal(hasSome(stage.querySelector(ownStatus)));
  // a screen reader hears one sentence about the visitor's own action; a timer's writes stay silent
  let actedAt = Number.NEGATIVE_INFINITY;
  let unsaid = false;
  const listening = new AbortController();
  for (const type of userActions) {
    const noteAction = (): void => {
      rendered();
      actedAt = performance.now();
      unsaid = true;
    };
    stage.addEventListener(type, noteAction, { capture: true, signal: listening.signal });
  }
  onCleanup(() => listening.abort());
  const lightLines = isNil(pointed) ? noop : pointFrom(stage, pointed);

  const observer = new MutationObserver((all) => {
    const records = all.filter(isWrite);
    // nothing of the demo changed: the last deltas stay posted
    if (records.length === 0) {
      return;
    }
    if (rendering) {
      built.value = countNodes(stage);
      return;
    }
    // the words are being put in another language: no write of the demo's
    if (isTranslating()) {
      return;
    }
    const delta = countWrites(records);
    batch(() => {
      for (const kind of writeKinds) {
        totals[kind].value += delta[kind];
        deltas[kind].value = delta[kind];
      }
      if (unsaid && performance.now() - actedAt < announceAfterActionMs) {
        unsaid = false;
        quiet.value = hasSome(stage.querySelector(ownStatus));
        lastChange.value = { delta, total: writeKinds.reduce((sum, kind) => sum + totals[kind].value, 0) };
      }
    });
    if (records.length <= flashLimit) {
      const { removed, added } = toChildListChange(records);
      const moved = new Set([...added].filter((node) => removed.has(node)));
      records.forEach((record) => flash(record, moved));
      lightLines(records.flatMap(touchedBy));
    }
  });
  observer.observe(stage, { subtree: true, childList: true, attributes: true, characterData: true });
  onCleanup(() => observer.disconnect());

  const readout = (kind: WriteKind): HTMLElement =>
    div(
      { className: readoutClass[kind], 'data-zero': () => String(totals[kind].value === 0) },
      term(kind),
      // the figure shrinks to fit its column as it grows
      dd(
        { styles: { '--digits': () => String(String(totals[kind].value).length) } },
        FlapCount({ count: totals[kind] }),
        span({ className: css.delta, aria: { ariaHidden: 'true' } }, () =>
          deltas[kind].value > 0 ? `+${deltas[kind].value}` : ''
        )
      )
    );

  return figure(
    { className: [css.meter, beside && css.beside, onPit && css.pit].filter(isString).join(' ') },
    stage,
    figcaption(
      { className: css.readouts },
      dl(
        { className: css.board },
        div({ className: css.readoutBuilt }, term('built'), dd(null, built)),
        writeKinds.map(readout)
      ),
      p({ className: 'visually-hidden', aria: { ariaLive: () => (quiet.value ? 'off' : 'polite') } }, () =>
        describeChange(lastChange.value.delta, lastChange.value.total)
      ),
      details(
        { className: css.counted },
        summary(
          null,
          span({ className: css.long }, () => demoText().meter.what),
          span({ className: css.short, aria: { ariaHidden: 'true' } }, '?')
        ),
        p(null, () => demoText().meter.explained)
      )
    )
  );
};
