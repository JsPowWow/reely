import { mount } from '@reely/dommy';

import { PipelineRuns } from './pipeline.runs';
import { clickButton } from '../../../testing/dom.testing';

const parts = (row: Element | undefined, part: string): string[] =>
  Array.from(row?.querySelectorAll(`[data-part="${part}"] span`) ?? [], (chip) => chip.textContent ?? '');

describe('demo "lists"', () => {
  it('keeps what a row built once stale, and rebuilds only the part under Keyed of the changed row', () => {
    const host = document.createElement('div');
    const dispose = mount(host, () => <PipelineRuns />);
    const [web, api] = Array.from(host.querySelectorAll('li'));
    const apiChip = api?.querySelector('span');
    const observer = new MutationObserver(() => undefined);
    observer.observe(host, { subtree: true, childList: true, characterData: true });

    clickButton(host, 'Re-run web');
    const records = observer.takeRecords();
    observer.disconnect();

    expect(web?.textContent).toContain('attempt 2');
    expect(parts(web, 'once')).toEqual(['lint passed', 'test failed']);
    expect(parts(web, 'keyed')).toEqual(['lint passed', 'test passed', 'deploy passed']);
    expect(records.filter((record) => record.type === 'characterData')).toHaveLength(1);
    expect(records.flatMap((record) => [...record.removedNodes])).toHaveLength(2);
    expect(records.flatMap((record) => [...record.addedNodes])).toHaveLength(3);
    expect(Array.from(host.querySelectorAll('li'))).toEqual([web, api]);
    expect(api?.querySelector('span')).toBe(apiChip);
    dispose();
  });
});
