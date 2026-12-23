import { hasSome } from '@reely/basics';

const name = new URLSearchParams(location.search).get('name'); // string | null

document.body.append(hasSome(name) ? `Hello, ${name.toUpperCase()}` : 'Add ?name=Ada to the address');
