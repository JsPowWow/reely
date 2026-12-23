import { describe, expect, it } from 'vitest';

import { previousTag, releaseNotes } from './release-notes.mjs';

const repo = 'https://github.com/JsPowWow/reely';
const commit = (subject, sha = 'a1b2c3d4e5f6') => ({ sha, subject });

describe('releaseNotes', () => {
  it('groups conventional commits by what a consumer cares about, linking each commit', () => {
    const notes = releaseNotes(
      [
        commit('fix(dommy): keep focus in shadow roots', '1111111aaaa'),
        commit('feat(dommy): add `on:exact-name` handlers', '2222222bbbb'),
        commit('perf(dommy): allocate less in `For`', '3333333cccc'),
        commit('docs(dommy): shorten the README', '4444444dddd'),
      ],
      repo
    );
    expect(notes).toBe(
      [
        '### Features',
        '',
        `- add \`on:exact-name\` handlers ([2222222](${repo}/commit/2222222bbbb))`,
        '',
        '### Fixes',
        '',
        `- keep focus in shadow roots ([1111111](${repo}/commit/1111111aaaa))`,
        '',
        '### Performance',
        '',
        `- allocate less in \`For\` ([3333333](${repo}/commit/3333333cccc))`,
        '',
        '### Documentation',
        '',
        `- shorten the README ([4444444](${repo}/commit/4444444dddd))`,
        '',
      ].join('\n')
    );
  });

  it('puts breaking changes first, whatever their type', () => {
    const notes = releaseNotes([commit('feat(router): add `href`'), commit('fix(router)!: drop `go`')], repo);
    expect(notes.indexOf('### Breaking changes')).toBe(0);
    expect(notes).toContain('- drop `go` (');
  });

  it('leaves out release commits, chores and other housekeeping', () => {
    const notes = releaseNotes(
      [
        commit('chore(source): release versions'),
        commit('chore(dommy): bump vitest'),
        commit('test(dommy): cover `For`'),
        commit('a subject that is not conventional'),
      ],
      repo
    );
    expect(notes).toBe('Maintenance only: no change a consumer of this package would notice.\n');
  });
});

describe('previousTag', () => {
  const tags = ['release/@reely/dommy/0.6.5', 'release/@reely/dommy/0.7.0', 'release/@reely/dommy/0.10.0'];

  it('is the highest version of the same package below the given one', () => {
    expect(previousTag('release/@reely/dommy/0.10.0', tags)).toBe('release/@reely/dommy/0.7.0');
    expect(previousTag('release/@reely/dommy/0.7.0', tags)).toBe('release/@reely/dommy/0.6.5');
  });

  it('is undefined for the first release', () => {
    expect(previousTag('release/@reely/dommy/0.6.5', tags)).toBeUndefined();
  });
});
