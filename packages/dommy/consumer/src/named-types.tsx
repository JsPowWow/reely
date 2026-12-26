// every type a public signature names can be imported by the consumer who writes that signature
import { Show } from '@reely/dommy';
import { defineRoutes } from '@reely/dommy/router';

import type { ReactiveValue, Truthy } from '@reely/dommy';
import type { PageOf, Routes } from '@reely/dommy/router';

type Answers = { '/': () => string };

export const routes: Routes<PageOf<Answers>> = defineRoutes<Answers>({ '/': () => () => 'Home' });

const winner = (name: ReactiveValue<Truthy<string | null>>): Node => <p>{name}</p>;

export const Podium = (name: ReactiveValue<string | null>): Node => <Show when={name}>{winner}</Show>;
