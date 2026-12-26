import { computed, signal } from '@reely/dommy';

import { Prose } from '../site/prose';
import { siteText } from '../site/site.text';
import { absentIdeaOf } from './reference.absent';
import { valueGroups } from './reference.groups';
import { referenceText } from './reference.text';
import { references } from './references';

import exampleCss from '../site/example.module.css';
import css from './reference.module.css';

import type { SitePackage } from '../site/site.packages';
import type { ReferenceEntry } from './reference.generator';

/** A package with fewer names than this is read at a glance, so it gets no filter. */
const filterFrom = 12;

const factoriesId = 'tag-factories';

const filterId = 'reference-filter';

/** The anchor of an export: its name alone may be an id the page has, as the `main` tag factory's is. */
const entryId = (name: string): string => `api-${name}`;

type Matches = (name: string) => boolean;

const Notes = ({ entry, name }: { entry: ReferenceEntry; name: SitePackage }): Node => (
  <>
    {entry.deprecated && <span className={css.deprecated}>{() => siteText().reference.deprecated}</span>}
    {entry.entry !== '' && (
      <span className={css.from}>
        {() => siteText().reference.from} <code>{`@reely/${name}${entry.entry}`}</code>
      </span>
    )}
  </>
);

const Summary = ({ text }: { text: string }): Node | null => {
  if (text === '') {
    return null;
  }
  const said = (): string | undefined => referenceText()[text];
  return (
    <p className={css.summary} lang={() => (said() === undefined ? 'en' : 'ru')}>
      <Prose text={() => said() ?? text} />
    </p>
  );
};

interface EntryProps {
  entry: ReferenceEntry;
  name: SitePackage;
  matches: Matches;
  Heading: 'h3' | 'h4';
}

const Entry = ({ entry, name, matches, Heading }: EntryProps): Node => (
  <article id={entryId(entry.name)} className={css.entry} hidden={() => !matches(entry.name)}>
    <header className={css.entryHeading}>
      <Heading className={css.name} lang='en'>
        {entry.name}
      </Heading>
      <Notes entry={entry} name={name} />
      <a
        className={css.source}
        href={entry.source}
        aria={{ ariaLabel: () => siteText().reference.sourceOf(entry.name) }}
      >
        {() => siteText().reference.source}
      </a>
    </header>
    <pre className={css.signature} lang='en'>
      <code>{entry.signatures.join('\n')}</code>
    </pre>
    <Summary text={entry.summary} />
  </article>
);

/** The factories per tag, in one entry: what each kind of them does, said once, then their names. */
const TagFactories = ({
  members,
  matches,
  Heading,
}: {
  members: readonly ReferenceEntry[];
  matches: Matches;
  Heading: 'h3' | 'h4';
}): Node => (
  <article id={factoriesId} className={css.entry} hidden={() => !members.some((member) => matches(member.name))}>
    <header className={css.entryHeading}>
      <Heading className={css.name}>{() => siteText().reference.tagFactories}</Heading>
    </header>
    {[...new Set(members.map((member) => member.family))].map((family) => {
      const tags = members.filter((member) => member.family === family);
      return (
        <div className={css.family} hidden={() => !tags.some((tag) => matches(tag.name))}>
          <Summary text={tags[0]?.summary ?? ''} />
          <ul className={css.members} lang='en'>
            {tags.map((tag) => (
              <li hidden={() => !matches(tag.name)}>
                <a id={entryId(tag.name)} href={tag.source}>
                  <code>{tag.name}</code>
                </a>
              </li>
            ))}
          </ul>
        </div>
      );
    })}
  </article>
);

interface FilterProps {
  query: { value: string };
  shown: () => number;
  total: number;
  /** Answers a query for what dommy names otherwise or leaves out, when nothing matches. */
  answersAbsent: boolean;
}

const Filter = ({ query, shown, total, answersAbsent }: FilterProps): Node => (
  <div className={css.filter}>
    <label htmlFor={filterId}>{() => siteText().reference.filter}</label>
    <input
      id={filterId}
      type='search'
      autocomplete='off'
      spellcheck={false}
      value={() => query.value}
      onInput={(event) => (query.value = event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          query.value = '';
        }
      }}
    />
    <p role='status' className={css.count}>
      {() =>
        shown() === 0 ? siteText().reference.nothing(query.value.trim()) : siteText().reference.shown(shown(), total)
      }
    </p>
    {answersAbsent && (
      <p role='status' className={css.absent} data-absent=''>
        {() => {
          const idea = shown() === 0 ? absentIdeaOf(query.value) : undefined;
          return idea === undefined ? '' : siteText().reference.absent[idea];
        }}
      </p>
    )}
  </div>
);

/**
 * A package's API reference: everything its entries export, read from the types it publishes. Values
 * come first, by what they are for, then the types, folded away. On a `page` of its own the title is
 * its heading.
 */
export const ApiReference = ({ name, page = false }: { name: SitePackage; page?: boolean }): Node => {
  const entries = references[name];
  const values = entries.filter((entry) => entry.kind === 'value');
  const types = entries.filter((entry) => entry.kind === 'type');
  const groups = valueGroups(name, values);
  const [Title, Group, Heading] = page ? (['h1', 'h2', 'h3'] as const) : (['h2', 'h3', 'h4'] as const);

  const query = signal('');
  const needle = computed(() => query.value.trim().toLowerCase());
  const matches: Matches = (entryName) => entryName.toLowerCase().includes(needle.value);
  const countOf = (list: readonly ReferenceEntry[]): number => list.filter((entry) => matches(entry.name)).length;

  // an address that names a type opens them, so the router finds its entry on screen
  const targeted = types.some((entry) => `#${entryId(entry.name)}` === location.hash);
  const typesOpen = computed(() => (needle.value === '' ? targeted : countOf(types) > 0));

  return (
    <section id='api' className={`${exampleCss.example} ${css.reference}`} aria={{ ariaLabelledby: 'exports-title' }}>
      <header className={exampleCss.exampleHeading}>
        <Title id='exports-title' className={exampleCss.exampleTitle}>
          {() => (page ? siteText().reference.pageTitle(name) : siteText().reference.title)}
        </Title>
        <p className={exampleCss.claim}>{() => siteText().reference.note}</p>
      </header>
      {entries.length >= filterFrom && (
        <Filter query={query} shown={() => countOf(entries)} total={entries.length} answersAbsent={name === 'dommy'} />
      )}
      <nav
        className={css.index}
        aria={{ ariaLabel: () => siteText().reference.index }}
        hidden={() => needle.value !== ''}
      >
        {groups.map(({ group, members }) => (
          <div>
            <span className={css.indexGroup}>{() => siteText().reference.groups[group]}</span>
            <ul>
              {members
                .filter((entry) => entry.family === '')
                .map((entry) => (
                  <li>
                    <a href={`#${entryId(entry.name)}`} lang='en'>
                      {entry.name}
                    </a>
                  </li>
                ))}
              {members.some((entry) => entry.family !== '') && (
                <li>
                  <a href={`#${factoriesId}`}>{() => siteText().reference.tagFactories}</a>
                </li>
              )}
            </ul>
          </div>
        ))}
      </nav>
      {groups.map(({ group, members }) => {
        const families = members.filter((entry) => entry.family !== '');
        return (
          <div className={css.group} hidden={() => countOf(members) === 0}>
            <Group className={css.groupName}>{() => siteText().reference.groups[group]}</Group>
            {families.length > 0 && <TagFactories members={families} matches={matches} Heading={Heading} />}
            {members
              .filter((entry) => entry.family === '')
              .map((entry) => (
                <Entry entry={entry} name={name} matches={matches} Heading={Heading} />
              ))}
          </div>
        );
      })}
      {types.length > 0 && (
        <details className={css.types} open={() => typesOpen.value} hidden={() => countOf(types) === 0}>
          <summary>
            <Group className={css.groupName}>
              {() => siteText().reference.types} <span className={css.typesCount}>{() => countOf(types)}</span>
            </Group>
          </summary>
          <div className={css.group}>
            {types.map((entry) => (
              <Entry entry={entry} name={name} matches={matches} Heading={Heading} />
            ))}
          </div>
        </details>
      )}
    </section>
  );
};
