import { AccountGuard } from './demos/router/account.guard';
import accountGuardSource from './demos/router/account.guard.ts?highlight';
import { CurrencyPrices } from './demos/router/currency.prices';
import currencyPricesSource from './demos/router/currency.prices.tsx?highlight';
import { FilesBrowser } from './demos/router/files.browser';
import filesBrowserSource from './demos/router/files.browser.tsx?highlight';
import { HelpWidget } from './demos/router/help.widget';
import helpWidgetSource from './demos/router/help.widget.tsx?highlight';
import { IssuesBoard } from './demos/router/issues.board';
import issuesBoardSource from './demos/router/issues.board.tsx?highlight';
import { MailClient } from './demos/router/mail.client';
import mailClientSource from './demos/router/mail.client.ts?highlight';
import { PhotoGallery } from './demos/router/photo.gallery';
import photoGallerySource from './demos/router/photo.gallery.ts?highlight';
import { LazySettings } from './demos/router/settings.lazy';
import lazySettingsSource from './demos/router/settings.lazy.ts?highlight';
import { ShopSearch } from './demos/router/shop.search';
import shopSearchSource from './demos/router/shop.search.ts?highlight';

import type { PackageExample } from './package.examples';

export const routerExamples: readonly PackageExample[] = [
  { id: 'router', file: 'mail.client.ts', Demo: MailClient, source: mailClientSource },
  { id: 'routerLazy', file: 'settings.lazy.ts', Demo: LazySettings, source: lazySettingsSource },
  { id: 'routerSearch', file: 'shop.search.ts', Demo: ShopSearch, source: shopSearchSource },
  { id: 'routerGuard', file: 'account.guard.ts', Demo: AccountGuard, source: accountGuardSource },
  { id: 'routerGallery', file: 'photo.gallery.ts', Demo: PhotoGallery, source: photoGallerySource },
  { id: 'routerHelp', file: 'help.widget.tsx', Demo: HelpWidget, source: helpWidgetSource },
  { id: 'routerKeep', file: 'currency.prices.tsx', Demo: CurrencyPrices, source: currencyPricesSource },
  { id: 'routerFiles', file: 'files.browser.tsx', Demo: FilesBrowser, source: filesBrowserSource },
  { id: 'routerIssues', file: 'issues.board.tsx', Demo: IssuesBoard, source: issuesBoardSource },
];
