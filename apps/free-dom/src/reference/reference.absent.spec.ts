import { absentIdeaOf } from './reference.absent';

describe('absentIdeaOf', () => {
  it('names the idea behind what a React or Solid reader types, in any case and spelling', () => {
    expect(
      ['Context', 'useContext', 'createStore', '<Portal>', 'Error boundary', 'hydrate', 'useState', '<Index>'].map(
        absentIdeaOf
      )
    ).toEqual(['context', 'context', 'store', 'portal', 'boundary', 'server', 'state', 'index']);
  });

  it('names nothing for a short or unknown query', () => {
    expect(['co', 'signal', ''].map(absentIdeaOf)).toEqual([undefined, undefined, undefined]);
  });
});
