import { button, mount, signal } from '@reely/dommy';

const likes = signal(0);

// the getter is bound to the button's one text node: a click writes that node and nothing else
mount(document.body, () => button({ onClick: () => likes.value++ }, () => `Like ${likes.value}`));
