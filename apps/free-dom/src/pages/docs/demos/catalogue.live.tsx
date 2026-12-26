import { followLinks } from '@reely/dommy/router';

import { Catalogue } from './catalogue';
import { tabHistory } from './catalogue.tab';

/** The catalogue on the docs page: its address in memory, its pages in a box. */
export const CatalogueDemo = (): Node => {
  const tab = tabHistory('/');
  const app = <Catalogue history={tab.history} back={tab.back} />;
  followLinks(app, tab.history.navigate);
  return app;
};
