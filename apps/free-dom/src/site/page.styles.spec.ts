import { stylesOf } from './page.styles';

const sheet = (source: string): { type: 'asset'; source: string } => ({ type: 'asset', source });
const bundle = {
  'assets/index-a.css': sheet('._header_1abcd_3{color:red}'),
  'assets/docs-b.css': sheet('.x ._rail_2abcd_9:hover{color:red}'),
  'assets/labs-c.css': sheet('._lab_3abcd_1{color:red}'),
  'assets/index-d.js': { type: 'chunk' },
};
const template = '<link rel="stylesheet" crossorigin href="/assets/index-a.css">';

describe('the style sheets a prerendered page wears', () => {
  it('names those that style its classes, past what the page links already', () => {
    expect(stylesOf('<header class="_header_1abcd_3 _rail_2abcd_9 plain">', bundle, template)).toEqual([
      '/assets/docs-b.css',
    ]);
  });

  it('lets through a class that only composes another: it has no rule of its own', () => {
    expect(stylesOf('<a class="_way_2abcd_20 _header_1abcd_3">', bundle, template)).toEqual([]);
  });

  it('fails the build for a class of a module the built styles do not have', () => {
    expect(() => stylesOf('<p class="_gone_9zzzz_1">', bundle, template)).toThrow('_gone_9zzzz_1');
  });

  it('fails the build for an address of a source file', () => {
    expect(() => stylesOf('<img src="/src/assets/a.svg">', bundle, template)).toThrow('/src/');
  });
});
