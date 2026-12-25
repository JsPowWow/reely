import type { ReelyNode } from '@reely/dommy';
import { pageLoading } from '@reely/dommy/router';

import { SiteFooter } from './site.footer';

import css from './site.module.css';

/** What stands around every page: the bar that runs while the next page loads, and the foot of the site. */
export const SiteFrame = ({ children }: { children?: ReelyNode }): Node => (
  <>
    <div className={css.loading} hidden={() => !pageLoading()} />
    {children}
    <SiteFooter />
  </>
);
