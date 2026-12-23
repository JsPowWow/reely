import { EventEmitter } from '@reely/emitter';

interface ChatEvents {
  message: { author: string; text: string };
}

const chat = new EventEmitter<ChatEvents>();

chat.on('message', ({ author, text }) => document.body.append(`${author}: ${text}`));
chat.emit('message', { author: 'Mia', text: 'Running late' });
