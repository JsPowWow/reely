import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { topicHead } from '../pages/docs/docs.page';
import { docTopics } from '../pages/docs/docs.topics';
import { apiHead } from '../pages/dommy/dommy.api.page';
import { dommyHead } from '../pages/dommy/dommy.page';
import { stepHead } from '../pages/evolution/evolution.page';
import { evolutionSteps } from '../pages/evolution/evolution.steps';
import { memoryHead } from '../pages/games/memory.page';
import { homeHead } from '../pages/home/home.page';
import { labsHead } from '../pages/labs/labs.page';
import { packageHead } from '../pages/package/package.page';
import { notFoundHead } from './not-found.page';
import { pagedPackages } from './site.packages';
import { docHref, packageHref, sitePaths, stepHref } from './site.paths';

import type { Locale } from '../i18n/locale';
import type { PageHead, SiteHeads } from './head.html';

/** A page of the site: its path, and the head it shows in the language of the moment. */
export interface SitePage {
  readonly path: string;
  readonly head: () => PageHead;
}

const page = (path: string, head: () => PageHead): SitePage => ({ path, head });

// every route of the site has its pages here: a new one does not compile until it says which
const pagesOf: Record<keyof typeof sitePaths, readonly SitePage[]> = {
  home: [page(sitePaths.home, homeHead)],
  // a section of the home page
  packages: [],
  dommy: [page(sitePaths.dommy, dommyHead)],
  dommyApi: [page(sitePaths.dommyApi, apiHead)],
  docs: [page(sitePaths.docs, () => topicHead(docTopics[0]))],
  docsTopic: docTopics.map((topic) => page(docHref(topic.slug), () => topicHead(topic))),
  evolution: [page(sitePaths.evolution, () => stepHead(0))],
  evolutionStep: evolutionSteps.map(({ slug }, index) => page(stepHref(slug), () => stepHead(index))),
  labs: [page(sitePaths.labs, labsHead)],
  memory: [page(sitePaths.memory, memoryHead)],
  package: pagedPackages.map((name) => page(packageHref(name), () => packageHead(name))),
  unknown: [],
};

export const sitePages: readonly SitePage[] = Object.values(pagesOf).flat();

/** The heads of every page and of the not-found page, in `language`, once its texts are in. */
export const headsIn = async (language: Locale): Promise<SiteHeads> => {
  chooseLocale(language);
  await textsLoaded();
  return { pages: sitePages.map(({ path, head }) => ({ path, ...head() })), notFound: notFoundHead() };
};
