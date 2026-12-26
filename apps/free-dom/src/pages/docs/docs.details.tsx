import { Localized } from '../../i18n/localized.view';
import { advancedExamples } from './advanced.examples';
import { docsText } from './docs.text';
import { firstAppExamples } from './first.app.examples';
import { listsExamples } from './lists.examples';
import { routingExamples } from './routing.examples';

import type { DocSlug } from './docs.topics';

// Topics with live demos among their paragraphs build them once, so a language change keeps their state.
export const TopicDetails = ({ slug }: { slug: DocSlug }): Node => {
  switch (slug) {
    case 'advanced':
      return <Localized view={() => docsText().topics.advanced.Details} props={advancedExamples()} />;
    case 'first-app':
      return <Localized view={() => docsText().topics['first-app'].Details} props={firstAppExamples()} />;
    case 'lists':
      return <Localized view={() => docsText().topics.lists.Details} props={listsExamples()} />;
    case 'routing':
      return <Localized view={() => docsText().topics.routing.Details} props={routingExamples()} />;
    default:
      return <Localized view={() => docsText().topics[slug].Details} />;
  }
};
