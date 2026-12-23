import { createStateMachine } from '@reely/state-machine';

interface Door {
  state: 'closed' | 'open';
  events: { toggle: undefined };
}

const door = createStateMachine<Door>({
  initial: 'closed',
  states: {
    closed: { on: { toggle: 'open' } },
    open: { on: { toggle: 'closed' } },
  },
});

const button = document.createElement('button');
button.textContent = door.state;
button.onclick = (): void => {
  door.send('toggle');
  button.textContent = door.state;
};
document.body.append(button);
