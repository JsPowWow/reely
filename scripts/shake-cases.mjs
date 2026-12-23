// The cases of a package's `consumer/shake.json`, checked against the bundles a consumer gets:
// `absent` names are not declared, `once` names are declared once, and each case stays within `limit`,
// its size in B gzip.
import { gzipSync } from 'node:zlib';

const declarations = (text, name) =>
  text.match(new RegExp(`\\b(?:var|let|const|function|class) ${name}\\d*\\b`, 'g'))?.length ?? 0;

/** `bundle(code, minify)` gives the text of `code` bundled as the consumer would ship it. */
export const checkShakeCases = async (cases, bundle, log = console.log) => {
  const failures = [];
  for (const { name, code, limit, absent = [], once = [] } of cases) {
    const text = await bundle(code, false);
    for (const declared of absent) {
      if (declarations(text, declared) !== 0) {
        failures.push(`${name}: the bundle declares ${declared}`);
      }
    }
    for (const declared of once) {
      if (declarations(text, declared) !== 1) {
        failures.push(`${name}: the bundle declares ${declared} not exactly once`);
      }
    }
    const size = gzipSync(await bundle(code, true)).length;
    log(`${name}: ${size} B gzip (limit ${limit})`);
    if (!Number.isInteger(limit)) {
      failures.push(`${name}: no "limit" (B gzip) in consumer/shake.json`);
    } else if (size > limit) {
      failures.push(
        `${name}: ${size} B gzip is over its limit of ${limit} B. ` +
          'Make it smaller, or raise "limit" in consumer/shake.json and say why in the commit.'
      );
    }
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
};
