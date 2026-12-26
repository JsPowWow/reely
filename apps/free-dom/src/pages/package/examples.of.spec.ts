import { pagedPackages } from '../../site/site.packages';
import { allExamples } from '../../testing/package.testing';
import { examplesOf, guideOf } from './examples.of';
import { RouterGuide } from './router/router.guide';

describe('examplesOf', () => {
  it.each(pagedPackages)('brings the examples of @reely/%s', async (name) => {
    expect(await examplesOf(name)).toBe(allExamples[name]);
    expect(allExamples[name].length).toBeGreaterThan(0);
  });

  it('brings the guide of the router alone', async () => {
    expect(await guideOf('router')).toBe(RouterGuide);
    expect(await guideOf('queue')).toBeUndefined();
  });
});
