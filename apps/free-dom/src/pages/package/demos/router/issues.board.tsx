import { computed, For, signal } from '@reely/dommy';
import {
  defineRoutes,
  followLinks,
  href,
  memoryHistory,
  Router,
} from '@reely/dommy/router';

import { say, t, type DemoWord } from '../../../../demo/demo.words';

import css from './router.module.css';

interface Issue {
  id: string;
  title: DemoWord;
  label: 'bug' | 'feature' | 'docs';
  open: boolean;
}

const paths = { issues: '/issues', issue: '/issues/:id' } as const;

const states = ['open', 'closed'] as const;
const labels = ['all', 'bug', 'feature', 'docs'] as const;
type State = (typeof states)[number];
type Label = (typeof labels)[number];

// the address is the reader's to edit: anything else reads as the first
const oneOf = <T extends string>(
  all: readonly [T, ...T[]],
  value: string | null
): T => all.find((each) => each === value) ?? all[0];

// the filters live in the address, so each one is a plain link
const issuesHref = (state: string, label: string): string =>
  `${href(paths.issues)}?${new URLSearchParams({ state, label })}`;

// "2 open bug issues", "1 closed issue"
const countOf = (count: number, state: State, label: Label): string =>
  say(
    count === 1
      ? '{count} {state} {label} issue'
      : '{count} {state} {label} issues',
    { count, state: say(state), label: label === 'all' ? '' : ` ${say(label)}` }
  ).replace('  ', ' ');

export const IssuesBoard = (): Node => {
  const issues = signal<Issue[]>([
    {
      id: '12',
      title: 'Checkout button hides behind the keyboard',
      label: 'bug',
      open: true,
    },
    {
      id: '15',
      title: 'Dark mode for the invoices',
      label: 'feature',
      open: true,
    },
    {
      id: '17',
      title: 'Explain refunds in the FAQ',
      label: 'docs',
      open: true,
    },
    { id: '19', title: 'Totals round the wrong way', label: 'bug', open: true },
    { id: '8', title: 'Search ignores accents', label: 'bug', open: false },
  ]);
  const close = (id: string): void => {
    issues.value = issues.value.map((issue) =>
      issue.id === id ? { ...issue, open: false } : issue
    );
  };

  // the list follows the issues: closing one takes it off an open list while the page is shown
  const IssueList = ({
    state,
    label,
  }: {
    state: State;
    label: Label;
  }): Node => {
    const shown = computed(() =>
      issues.value.filter(
        (issue) =>
          issue.open === (state === 'open') &&
          (label === 'all' || issue.label === label)
      )
    );
    return (
      <div>
        <h2>{() => countOf(shown.value.length, state, label)}</h2>
        <p className={`${css.sorts} ${css.filters}`}>
          {states.map((each) => (
            <a
              href={issuesHref(each, label)}
              aria={{ ariaCurrent: each === state ? 'page' : undefined }}
            >
              {t(each)}
            </a>
          ))}
        </p>
        <p className={`${css.sorts} ${css.filters}`}>
          {labels.map((each) => (
            <a
              href={issuesHref(state, each)}
              aria={{ ariaCurrent: each === label ? 'page' : undefined }}
            >
              {t(each)}
            </a>
          ))}
        </p>
        <ul className={css.rows}>
          <For each={shown} by={(issue) => issue.id}>
            {(issue) => (
              <li>
                <a href={href(paths.issue, { id: issue().id })}>
                  {() => say(issue().title)}
                  <small>{() => `#${issue().id} ${say(issue().label)}`}</small>
                </a>
              </li>
            )}
          </For>
        </ul>
      </div>
    );
  };

  const IssueView = ({ id }: { id: string }): Node => {
    const issue = computed(() => issues.value.find((each) => each.id === id));
    return (
      <div>
        <h2>{() => `#${id} ${issue.value ? say(issue.value.title) : ''}`}</h2>
        <p>{() => say(issue.value?.open ? 'Open' : 'Closed')}</p>
        <p className={css.sorts}>
          <button
            type='button'
            disabled={() => !issue.value?.open}
            onClick={() => close(id)}
          >
            {t('Close the issue')}
          </button>
          <a href={issuesHref('open', issue.value?.label ?? 'all')}>
            {t('Back to the open ones')}
          </a>
        </p>
      </div>
    );
  };

  // #region focus
  const board = memoryHistory(issuesHref('open', 'all'));
  const routes = defineRoutes({
    [paths.issues]: (_params, query) => (): Node =>
      (
        <IssueList
          state={oneOf(states, query.get('state'))}
          label={oneOf(labels, query.get('label'))}
        />
      ),
    // an id no issue has passes on, and the router's catch says so
    [paths.issue]: ({ id }) =>
      issues.value.some((each) => each.id === id)
        ? (): Node => <IssueView id={id} />
        : undefined,
  });
  // #endregion

  const app = (
    <div className={css.app}>
      <section className={css.page}>
        <Router
          routes={routes}
          history={board}
          catch={(error) => <p className={css.failed}>{error.message}</p>}
        />
      </section>
    </div>
  );
  followLinks(app, board.navigate);
  return app;
};
