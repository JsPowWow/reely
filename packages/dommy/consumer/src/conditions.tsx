import { Show, signal } from '@reely/dommy';

const user = signal<{ name: string } | null>(null);

// a plain child or a function of the narrowed value, alone or in place of each other
export const Profile = (): Node => (
  <section>
    <Show when={user} fallback={<a href='/login'>Sign in</a>}>
      <h2>Profile</h2>
      <hr />
    </Show>
    <Show when={user} fallback={() => 'Guest'}>
      {(current) => <p>{() => current().name.toUpperCase()}</p>}
    </Show>
    <Show when={user}>
      <hr />
    </Show>
  </section>
);
