import { AccountGuard } from './demos/router/account.guard';
import accountGuardSource from './demos/router/account.guard.ts?highlight';
import { CurrencyPrices } from './demos/router/currency.prices';
import currencyPricesSource from './demos/router/currency.prices.tsx?highlight';
import { HelpWidget } from './demos/router/help.widget';
import helpWidgetSource from './demos/router/help.widget.tsx?highlight';
import { MailClient } from './demos/router/mail.client';
import mailClientSource from './demos/router/mail.client.ts?highlight';

import type { PackageExample } from './package.examples';

/** The router's demos: the two without dommy, then the two with its `<Router>`. */
export const routerExamples: readonly PackageExample[] = [
  { id: 'router', file: 'mail.client.ts', Demo: MailClient, source: mailClientSource },
  { id: 'routerGuard', file: 'account.guard.ts', Demo: AccountGuard, source: accountGuardSource },
  { id: 'routerHelp', file: 'help.widget.tsx', Demo: HelpWidget, source: helpWidgetSource },
  { id: 'routerKeep', file: 'currency.prices.tsx', Demo: CurrencyPrices, source: currencyPricesSource },
];
