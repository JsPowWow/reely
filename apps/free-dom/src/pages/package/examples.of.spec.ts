import { pagedPackages } from '../../site/site.packages';
import { allExamples } from '../../testing/package.testing';
import { examplesOf } from './examples.of';

describe('examplesOf', () => {
  it.each(pagedPackages)('brings the examples of @reely/%s', async (name) => {
    expect(await examplesOf(name)).toBe(allExamples[name]);
    expect(allExamples[name].length).toBeGreaterThan(0);
  });
});
