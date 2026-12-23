// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { mount, signal } from '@reely/dommy';
import { subscriberCount } from '@reely/signals/testing';

import { TicketTotal } from './ticket.total';

/** The DOM writes `change` makes under `root`; bindings run synchronously, so nothing to await. */
const writesOf = (root: Node, change: () => void): MutationRecord[] => {
  const observer = new MutationObserver(() => undefined);
  observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
  change();
  const records = observer.takeRecords();
  observer.disconnect();
  return records;
};

describe('TicketTotal', () => {
  it('rewrites the two texts that changed, and releases its signal when it goes', () => {
    const tickets = signal(1);
    const host = document.createElement('div');
    const dispose = mount(host, () => <TicketTotal tickets={tickets} />);

    const writes = writesOf(host, () => (tickets.value = 2));

    expect(host.textContent).toBe('Tickets: 2, total €24');
    expect(writes.map((write) => write.type)).toEqual(['characterData', 'characterData']);
    expect(subscriberCount(tickets)).toBe(2);
    dispose();
    expect(subscriberCount(tickets)).toBe(0);
    expect(host.childNodes).toHaveLength(0);
  });
});
