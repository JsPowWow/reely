import { Tickets as BatchTickets } from '../evolution/steps/step11.batch';
import batchSource from '../evolution/steps/step11.batch.ts?highlight';
import { Board as KeyedBoard } from '../evolution/steps/step12.keyed-list';
import keyedListSource from '../evolution/steps/step12.keyed-list.tsx?highlight';
import { Board as LiveBoard } from '../evolution/steps/step13.five-hundred';
import fiveHundredSource from '../evolution/steps/step13.five-hundred.tsx?highlight';
import { ReelyLinks as JsxLinks } from '../evolution/steps/step2.jsx';
import jsxSource from '../evolution/steps/step2.jsx.tsx?highlight';
import { ReelyLinks as ComponentLinks } from '../evolution/steps/step3.components';
import componentsSource from '../evolution/steps/step3.components.tsx?highlight';
import { Tickets as DerivedTickets } from '../evolution/steps/step8.derived';
import derivedSource from '../evolution/steps/step8.derived.ts?highlight';
import { Tickets as GetterTickets } from '../evolution/steps/step9.getter';
import getterSource from '../evolution/steps/step9.getter.ts?highlight';
import { DeliveryCost } from './demos/advanced/delivery.cost';
import deliveryCostSource from './demos/advanced/delivery.cost.tsx?highlight';
import { DeliveryTracker } from './demos/delivery.tracker';
import deliveryTrackerSource from './demos/delivery.tracker.tsx?highlight';
import { ExchangeRate } from './demos/exchange.rate';
import exchangeRateSource from './demos/exchange.rate.tsx?highlight';
import { LikeButton } from './demos/like.button';
import likeButtonSource from './demos/like.button.tsx?highlight';
import { ShopAddress } from './demos/shop.routes';
import shopRoutesSource from './demos/shop.routes.tsx?highlight';
import { StopwatchSlot } from './demos/stopwatch';
import stopwatchSource from './demos/stopwatch.tsx?highlight';
import { TicketOrder } from './demos/testing/ticket.total';
import ticketTotalSource from './demos/testing/ticket.total.tsx?highlight';
import { TodoApp } from './demos/todo/todo.app';
import todoAppSource from './demos/todo/todo.app.tsx?highlight';

import type { SourceLines } from '../../highlight/source.types';

/** The groups of the docs rail, in the order the library is layered; their names are in `docs.text`. */
export const docGroups = ['start', 'markup', 'reactivity', 'structure', 'deeper', 'measure'] as const;

export type DocGroup = (typeof docGroups)[number];

/** The docs pages, each answering one question; their words are in `docs.text`. */
export type DocSlug =
  | 'getting-started'
  | 'first-app'
  | 'elements'
  | 'components'
  | 'signals'
  | 'bindings'
  | 'batch'
  | 'lists'
  | 'conditions'
  | 'async'
  | 'lifecycle'
  | 'routing'
  | 'advanced'
  | 'testing'
  | 'performance';

/** One docs page: one question, its answer running with DOM writes counted, then the details. */
export interface DocTopic {
  slug: DocSlug;
  group: DocGroup;
  Demo: () => Node;
  /** The module's file, as the source caption names it. */
  file: string;
  /** The module that renders the demo, highlighted at build time. */
  source: SourceLines;
}

export const docTopics: readonly DocTopic[] = [
  { slug: 'getting-started', group: 'start', Demo: LikeButton, file: 'like.button.tsx', source: likeButtonSource },
  { slug: 'first-app', group: 'start', Demo: TodoApp, file: 'todo.app.tsx', source: todoAppSource },
  { slug: 'elements', group: 'markup', Demo: JsxLinks, file: 'step2.jsx.tsx', source: jsxSource },
  { slug: 'components', group: 'markup', Demo: ComponentLinks, file: 'step3.components.tsx', source: componentsSource },
  { slug: 'signals', group: 'reactivity', Demo: DerivedTickets, file: 'step8.derived.ts', source: derivedSource },
  { slug: 'bindings', group: 'reactivity', Demo: GetterTickets, file: 'step9.getter.ts', source: getterSource },
  { slug: 'batch', group: 'reactivity', Demo: BatchTickets, file: 'step11.batch.ts', source: batchSource },
  { slug: 'lists', group: 'structure', Demo: KeyedBoard, file: 'step12.keyed-list.tsx', source: keyedListSource },
  {
    slug: 'conditions',
    group: 'structure',
    Demo: DeliveryTracker,
    file: 'delivery.tracker.tsx',
    source: deliveryTrackerSource,
  },
  { slug: 'async', group: 'structure', Demo: ExchangeRate, file: 'exchange.rate.tsx', source: exchangeRateSource },
  { slug: 'lifecycle', group: 'structure', Demo: StopwatchSlot, file: 'stopwatch.tsx', source: stopwatchSource },
  { slug: 'routing', group: 'structure', Demo: ShopAddress, file: 'shop.routes.tsx', source: shopRoutesSource },
  { slug: 'advanced', group: 'deeper', Demo: DeliveryCost, file: 'delivery.cost.tsx', source: deliveryCostSource },
  { slug: 'testing', group: 'deeper', Demo: TicketOrder, file: 'ticket.total.tsx', source: ticketTotalSource },
  {
    slug: 'performance',
    group: 'measure',
    Demo: LiveBoard,
    file: 'step13.five-hundred.tsx',
    source: fiveHundredSource,
  },
];
