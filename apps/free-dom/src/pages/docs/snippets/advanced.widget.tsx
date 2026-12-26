import { mount, signal } from '@reely/dommy';

export const visitors = signal(0);

class VisitorCount extends HTMLElement {
  private readonly root = this.attachShadow({ mode: 'open' });
  private dispose?: VoidFunction;

  public connectedCallback(): void {
    this.dispose = mount(this.root, () => [
      <style>{'p { font-weight: 700 }'}</style>,
      <p>Visitors: {visitors}</p>,
    ]);
  }

  public disconnectedCallback(): void {
    this.dispose?.(); // also when the host wipes it with `innerHTML = ''`
  }
}
customElements.define('visitor-count', VisitorCount);
// the host page writes <visitor-count></visitor-count>
