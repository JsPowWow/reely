import type { SiteText } from './site.text';

export const ru: SiteText = {
  nav: { label: 'Сайт', packages: 'Пакеты', games: 'Игры', labs: 'Лаборатория' },
  dommyNav: { overview: 'Обзор', docs: 'Документация', evolution: 'Эволюция' },
  language: { label: 'Язык' },
  pager: { previous: 'Назад', next: 'Дальше' },
  openDocs: 'Открыть документацию',
  seePackages: 'Посмотреть пакеты',
  notFound: {
    documentTitle: 'Страница не найдена | reely',
    title: (pathname) => `Страницы ${pathname} нет`,
    lead: 'reely — это набор небольших пакетов, у каждого своя страница; список — на главной.',
  },
  failed: 'Страница не загрузилась.',
  reference: {
    title: 'Что он экспортирует',
    note: 'Всё, что можно импортировать, — так, как это объявлено в опубликованных типах. Описания взяты из исходников, на английском.',
    index: 'Экспорты',
    link: 'Справочник API',
    values: 'Функции и значения',
    types: 'Типы',
    source: 'Исходник',
    sourceOf: (name) => `Исходный код ${name}`,
    from: 'из',
    deprecated: 'Устарело',
    family: (type) => `Все с типом ${type}`,
  },
};
