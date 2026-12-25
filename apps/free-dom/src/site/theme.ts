import { effect } from '@reely/dommy';
import { persisted } from '@reely/dommy-kit';

/** The themes the site is drawn in. */
export type Theme = 'light' | 'dark';

const isChoice = (stored: unknown): stored is Theme | null =>
  stored === null || stored === 'light' || stored === 'dark';

const themeOf = (dark: boolean): Theme => (dark ? 'dark' : 'light');

// only a theme the reader picked against the system is kept; until then the style sheet follows the system.
// `index.html` reads the same key before the first paint
const choice = persisted<Theme | null>('reely.theme', null, { is: isChoice });

effect(() => {
  const { dataset } = document.documentElement;
  if (choice.value === null) {
    delete dataset['theme'];
  } else {
    dataset['theme'] = choice.value;
  }
});

/** Whether the page is shown dark: the reader's choice, else what the system asks for. */
export const shownDark = (systemDark: boolean): boolean => (choice.value ?? themeOf(systemDark)) === 'dark';

/** Turns the theme over; back to what the system asks for, it follows the system again. */
export const toggleTheme = (systemDark: boolean): void => {
  const dark = !shownDark(systemDark);
  choice.value = dark === systemDark ? null : themeOf(dark);
};
