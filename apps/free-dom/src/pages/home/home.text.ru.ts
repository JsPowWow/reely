import type { HomeText } from './home.text';

export const ru: HomeText = {
  documentTitle: 'reely: небольшие пакеты на TypeScript без зависимостей',
  title: 'Сигналы — прямо в настоящий DOM.',
  lead: (jsxApp) =>
    `@reely/dommy меняет только тот текст или атрибут, к которому привязан сигнал. Без виртуального DOM и плагинов компилятора: типизированный JSX или обычные функции, без сторонних зависимостей, JSX-приложение — ${jsxApp} в gzip.`,
  builtWith: 'Этот сайт сделан на reely.',
  seeDommy: 'Открыть @reely/dommy',
  compare: 'Сравнить с React, Solid и Lit',
  allPackages: 'Все пакеты',
  facts: {
    jsxApp: 'JSX-приложение с For, Show и mount в gzip',
    outside: 'сторонних зависимостей',
    packages: 'пакетов, и каждый работает сам по себе',
  },
  board: {
    madeWith: 'Табло сделано на',
    parts: {
      signals: 'гонка в одном сигнале и положение, вычисленное из него',
      dommy: 'строки, которые хранятся по ключу и переезжают при обгоне',
      'dommy-kit':
        'flip двигает строки, later задаёт ритм табличек, media оставляет их неподвижными при reduced motion',
    },
  },
  packages: {
    title: 'Пакеты',
    lead: 'По слоям: каждый слой построен только на слоях выше. Размеры минифицированы и сжаты gzip, вместе с тем, что пакет использует.',
    pointHint: 'Наведите на пакет, чтобы увидеть, на чём он стоит.',
    layer: 'Слой',
  },
};
