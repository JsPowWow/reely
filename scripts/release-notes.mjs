// The notes of a GitHub release for the tag `release/<name>/<version>`: the package's conventional
// commits since its previous release, grouped by what a consumer cares about.
// `node scripts/release-notes.mjs <tag>` prints them, for `gh release create --notes-file -`.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { argv } from 'node:process';
import { pathToFileURL } from 'node:url';

const groups = [
  ['breaking', 'Breaking changes'],
  ['feat', 'Features'],
  ['fix', 'Fixes'],
  ['perf', 'Performance'],
  ['docs', 'Documentation'],
];

const conventional = /^(\w+)(?:\([^)]*\))?(!)?: (.+)$/;

/** Markdown notes from `{ sha, subject }` commits, newest first; `repo` is the GitHub URL. */
export const releaseNotes = (commits, repo) => {
  const byGroup = new Map();
  for (const { sha, subject } of commits) {
    const [, type, bang, description] = subject.match(conventional) ?? [];
    const group = bang ? 'breaking' : type;
    if (groups.some(([key]) => key === group)) {
      const line = `- ${description} ([${sha.slice(0, 7)}](${repo}/commit/${sha}))`;
      byGroup.set(group, [...(byGroup.get(group) ?? []), line]);
    }
  }
  const sections = groups
    .filter(([key]) => byGroup.has(key))
    .map(([key, title]) => [`### ${title}`, '', ...byGroup.get(key), ''].join('\n'));
  return sections.length > 0
    ? sections.join('\n')
    : 'Maintenance only: no change a consumer of this package would notice.\n';
};

const versionOf = (tag) =>
  tag
    .slice(tag.lastIndexOf('/') + 1)
    .split('.')
    .map(Number);
const below = (a, b) => {
  const i = a.findIndex((part, at) => part !== b[at]);
  return i !== -1 && a[i] < b[i];
};

/** The release tag of the same package just below `tag` among `tags`, if any. */
export const previousTag = (tag, tags) => {
  const prefix = tag.slice(0, tag.lastIndexOf('/') + 1);
  const version = versionOf(tag);
  return tags
    .filter((other) => other.startsWith(prefix) && below(versionOf(other), version))
    .reduce(
      (best, other) => (best === undefined || below(versionOf(best), versionOf(other)) ? other : best),
      undefined
    );
};

const git = (...args) =>
  // eslint-disable-next-line sonarjs/no-os-command-from-path -- the runner's git, as every other workflow step uses
  execFileSync('git', args, { encoding: 'utf8' }).trim();

const packageDir = (name) =>
  git('ls-files', 'packages/*/package.json')
    .split('\n')
    .find((manifest) => JSON.parse(readFileSync(manifest, 'utf8')).name === name)
    ?.replace(/\/package\.json$/, '');

if (import.meta.url === pathToFileURL(argv[1] ?? '').href) {
  const tag = argv[2];
  const name = tag?.match(/^release\/(.+)\/[^/]+$/)?.[1];
  const dir = name && packageDir(name);
  if (!dir) {
    throw new Error(`usage: release-notes.mjs release/<package name>/<version>, not "${tag}"`);
  }
  const from = previousTag(tag, git('tag', '--list', `release/${name}/*`).split('\n'));
  const range = from ? `${from}..${tag}` : tag;
  const log = git('log', '--format=%H %s', range, '--', dir);
  const commits = log ? log.split('\n').map((line) => ({ sha: line.slice(0, 40), subject: line.slice(41) })) : [];
  process.stdout.write(releaseNotes(commits, 'https://github.com/JsPowWow/reely'));
}
