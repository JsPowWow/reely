import { unflashed } from '../../demo/mutation.meter';
import { ConsoleEcho } from './console.echo';
import { AnalyticsTrackers } from './demos/analytics.trackers';
import analyticsTrackersSource from './demos/analytics.trackers.tsx?highlight';
import { AppNotices } from './demos/app.notices';
import appNoticesSource from './demos/app.notices.tsx?highlight';
import { BrandButton } from './demos/brand.button';
import brandButtonSource from './demos/brand.button.tsx?highlight';
import { CartStore } from './demos/cart.store';
import cartStoreSource from './demos/cart.store.tsx?highlight';
import { CheckoutLog } from './demos/checkout.log';
import checkoutLogSource from './demos/checkout.log.tsx?highlight';
import { LiveStandings } from './demos/live.standings';
import liveStandingsSource from './demos/live.standings.tsx?highlight';
import { OrderTotal } from './demos/order.total';
import orderTotalSource from './demos/order.total.tsx?highlight';
import { PitCrews } from './demos/pit.crews';
import pitCrewsSource from './demos/pit.crews.tsx?highlight';
import { PostSlugs } from './demos/post.slugs';
import postSlugsSource from './demos/post.slugs.tsx?highlight';
import { RatesRetry } from './demos/rates.retry';
import ratesRetrySource from './demos/rates.retry.tsx?highlight';
import { ReaderSettings } from './demos/reader.settings';
import readerSettingsSource from './demos/reader.settings.tsx?highlight';
import { StartLights } from './demos/start.lights';
import startLightsSource from './demos/start.lights.tsx?highlight';

import type { SourceLines } from '../../highlight/source.types';
import type { PagedPackage } from '../../site/site.packages';
import type { PackageText } from './package.text';

/** A live example on a package's page: what it says, the module that renders it, and its source. */
export interface PackageExample {
  id: keyof PackageText['examples'];
  /** The module's file, as the source caption names it. */
  file: string;
  Demo: () => Node;
  source: SourceLines;
}

/** The examples of every package but the router, whose demos are a chunk of their own (`router.examples`). */
export const packageExamples: Readonly<Record<Exclude<PagedPackage, 'router'>, readonly PackageExample[]>> = {
  basics: [{ id: 'basics', file: 'analytics.trackers.tsx', Demo: AnalyticsTrackers, source: analyticsTrackersSource }],
  signals: [{ id: 'signals', file: 'order.total.tsx', Demo: OrderTotal, source: orderTotalSource }],
  'dommy-kit': [
    { id: 'dommy-kit', file: 'reader.settings.tsx', Demo: ReaderSettings, source: readerSettingsSource },
    {
      id: 'kitLive',
      file: 'live.standings.tsx',
      // its own slides and flash show the changes; the meter only counts them
      Demo: () => (
        <div {...unflashed}>
          <LiveStandings />
        </div>
      ),
      source: liveStandingsSource,
    },
  ],
  emitter: [{ id: 'emitter', file: 'app.notices.tsx', Demo: AppNotices, source: appNoticesSource }],
  queue: [{ id: 'queue', file: 'pit.crews.tsx', Demo: PitCrews, source: pitCrewsSource }],
  'state-machine': [{ id: 'state-machine', file: 'start.lights.tsx', Demo: StartLights, source: startLightsSource }],
  'simple-store': [{ id: 'simple-store', file: 'cart.store.tsx', Demo: CartStore, source: cartStoreSource }],
  logger: [
    {
      id: 'logger',
      file: 'checkout.log.tsx',
      Demo: () => (
        <ConsoleEcho>
          <CheckoutLog />
        </ConsoleEcho>
      ),
      source: checkoutLogSource,
    },
  ],
  async: [{ id: 'async', file: 'rates.retry.tsx', Demo: RatesRetry, source: ratesRetrySource }],
  colors: [{ id: 'colors', file: 'brand.button.tsx', Demo: BrandButton, source: brandButtonSource }],
  strings: [{ id: 'strings', file: 'post.slugs.tsx', Demo: PostSlugs, source: postSlugsSource }],
};
