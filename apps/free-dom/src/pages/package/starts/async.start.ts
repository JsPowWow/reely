import { retry } from '@reely/async';

let attempts = 0;
const load = async (): Promise<string> => {
  attempts += 1;
  if (attempts < 3) {
    throw new Error('offline'); // the first two calls fail
  }
  return `Loaded on attempt ${attempts}`;
};

document.body.append(await retry(load, { delay: 300 }));
