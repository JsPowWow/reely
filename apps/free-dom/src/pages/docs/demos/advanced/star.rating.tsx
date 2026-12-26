import { button, signal } from '@reely/dommy';

import { t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// An element of its own, as a library would ship it: an
// attribute in, an event out.
class StarRating extends HTMLElement {
  public static readonly observedAttributes = ['stars'];

  private readonly marks = [1, 2, 3, 4, 5].map((star) =>
    button({
      type: 'button',
      aria: { ariaLabel: t('{star} of 5', { star }) },
      onClick: () =>
        this.dispatchEvent(new CustomEvent('rating-change', { detail: star })),
    })
  );

  public get stars(): number {
    return Number(this.getAttribute('stars'));
  }

  public set stars(value: number) {
    this.setAttribute('stars', String(value));
  }

  public connectedCallback(): void {
    this.replaceChildren(...this.marks);
  }

  public attributeChangedCallback(): void {
    this.marks.forEach((mark, index) => {
      mark.textContent = index < this.stars ? '★' : '☆';
      mark.setAttribute('aria-pressed', String(index + 1 === this.stars));
    });
  }
}
customElements.define('star-rating', StarRating);

// what types the tag and the event,
// in JSX and `createElement`
declare global {
  interface HTMLElementTagNameMap {
    'star-rating': StarRating;
  }
  interface HTMLElementEventMap {
    'rating-change': CustomEvent<number>;
  }
}

export const RideRating = (): Node => {
  const stars = signal(3);

  return (
    <div className={css.row}>
      <span>{t('Rate the ride')}</span>
      <star-rating
        role='group'
        aria={{ ariaLabel: t('Rate the ride') }}
        stars={stars}
        on:rating-change={(event) => (stars.value = event.detail)}
      />
      <output>{stars}</output>
    </div>
  );
};
