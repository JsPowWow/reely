import { defineDommyConfig, mount } from '@reely/dommy';
import { Router } from '@reely/dommy/router';
import { scopedLogger } from '@reely/logger';

import { localeParam } from './i18n/locale';
import { showLocaleInAddress } from './i18n/locale.address';
import { followPagerKey } from './routing/pager.keys';
import { siteRoutes } from './routing/routes';
import { FailedPage } from './site/failed.page';
import { SiteFrame } from './site/site.frame';
import { handover } from './site/static.page';

// in development, dommy's warnings reach the console: a bound node, a string handler, an unowned binding
if (import.meta.env.DEV) {
  defineDommyConfig({ useLogger: true, logger: scopedLogger('dommy').setEnabled(true), warnUnowned: true });
}

const { routes, takeOver, ready } = handover(document.body, siteRoutes);

// a page that did not load (a lost connection, a chunk gone after a deploy) or a bug: say so, not a blank page
const failed = (error: Error): Node => {
  scopedLogger('free-dom').error(error);
  takeOver();
  return <FailedPage />;
};

document.addEventListener('keydown', followPagerKey);
showLocaleInAddress();
// a reader who chose Russian last time sees it from the first render, not after a flash of English
void ready(location.pathname + location.search).then(() =>
  mount(document.body, () => (
    <SiteFrame>
      <Router
        routes={routes}
        keep={[localeParam]}
        catch={failed}
        readerMoved={() => 'moved' in document.documentElement.dataset}
      />
    </SiteFrame>
  ))
);
