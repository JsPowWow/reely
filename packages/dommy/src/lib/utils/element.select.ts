import { onCleanup } from '@reely/signals';

/**
 * A `select` forgets a choice it has no option for, and picks another one when its options change:
 * `choose` runs again after such a change. A static choice stands only until the user makes one.
 */
export const keepChoice = (select: HTMLSelectElement, choose: VoidFunction, isStatic: boolean): void => {
  // the observer is scoped to this select, and catches options however they got there
  const observer = new MutationObserver(choose);
  const release = (): void => observer.disconnect();
  observer.observe(select, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['value'],
  });
  if (isStatic) {
    select.addEventListener('change', release, { once: true });
  }
  onCleanup(release);
};
