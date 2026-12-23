import { siteText } from '../site/site.text';
import { references } from './references';

import exampleCss from '../site/example.module.css';
import css from './reference.module.css';

import type { SitePackage } from '../site/site.packages';
import type { ReferenceEntry } from './reference.generator';

const familyId = (family: string): string => `each-${family}`;

/** A summary as the source wrote it, with what it puts in backticks set as code. */
const prose = (summary: string): (string | Node)[] =>
  summary.split('`').map((part, index) => (index % 2 === 0 ? part : <code>{part}</code>));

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

const Summary = ({ text }: { text: string }): Node | null =>
  text === '' ? null : (
    <p className={css.summary} lang='en'>
      {prose(text)}
    </p>
  );

const Entry = ({ entry, name }: { entry: ReferenceEntry; name: SitePackage }): Node => (
  <article id={entry.name} className={css.entry}>
    <header className={css.entryHeading}>
      <h4 className={css.name} lang='en'>
        {entry.name}
      </h4>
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

/** The constants one type describes, such as a factory per tag: said once, then named. */
const Family = ({ family, members }: { family: string; members: readonly ReferenceEntry[] }): Node => (
  <article id={familyId(family)} className={css.entry}>
    <header className={css.entryHeading}>
      <h4 className={css.name}>{() => siteText().reference.family(family)}</h4>
    </header>
    <pre className={css.signature} lang='en'>
      <code>{members[0]?.signatures.join('\n')}</code>
    </pre>
    <Summary text={members[0]?.summary ?? ''} />
    <ul className={css.members} lang='en'>
      {members.map((member) => (
        <li>
          <a id={member.name} href={member.source}>
            <code>{member.name}</code>
          </a>
        </li>
      ))}
    </ul>
  </article>
);

/** A package's API reference: everything its entries export, read from the types it publishes. */
export const ApiReference = ({ name }: { name: SitePackage }): Node => {
  const entries = references[name];
  const single = entries.filter((entry) => entry.family === '');
  const families = [...new Set(entries.map((entry) => entry.family).filter((family) => family !== ''))];
  const values = single.filter((entry) => entry.kind === 'value');
  const types = single.filter((entry) => entry.kind === 'type');
  const groups = [
    {
      id: 'values',
      entries: values,
      families,
    },
    { id: 'types', entries: types, families: [] },
  ] as const;
  const shown = groups.filter((group) => group.entries.length > 0 || group.families.length > 0);

  return (
    <section id='api' className={exampleCss.example} aria={{ ariaLabelledby: 'exports-title' }}>
      <header className={exampleCss.exampleHeading}>
        <h2 id='exports-title' className={exampleCss.exampleTitle}>
          {() => siteText().reference.title}
        </h2>
        <p className={exampleCss.claim}>{() => siteText().reference.note}</p>
      </header>
      <nav className={css.index} aria={{ ariaLabel: () => siteText().reference.index }}>
        {shown.map((group) => (
          <ul>
            {group.entries.map((entry) => (
              <li>
                <a href={`#${entry.name}`}>{entry.name}</a>
              </li>
            ))}
            {group.families.map((family) => (
              <li>
                <a href={`#${familyId(family)}`}>{() => siteText().reference.family(family)}</a>
              </li>
            ))}
          </ul>
        ))}
      </nav>
      {shown.map((group) => (
        <div className={css.group}>
          <h3 className={css.groupName}>{() => siteText().reference[group.id]}</h3>
          {group.entries.map((entry) => (
            <Entry entry={entry} name={name} />
          ))}
          {group.families.map((family) => (
            <Family family={family} members={entries.filter((entry) => entry.family === family)} />
          ))}
        </div>
      ))}
    </section>
  );
};
