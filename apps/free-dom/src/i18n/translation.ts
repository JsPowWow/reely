let translating = false;

/**
 * Marks the running task as one that puts the site's words in another language: what it writes to the DOM
 * is no demo's doing. A mutation observer reports before the next task, so it still reads the mark.
 */
export const markTranslation = (): void => {
  translating = true;
  setTimeout(() => {
    translating = false;
  });
};

export const isTranslating = (): boolean => translating;
