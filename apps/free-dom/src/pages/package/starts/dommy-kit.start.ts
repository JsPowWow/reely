import { persisted } from '@reely/dommy-kit';

const visits = persisted('visits', 0); // a signal kept in localStorage
visits.value += 1;

document.body.append(`Visit ${visits.value}`); // reload the page: the count goes on
