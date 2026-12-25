import { mount } from '@reely/dommy';
import { isInstanceOf, noop } from '@reely/utils';

import { textsLoaded } from '../i18n/localized';
import { siteRoutes } from '../routing/routes';
import { SiteFrame } from './site.frame';

/** The same numbers every render, so a shuffled board is written the same way every build. */
const withFixedChance = <T,>(render: () => T): T => {
  const chance = Math.random;
  let seed = 1;
  Math.random = (): number => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  try {
    return render();
  } finally {
    Math.random = chance;
  }
};

// a page is written as it rests: under reduced motion a split-flap tile shows its letter at once
const atRest = <T,>(render: () => T): T => {
  const { matchMedia } = window;
  window.matchMedia = (query): MediaQueryList =>
    Object.assign(new EventTarget(), {
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: noop,
      removeListener: noop,
    });
  try {
    return render();
  } finally {
    window.matchMedia = matchMedia;
  }
};

// a field's content is a property, which markup does not carry
const writeFields = (root: Element): void => {
  for (const field of root.querySelectorAll('input, textarea, select')) {
    if (isInstanceOf(HTMLInputElement, field)) {
      field.checked ? field.setAttribute('checked', '') : field.removeAttribute('checked');
      field.type !== 'file' && field.value !== '' && field.setAttribute('value', field.value);
    } else if (isInstanceOf(HTMLTextAreaElement, field)) {
      field.textContent = field.value;
    } else if (isInstanceOf(HTMLSelectElement, field)) {
      [...field.options].forEach((option) => option.toggleAttribute('selected', option.selected));
    }
  }
};

// what a narrow screen folds is decided before the page is painted, not when the app arrives
const foldOnNarrow = (root: Element): void => {
  for (const fold of root.querySelectorAll('details[data-closed-narrow]')) {
    const script = document.createElement('script');
    script.textContent =
      '{const d=document.currentScript.previousElementSibling;' +
      "matchMedia(d.dataset.closedNarrow).matches&&d.removeAttribute('open')}";
    fold.after(script);
  }
};

/**
 * The markup of the page at `path`, as the app renders it first, in the language chosen: what the build writes
 * into the page's file for a reader to see before any script runs. Needs a document; leaves none of the render.
 */
export const renderPage = async (path: string): Promise<string> => {
  const page = await siteRoutes(path);
  if (!page) {
    throw new Error(`No page to prerender at ${path}`);
  }
  await textsLoaded();
  const stage = document.createElement('div');
  document.body.append(stage);
  let dispose: VoidFunction = noop;
  try {
    dispose = atRest(() => withFixedChance(() => mount(stage, () => <SiteFrame>{page()}</SiteFrame>)));
    // a demo's own routes answer in a moment; its clocks take longer than that
    await new Promise((settled) => setTimeout(settled));
    await textsLoaded();
    writeFields(stage);
    foldOnNarrow(stage);
    return stage.innerHTML;
  } finally {
    dispose();
    stage.remove();
  }
};
