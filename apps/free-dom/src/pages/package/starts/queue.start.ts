import { AsyncQueue } from '@reely/queue';

const uploads = new AsyncQueue({ concurrency: 2 }); // two at a time

const upload = (file: string): Promise<string> => new Promise((done) => setTimeout(() => done(file), 500));
const files = ['a.png', 'b.png', 'c.png'];

const sent = await Promise.all(files.map((file) => uploads.add(() => upload(file))));
document.body.append(sent.join(' '));
