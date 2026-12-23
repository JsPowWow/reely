import { meta, onCleanup } from '@reely/dommy';

/**
 * Describes the page for search results and link previews while it is shown, following the language; the tag
 * leaves with the page, so the next page never inherits a description that is not its own. The site's own
 * description from `index.html` steps aside meanwhile, so the head never holds two.
 */
export const describePage = (description: () => string): void => {
  const tag = meta({ name: 'description', content: description });
  const sites = document.head.querySelector('meta[name="description"]');
  if (sites) {
    sites.replaceWith(tag);
  } else {
    document.head.append(tag);
  }
  onCleanup(() => (sites ? tag.replaceWith(sites) : tag.remove()));
};
