// The packed tarball as npm and TypeScript read it: `publint` for the manifest and its files,
// "Are the types wrong?" for how each entry resolves.
import { readFileSync } from 'node:fs';

import { checkPackage, createPackageFromTarballData } from '@arethetypeswrong/core';
import { publint } from 'publint';
import { formatMessage } from 'publint/utils';

// the packages are ESM only: `require` of them and resolution without `exports` are not supported
const unsupported = new Set(['node10', 'node16-cjs']);

export const lintTarball = async (tarball) => {
  const data = readFileSync(tarball);
  const { messages, pkg } = await publint({
    pack: { tarball: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) },
    strict: true,
  });
  const { problems = [] } = await checkPackage(createPackageFromTarballData(new Uint8Array(data)));
  const found = [
    ...messages.map((message) => `publint: ${formatMessage(message, pkg)}`),
    ...problems
      .filter(({ resolutionKind }) => !unsupported.has(resolutionKind))
      .map(
        ({ kind, entrypoint, resolutionKind, fileName }) =>
          `attw: ${kind} ${entrypoint ?? fileName} ${resolutionKind ?? ''}`
      ),
  ];
  if (found.length > 0) {
    throw new Error(`${tarball}\n${found.join('\n')}`);
  }
};
