import { gzipSync } from 'node:zlib';

import { describe, expect, it, vi } from 'vitest';

import { checkShakeCases } from './shake-cases.mjs';

const text = 'const lap = 1;\nfunction rank() {}\nconsole.log(lap, rank);';
const size = gzipSync(text).length;
const bundle = async () => text;
const check = (cases) => checkShakeCases(cases, bundle, () => undefined);

describe('checkShakeCases', () => {
  it('passes a case within its limit and says what it measured', async () => {
    const log = vi.fn();
    await checkShakeCases([{ name: 'rank alone', code: '', limit: size }], bundle, log);
    expect(log).toHaveBeenCalledWith(`rank alone: ${size} B gzip (limit ${size})`);
  });

  it('fails a case over its limit, naming the size, the limit and what to do', async () => {
    await expect(check([{ name: 'rank alone', code: '', limit: size - 1 }])).rejects.toThrow(
      `rank alone: ${size} B gzip is over its limit of ${size - 1} B. ` +
        'Make it smaller, or raise "limit" in consumer/shake.json and say why in the commit.'
    );
  });

  it('reports every case that fails at once', async () => {
    const cases = [
      { name: 'first', code: '', limit: 1 },
      { name: 'second', code: '', limit: 1 },
    ];
    await expect(check(cases)).rejects.toThrow(/first: [\s\S]*second: /);
  });

  it('fails a case that states no limit', async () => {
    await expect(check([{ name: 'rank alone', code: '' }])).rejects.toThrow('rank alone: no "limit"');
  });

  it('fails an `absent` name that is declared and a `once` name that is not declared once', async () => {
    await expect(check([{ name: 'case', code: '', limit: size, absent: ['rank'] }])).rejects.toThrow(
      'case: the bundle declares rank'
    );
    await expect(check([{ name: 'case', code: '', limit: size, once: ['flip'] }])).rejects.toThrow(
      'case: the bundle declares flip not exactly once'
    );
  });
});
