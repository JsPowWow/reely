import type { SiteText } from './site.text';

export const ru: SiteText = {
  nav: { label: 'Сайт', packages: 'Пакеты', games: 'Игры', labs: 'Лаборатория' },
  dommyNav: { overview: 'Обзор', docs: 'Документация', evolution: 'Эволюция', api: 'API' },
  language: { label: 'Язык' },
  skip: 'Перейти к содержимому',
  pager: { previous: 'Назад', next: 'Дальше' },
  openDocs: 'Открыть документацию',
  seePackages: 'Посмотреть пакеты',
  copy: { copy: 'Копировать', done: 'Скопировано', code: 'Копировать код', command: 'Копировать команду установки' },
  notFound: {
    documentTitle: 'Страница не найдена | reely',
    title: (pathname) => `Страницы ${pathname} нет`,
    lead: 'reely — это набор небольших пакетов, у каждого своя страница; список — на главной.',
  },
  failed: 'Страница не загрузилась.',
  retry: 'Повторить',
  reference: {
    title: 'Что он экспортирует',
    note: 'Всё, что можно импортировать, — так, как это объявлено в опубликованных типах. Описания взяты из исходников, на английском.',
    index: 'Экспорты',
    link: 'Справочник API',
    pageTitle: (name) => `API @reely/${name}`,
    filter: 'Фильтр по имени',
    shown: (count, total) => `Показано: ${count} из ${total}`,
    nothing: (query) => `По запросу «${query}» ничего нет`,
    absent: {
      context:
        'Контекста в dommy нет: передайте компоненту нужное пропсом или импортируйте модуль, где лежит его сигнал.',
      store: 'Стора нет: сигнал с объектом или модуль сигналов вместе с функциями, которые в них пишут.',
      portal:
        'Портала нет: onCleanup(mount(layer, () => <Toast />)) в компоненте рисует в другом месте и уходит вместе с ним.',
      boundary:
        'Границы ошибок нет: Await и Router принимают представление catch; привязка, которая бросила, оставляет то, что показывала.',
      server: 'Серверной отрисовки нет: dommy рисует в браузере.',
      suspense:
        'Suspense — это Await: промис, fallback и представление catch; ленивая страница — маршрут, который возвращает import().',
      state: 'useState и createSignal — это signal.',
      effect: 'useEffect и createEffect — это effect; очистка — через onCleanup.',
      memo: 'useMemo и createMemo — это computed.',
      index: 'Index — это For по позициям: each={() => cells.value.map((_cell, at) => at)}.',
      switch: 'Switch и Match — это Keyed по варианту или вложенные Show.',
    },
    groups: {
      values: 'Функции и значения',
      elements: 'Элементы',
      flow: 'Списки, условия и async',
      signals: 'Сигналы',
      mount: 'Монтирование и настройка',
      router: 'Роутер',
    },
    tagFactories: 'Фабрики тегов',
    types: 'Типы',
    source: 'Исходник',
    sourceOf: (name) => `Исходный код ${name}`,
    from: 'из',
    deprecated: 'Устарело',
  },
};
