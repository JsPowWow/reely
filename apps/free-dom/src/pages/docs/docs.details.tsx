import { Localized } from '../../i18n/localized.view';
import { advancedExamples } from './advanced.examples';
import { docsText } from './docs.text';
import { listsExamples } from './lists.examples';

import type { DocSlug } from './docs.topics';

// Topics with live demos among their paragraphs build them once, so a language change keeps their state.
export const TopicDetails = ({ slug }: { slug: DocSlug }): Node => {
  switch (slug) {
    case 'advanced':
      return <Localized view={() => docsText().topics.advanced.Details} props={advancedExamples()} />;
    case 'lists':
      return <Localized view={() => docsText().topics.lists.Details} props={listsExamples()} />;
    default:
      return <Localized view={() => docsText().topics[slug].Details} />;
  }
};
