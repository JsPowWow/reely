import { ValueStore } from '@reely/simple-store';

const volume = new ValueStore(40);

const button = document.createElement('button');
button.textContent = `Volume ${volume.value}`;
button.onclick = (): number => (volume.value += 10);
volume.on('changed', (percent) => {
  button.textContent = `Volume ${percent}`;
});
document.body.append(button);
