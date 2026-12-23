import { div, li, ul } from '@reely/dommy';

import { t, word, type DemoWord } from '../../../demo/demo.words';
import css from '../../docs/demos/demos.module.css';

// `into(parent, build)`: the block gets a tag that appends to `parent`, which
// its closure holds, so there is no current parent to share.
const into = <T extends Element>(
  parent: T,
  build: (row: (text: Node) => void) => void
): T => {
  build((text) => parent.append(li(null, text)));
  return parent;
};

const panel = (title: DemoWord, load: () => Promise<Node>): HTMLUListElement =>
  into(ul({ aria: { ariaLabel: t(title) } }), async (row) => {
    row(word(title));
    row(await load());
  });

export const PanelsInto = (): Node => {
  const shown = div({ className: css.status });
  return (
    <div className={css.row}>
      <button
        onClick={() =>
          shown.replaceChildren(
            panel('Inbox', async () => word('3 unread')),
            panel('Calendar', async () => word('Stand-up at 10:00'))
          )
        }
      >
        {t('Load both panels')}
      </button>
      {shown}
    </div>
  );
};
