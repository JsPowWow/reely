import { href, navigate } from '@reely/router';

const paths = {
  message: '/messages/:id',
  files: '/files/*path',
} as const;

const link = document.createElement('a');
link.href = href(paths.message, { id: '42' }); // '/messages/42'
link.textContent = 'Your order has shipped';
document.body.append(link);

href(paths.files, { path: 'work/2026 plans' }); // '/files/work/2026%20plans'

// from code: after a form is sent, on a key press, on a timer
navigate(href(paths.message, { id: '43' }));

// a redirect takes the place of the entry it leaves, so back does not return to it
navigate('/login?next=/account', { replace: true });

// a link that leaves the app (a file, an old server page) is the browser's
const report = document.createElement('a');
report.href = '/old/report.pdf';
report.rel = 'external';
