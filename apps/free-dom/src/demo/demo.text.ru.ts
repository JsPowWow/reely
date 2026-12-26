import { plural } from '@reely/strings';

import type { Locale } from '../i18n/locale';
import type { DemoText } from './demo.text';

const language: Locale = 'ru';

const lineWord = (count: number): string =>
  plural(count, { one: 'строка', few: 'строки', many: 'строк', other: 'строки' }, language);

export const ru: DemoText = {
  meter: {
    built: 'Создано при первой отрисовке',
    labels: {
      text: 'Правки текста',
      attribute: 'Правки атрибутов',
      move: 'Перемещено узлов',
      node: 'Добавлено или удалено узлов',
    },
    short: {
      built: 'Создано',
      text: 'Текст',
      attribute: 'Атрибуты',
      move: 'Сдвинуто',
      node: 'Узлы ±',
    },
    what: 'Что такое узел?',
    explained:
      'Узел — это один элемент или один кусок текста на странице. Счётчик показывает, сколько узлов создано при первой отрисовке, а затем все записи: правки текста и атрибутов меняют узел, который уже есть, перемещение переставляет его, а последнее число — добавленные и удалённые узлы.',
    count: {
      text: (count) =>
        `${count} ${plural(count, { one: 'правка', few: 'правки', many: 'правок', other: 'правки' }, language)} текста`,
      attribute: (count) =>
        `${count} ${plural(
          count,
          {
            one: 'правка атрибута',
            few: 'правки атрибутов',
            many: 'правок атрибутов',
            other: 'правки атрибутов',
          },
          language
        )}`,
      move: (count) =>
        `${plural(count, { one: 'перемещён', other: 'перемещено' }, language)} ${count} ${plural(
          count,
          {
            one: 'узел',
            few: 'узла',
            many: 'узлов',
            other: 'узла',
          },
          language
        )}`,
      node: (count) =>
        `${plural(count, { one: 'добавлен или удалён', other: 'добавлено или удалено' }, language)} ${count} ${plural(
          count,
          {
            one: 'узел',
            few: 'узла',
            many: 'узлов',
            other: 'узла',
          },
          language
        )}`,
    },
    change: (writes, total) =>
      `Последнее изменение: ${writes.join(', ')}. С первой отрисовки ${total} ${plural(
        total,
        {
          one: 'запись',
          few: 'записи',
          many: 'записей',
          other: 'записи',
        },
        language
      )} в DOM.`,
  },
  source: {
    title: 'Исходный код',
    line: (number) => `подсвечена строка ${number}`,
    all: (count) => `Показать весь код: ${count} ${lineWord(count)}`,
    fewer: 'Свернуть код',
    above: (count) => `Свёрнуты строки 1–${count}. Показать`,
  },
  panelsLabel: 'Демо и исходный код',
};
