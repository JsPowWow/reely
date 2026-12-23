import { at, hasOrigin, originOf } from './element.origins';

import type { SourceLines } from './source.types';

describe('element origins', () => {
  const source: SourceLines = [[{ content: '<p>' }]];

  it('returns what it was given, and records nothing but elements', () => {
    const text = document.createTextNode('a');

    expect(at(text, source, 1, 1)).toBe(text);
    expect(at('a', source, 1, 1)).toBe('a');
    expect(originOf(text)).toBeNull();
  });

  it('keeps the first, innermost record of an element', () => {
    const element = document.createElement('p');

    at(at(element, source, 1, 2), source, 3, 4);

    expect(originOf(element)).toEqual({ source, from: 1, to: 2 });
  });

  it('walks up from a text node to the nearest recorded element', () => {
    const paragraph = at(document.createElement('p'), source, 5, 5);
    const bold = document.createElement('b');
    bold.append('word');
    paragraph.append(bold);

    expect(originOf(bold.firstChild ?? paragraph)).toEqual({ source, from: 5, to: 5 });
  });

  it('tells an element with a record of its own from one inside such an element', () => {
    const paragraph = at(document.createElement('p'), source, 5, 5);
    const bold = paragraph.appendChild(document.createElement('b'));

    expect([hasOrigin(paragraph), hasOrigin(bold)]).toEqual([true, false]);
  });

  it('knows nothing of an element no demo made', () => {
    expect(originOf(document.createElement('p'))).toBeNull();
  });
});
