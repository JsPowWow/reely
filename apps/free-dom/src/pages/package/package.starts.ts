import asyncSource from './starts/async.start.ts?highlight';
import basicsSource from './starts/basics.start.ts?highlight';
import colorsSource from './starts/colors.start.ts?highlight';
import dommyKitSource from './starts/dommy-kit.start.ts?highlight';
import dommySource from './starts/dommy.start.ts?highlight';
import emitterSource from './starts/emitter.start.ts?highlight';
import loggerSource from './starts/logger.start.ts?highlight';
import queueSource from './starts/queue.start.ts?highlight';
import routerSource from './starts/router.start.ts?highlight';
import signalsSource from './starts/signals.start.ts?highlight';
import simpleStoreSource from './starts/simple-store.start.ts?highlight';
import stateMachineSource from './starts/state-machine.start.ts?highlight';
import stringsSource from './starts/strings.start.ts?highlight';

import type { SourceLines } from '../../highlight/source.types';
import type { SitePackage } from '../../site/site.packages';

/** Each package's whole first program, as a reader pastes it: it imports that package alone. */
export const startSources: Readonly<Record<SitePackage, SourceLines>> = {
  async: asyncSource,
  basics: basicsSource,
  colors: colorsSource,
  dommy: dommySource,
  'dommy-kit': dommyKitSource,
  emitter: emitterSource,
  logger: loggerSource,
  queue: queueSource,
  router: routerSource,
  signals: signalsSource,
  'simple-store': simpleStoreSource,
  'state-machine': stateMachineSource,
  strings: stringsSource,
};
