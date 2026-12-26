import type { ReferenceText } from './reference.text';

export const ru: ReferenceText = {
  // @reely/basics
  'An empty `ObjectReference`: `current` is `null` until something puts a value in.':
    'Пустая `ObjectReference`: `current` равно `null`, пока в него не положат значение.',
  'Calls `callback` for every item even when some calls throw, then throws their error: one as is, several as an `AggregateError` with `message`. An error of `items` itself ends the calls and comes last.':
    'Вызывает `callback` для каждого элемента, даже если часть вызовов выбросила ошибки, а затем выбрасывает их: одну — как есть, несколько — одним `AggregateError` с сообщением `message`. Ошибка самого `items` прекращает вызовы и стоит последней.',
  'Whether `value` is neither `null` nor `undefined`.': 'Проверяет, что `value` — не `null` и не `undefined`.',
  'Whether `value` is `true` or `false`; a boxed `new Boolean()` is an object and does not count.':
    'Проверяет, что `value` — это `true` или `false`; обёртка `new Boolean()` — объект и не считается.',
  'An object made by `{}`, `new Object()` or `Object.create(null)`: not an array, a class instance or a built-in.':
    'Объект, созданный через `{}`, `new Object()` или `Object.create(null)`: не массив, не экземпляр класса и не встроенный объект.',
  'Whether `value` can be called. Narrows a union to its functions; an `unknown` value becomes a function that cannot be called until it is typed.':
    'Проверяет, можно ли вызвать `value`. Объединение типов сужает до входящих в него функций; значение `unknown` становится функцией, которую нельзя вызвать, пока её не типизируют.',
  'Whether `value` is a string primitive; a boxed `new String()` is an object and does not count.':
    'Проверяет, что `value` — строковый примитив; обёртка `new String()` — объект и не считается.',
  'The message of whatever was thrown, for a banner or a log line: `messageOf(error)` in a `catch`.':
    'Сообщение из всего, что было выброшено, — для плашки с ошибкой или строки лога: `messageOf(error)` в `catch`.',
  'Reports an error nobody can catch, as an uncaught one: the platform `reportError`, or a throw from a microtask.':
    'Сообщает об ошибке, которую некому поймать, как о неперехваченной: через платформенный `reportError` или исключением из микрозадачи.',
  "Any thrown value as an `Error`: an `Error` as it is, one from another realm too; an object's string `message`, a thrown string, or else the value as JSON, as the message of a new one.":
    'Любое выброшенное значение в виде `Error`: `Error` остаётся как есть, в том числе из другого realm; строковое `message` объекта, выброшенная строка или, в остальных случаях, значение в виде JSON становится сообщением новой ошибки.',
  'A box for a value that arrives later, such as an element once it is created.':
    'Ячейка для значения, которое появится позже, — например, для элемента после его создания.',
  'Either kind of reference, or none.': 'Ссылка любого из двух видов или никакой.',
  'A function that gets the value, or `null` when it goes away, as React calls a ref.':
    'Функция, которая получает значение или `null`, когда оно исчезает, — так React вызывает ref.',
  // @reely/signals
  'Groups writes: effects run once, when the outermost `batch` ends, even if `fn` throws. An error of `fn` is thrown, and those the effects throw after it are reported as uncaught.':
    'Объединяет записи: эффекты выполняются один раз, когда заканчивается самый внешний `batch`, даже если `fn` выбросила ошибку. Ошибка `fn` выбрасывается наружу, а ошибки, выброшенные эффектами после неё, сообщаются как неперехваченные.',
  'A value derived from signals, recomputed only after one of them changes. What `fn` throws is rethrown on every read until then.':
    'Значение, выведенное из сигналов; пересчитывается только после изменения одного из них. То, что выбросила `fn`, выбрасывается заново при каждом чтении до следующего изменения.',
  'Runs `fn` now and after every change of what it reads; what a run registers is released before the next one. Returns `dispose`, also reachable as `this.dispose()` inside `fn`. A cleanup is registered with `onCleanup`, not returned.':
    'Запускает `fn` сразу и после каждого изменения того, что она читает; то, что зарегистрировал запуск, освобождается перед следующим. Возвращает `dispose`, доступную внутри `fn` и как `this.dispose()`. Очистка регистрируется через `onCleanup`, а не возвращается.',
  'For code that runs later, such as a callback creating effects, to pass to `withOwner`.':
    'Для кода, который выполнится позже (например, колбэка, создающего эффекты): полученное передают в `withOwner`.',
  'Registers a release in the running owner; outside any owner nothing holds it, and it never runs.':
    'Регистрирует освобождение в текущем владельце; вне владельца его ничто не удерживает, и оно никогда не выполнится.',
  'A value that effects and computeds re-read when it is written; a function is held as a value too.':
    'Значение, которое эффекты и computed перечитывают после записи; функция тоже хранится как значение.',
  "Calls `cb` with the value of `read` and the one before it (`undefined` the first time): now and after every change it notifies, until disposed with its owner or by the returned function. `cb` runs untracked, under an owner released before the next call, and what it writes reaches the subscription, unlike a write of an effect's own run.":
    'Вызывает `cb` со значением `read` и предыдущим значением (в первый раз — `undefined`): сразу и после каждого изменения, о котором сообщается, пока подписку не остановит владелец или возвращённая функция. `cb` выполняется без отслеживания, под владельцем, который освобождается перед следующим вызовом, а то, что он записывает, доходит до подписки — в отличие от записи из самого запуска эффекта.',
  'How many effects and computeds read `read` now: tests count them to prove that `dispose` released them.':
    'Сколько эффектов и computed сейчас читают `read`: тесты считают их, чтобы доказать, что `dispose` их освободил.',
  'Runs `fn` without subscribing the running effect or computed to what it reads.':
    'Выполняет `fn`, не подписывая текущий эффект или computed на то, что она читает.',
  'Runs `fn` under a new owner nested in `parent` and passes it `dispose`. Every cleanup runs even when one throws; the first error is rethrown after all have run and later ones are reported as uncaught. When `fn` throws, its error is rethrown and every cleanup error is reported. Under a disposed `parent`, the new owner is disposed at once, and so is everything `fn` registers with it.':
    'Выполняет `fn` под новым владельцем, вложенным в `parent`, и передаёт ей `dispose`. Все очистки выполняются, даже если одна выбросила ошибку; первая ошибка выбрасывается заново после того, как выполнятся все, а остальные сообщаются как неперехваченные. Если ошибку выбросила `fn`, выбрасывается она, а все ошибки очисток сообщаются. Под уже освобождённым `parent` новый владелец освобождается сразу, а с ним и всё, что `fn` в нём регистрирует.',
  'A read-only value derived from signals: call it or read `value` to subscribe.':
    'Значение только для чтения, выведенное из сигналов: чтобы подписаться, вызовите его или прочитайте `value`.',
  'What a piece of work must release when it ends: its effects, cleanups and nested owners. Opaque: `getOwner` captures one for `withOwner`.':
    'То, что часть работы должна освободить по завершении: её эффекты, очистки и вложенные владельцы. Непрозрачен: `getOwner` захватывает его для `withOwner`.',
  'A value read reactively: a signal, a computed or any getter of them; an effect or computed that reads it follows it.':
    'Значение, которое читается реактивно: сигнал, computed или любой их геттер; эффект или computed, который его читает, следует за ним.',
  'A writable value that effects and computeds follow: call it or read `value` to subscribe.':
    'Значение с записью, за которым следуют эффекты и computed: чтобы подписаться, вызовите его или прочитайте `value`.',
  'How a signal tells a write that changes nothing from one that notifies.':
    'Как сигнал отличает запись, которая ничего не меняет, от записи, о которой нужно сообщить.',
  // @reely/router
  "The path of the page the browser's router shows, read like a signal: a binding or effect that reads it follows every move, as a menu's `aria-current` does.":
    'Путь страницы, которую показывает браузерный роутер; читается как сигнал: привязка или эффект, читающие его, следуют за каждым переходом — как `aria-current` в меню.',
  "The query of the address the browser's router follows, settings included, read like a signal; while the next page loads, it is still that of the page shown.":
    'Query адреса, за которым следит браузерный роутер, вместе с настройками; читается как сигнал; пока грузится следующая страница, это всё ещё query показанной.',
  "Turns a table of path patterns into the app's routes: an address gets the page of the first route that matches its path and answers. `:name` takes one segment, `*name` the rest of the path; a route that answers nothing passes the address on to the next one. No address makes it throw.":
    'Превращает таблицу шаблонов путей в маршруты приложения: адрес получает страницу первого маршрута, который совпал с его путём и дал ответ. `:name` берёт один сегмент, `*name` — весь остаток пути; маршрут, который ничего не отвечает, передаёт адрес следующему. Ни один адрес не заставит её выбросить ошибку.',
  "Sends the plain clicks on the links of this site inside `root` to `navigate`, with each link's own `href`: what a `memoryHistory` needs to follow the links of its part of the page. Returns the stop; called under an owner, it stops with it too.":
    'Передаёт обычные клики по ссылкам этого сайта внутри `root` в `navigate` вместе с собственным `href` каждой ссылки: это нужно `memoryHistory`, чтобы следовать по ссылкам своей части страницы. Возвращает функцию остановки; вызванная под владельцем, останавливается и вместе с ним.',
  'The URL of a route: its pattern with the params filled in and encoded, typed from the pattern, so a link and the route it opens share one path. `*rest` keeps its slashes.':
    'URL маршрута: его шаблон с подставленными и закодированными параметрами, типизированный по шаблону, так что у ссылки и маршрута, который она открывает, один путь. `*rest` сохраняет свои слеши.',
  "A history kept in memory, for a router inside part of the page (a widget, a dialog, a demo): it starts at `start` and leaves the document's URL alone. It follows the links `followLinks` gives it.":
    'История в памяти — для роутера внутри части страницы (виджета, диалога, демо): начинается с `start` и не трогает URL документа. Следует по ссылкам, которые передаёт ей `followLinks`.',
  'Goes to a URL: one of this site without loading the document, one of another origin by leaving for it.':
    'Переходит по URL: на адрес этого сайта — без перезагрузки документа, на адрес другого origin — уходя туда.',
  "Whether the browser's router is loading the next page, read like a signal: the page shown stays until it has loaded, so a progress bar anywhere in the app says one is coming.":
    'Грузит ли браузерный роутер следующую страницу; читается как сигнал: показанная страница остаётся, пока не загрузится новая, поэтому индикатор загрузки в любом месте приложения сообщает, что она на подходе.',
  "Shows the page of the current address and keeps following it: a click on a link of this site, the browser's back and forward, and `navigate` show the next page without loading the document. The page shown stays until the next one has loaded; only the latest move counts.":
    'Показывает страницу текущего адреса и дальше следит за ним: клик по ссылке этого сайта, кнопки браузера «Назад» и «Вперёд» и `navigate` показывают следующую страницу без перезагрузки документа. Показанная страница остаётся, пока не загрузится следующая; учитывается только последний переход.',
  'What `href` takes after the pattern: its params, or nothing for a pattern without any; a union of patterns takes the params of each, and a pattern typed `string` any.':
    'Что `href` принимает после шаблона: его параметры или ничего для шаблона без них; объединение шаблонов принимает параметры каждого, а шаблон с типом `string` — любые.',
  'The pages a route table answers with, loaded; a guard that answers nothing adds none.':
    'Страницы, которыми отвечает таблица маршрутов, в загруженном виде; guard, который ничего не отвечает, не добавляет ни одной.',
  'The params a path pattern names: `:name` for one segment, `*name` for the rest of the path.':
    'Параметры, которые называет шаблон пути: `:name` — один сегмент, `*name` — остаток пути.',
  "Where a router's addresses come from and how it moves between them: the browser's history, or `memoryHistory` for a router inside a part of the page.":
    'Откуда роутер берёт адреса и как переходит между ними: история браузера или `memoryHistory` для роутера внутри части страницы.',
  'The routes of an app as one function: the page for an address (a path and its query), or undefined when no route answers it. A page is whatever the app shows: a render function, an element, an object with a title.':
    'Маршруты приложения одной функцией: страница для адреса (пути и query) или undefined, если ни один маршрут не отвечает. Страницей может быть всё, что показывает приложение: функция рендера, элемент, объект с заголовком.',
  "A route table: each path pattern with the function that answers it from the params the pattern names and the address's query. An answer is a page, a promise of one (`import()`), or nothing to pass the address on to the next route.":
    'Таблица маршрутов: для каждого шаблона пути — функция, которая отвечает по параметрам, названным в шаблоне, и query адреса. Ответ — это страница, промис страницы (`import()`) или ничего, чтобы передать адрес следующему маршруту.',
  'What `show` returns: the element a page is shown in, or the nodes it put on screen.':
    'То, что возвращает `show`: элемент, в котором показана страница, или узлы, выведенные ею на экран.',
  // @reely/dommy
  'A tag factory, such as `div` or `button`: creates the HTML element of its tag from props and children, signals and getters in them staying bound.':
    'Фабрика тега, например `div` или `button`: создаёт HTML-элемент своего тега из props и children; сигналы и геттеры в них остаются привязанными.',
  'Shows the fallback while a promise is pending, then its result or its error, a result view that throws included. Only the latest promise counts: an earlier one, or one settling after disposal, renders nothing.':
    'Показывает fallback, пока промис не завершён, а затем его результат или ошибку, в том числе если ошибку выбросило представление результата. Учитывается только последний промис: более ранний или завершившийся после освобождения ничего не отрисует.',
  'An SVG tag factory, such as `svg` or `path`: creates the SVG element of its tag from props and children, signals and getters in them staying bound.':
    'Фабрика SVG-тега, например `svg` или `path`: создаёт SVG-элемент своего тега из props и children; сигналы и геттеры в них остаются привязанными.',
  'Creates an HTML element (an SVG one for an SVG-only tag) or calls a component; signals and getters in props and children stay bound. `props.children` is used when no children are passed.':
    'Создаёт HTML-элемент (для тега, существующего только в SVG, — SVG-элемент) или вызывает компонент; сигналы и геттеры в props и children остаются привязанными. `props.children` используется, когда children не переданы.',
  "Sets dommy's diagnostics: a logger for its warnings, and which of them to give.":
    'Настраивает диагностику dommy: логгер для предупреждений и то, какие из них выдавать.',
  'Renders a keyed list: one row per key, created once and moved, never recreated, so focus and state inside rows survive; a row of a gone key is removed with its subscriptions. An update in which `by` or a row throws leaves the list as it was.':
    'Рисует список с ключами: одна строка на ключ, она создаётся один раз и перемещается, но не пересоздаётся, так что фокус и состояние внутри строк сохраняются; строка исчезнувшего ключа удаляется вместе со своими подписками. Обновление, в котором `by` или строка выбросили ошибку, оставляет список прежним.',
  'Renders its children without a wrapper element.': 'Рисует свои children без элемента-обёртки.',
  'The automatic JSX runtime; `children` come inside props, the `key` is not rendered.':
    'Автоматический JSX-рантайм; `children` приходят внутри props, `key` не отрисовывается.',
  'Builds a new branch, with new state, whenever the value changes; the old one is removed with its subscriptions. `Show` keeps its branch while the truthiness stays; `Keyed` only while the value does.':
    'Строит новую ветку с новым состоянием при каждом изменении значения; старая удаляется вместе со своими подписками. `Show` сохраняет ветку, пока не меняется истинность, а `Keyed` — только пока не меняется само значение.',
  'Renders a view into a parent; the returned function removes it and releases every binding and effect created while rendering it.':
    'Рисует представление внутри родителя; возвращённая функция убирает его и освобождает все привязки и эффекты, созданные при отрисовке.',
  'Shows the page of the current URL in its place and keeps following it (`startRouter` of `@reely/router`): each page renders under its own owner and is taken down at the next move, and the router stops with the render that holds it.':
    'Показывает на своём месте страницу текущего URL и дальше следит за ним (`startRouter` из `@reely/router`): каждая страница рисуется под собственным владельцем и снимается при следующем переходе, а роутер останавливается вместе с рендером, в котором находится.',
  'Shows one of two branches by the truthiness of `when`. A hidden function branch is removed with its subscriptions; a plain one is only taken out of the document.':
    'Показывает одну из двух веток по истинности `when`. Скрытая ветка-функция удаляется вместе со своими подписками; обычная только убирается из документа.',
  'A function component: takes its props, `children` included, and returns anything renderable. Declared as a method, so components with narrower props still fit (bivariance).':
    'Функциональный компонент: принимает свои props, включая `children`, и возвращает всё, что можно отрисовать. Объявлен как метод, поэтому компоненты с более узкими props тоже подходят (бивариантность).',
  'ARIA values by `ARIAMixin` property name (`ariaLabel`) or ID-reference name (`ariaLabelledby`); a true/false state also takes a boolean (`ariaPressed: on`).':
    'Значения ARIA по именам свойств `ARIAMixin` (`ariaLabel`) или по именам ссылок на ID (`ariaLabelledby`); состояние «да/нет» принимает и boolean (`ariaPressed: on`).',
  'Handler props of an element: the DOM name `onkeydown` and its camelCase form `onKeyDown`, a capital letter for every word: `onPointerMove` as in React, though `dblclick` is `onDblClick`; and `on:` before the exact name of any event, a custom one included (`on:flight-booked`).':
    'Props-обработчики элемента: DOM-имя `onkeydown` и его camelCase-форма `onKeyDown` с заглавной буквой в каждом слове: `onPointerMove`, как в React, хотя `dblclick` — это `onDblClick`; а ещё `on:` перед точным именем любого события, в том числе пользовательского (`on:flight-booked`).',
  'Any DOM event a handler prop can receive.': 'Любое DOM-событие, которое может получить prop-обработчик.',
  'The first argument of a tag factory: props, or a child in place of props.':
    'Первый аргумент фабрики тега: props или дочерний узел вместо них.',
  'Inline styles by camelCase property name (`marginTop`) or custom property name (`--flip`).':
    'Инлайн-стили по именам свойств в camelCase (`marginTop`) или по именам пользовательских свойств (`--flip`).',
  'An element dommy creates: HTML, or SVG for SVG-only tags.':
    'Элемент, который создаёт dommy: HTML или SVG — для тегов, существующих только в SVG.',
  'Gets the element once it is created: an object ref has it set as `current`, a function is called with it.':
    'Получает элемент после его создания: объектной ссылке он записывается в `current`, функция вызывается с ним.',
  "JSX types for `jsxImportSource: '@reely/dommy'`: intrinsic elements take the same props as `createElement`, signals and getters included; a component returns any `ReelyNode`, and a JSX expression is always one `Node` (what is not a node goes into a fragment).":
    "JSX-типы для `jsxImportSource: '@reely/dommy'`: встроенные элементы принимают те же props, что и `createElement`, включая сигналы и геттеры; компонент возвращает любой `ReelyNode`, а JSX-выражение — всегда один `Node` (то, что не является узлом, помещается во фрагмент).",
  'A prop value or a signal/getter of it; a bound `null`/`undefined` removes the attribute.':
    'Значение prop или сигнал/геттер с ним; привязанное `null`/`undefined` удаляет атрибут.',
  'A component without props: what a route answers with, rendered once its route is shown.':
    'Компонент без props: то, чем отвечает маршрут; рисуется, когда его маршрут показан.',
  'Renders as a text node whose data follows the getter.':
    'Рисуется текстовым узлом, содержимое которого следует за геттером.',
  "Anything renderable, like React's `ReactNode`: a node, text, a number, a getter or signal (a text node that follows it), nothing (`null`, `undefined`, a boolean) or a list of these. Children and components take and return it; a JSX expression itself is always a `Node`.":
    'Всё, что можно отрисовать, как `ReactNode` в React: узел, текст, число, геттер или сигнал (текстовый узел, который следует за ним), ничего (`null`, `undefined`, boolean) или список всего этого. Children и компоненты принимают и возвращают этот тип; само JSX-выражение — всегда `Node`.',
  'A page, or nothing to pass to the next route; a page that loads (`import()`) comes as a promise.':
    'Страница или ничего, чтобы передать адрес следующему маршруту; страница, которая загружается (`import()`), приходит промисом.',
  '`Routes` of `@reely/router`: the routes of an app as one function, the page for an address or undefined when none answers; its pages are dommy `Page`s unless named otherwise.':
    '`Routes` из `@reely/router`: маршруты приложения одной функцией — страница для адреса или undefined, если ни один не отвечает; её страницы — это `Page` из dommy, если не указано иное.',
  'One renderable child, static or reactive; `ReelyNode` adds lists of them.':
    'Один отрисовываемый дочерний узел, статичный или реактивный; `ReelyNode` добавляет к этому списки.',
  'A child rendered once: a node, text, a number, or nothing.':
    'Дочерний узел, отрисовываемый один раз: узел, текст, число или ничего.',
  'SVG attributes as they are written in SVG (`viewBox`, `stroke-width`): geometry, presentation, gradients, markers, filters and animation. Any `data-*` attribute is accepted too.':
    'SVG-атрибуты в том виде, как их пишут в SVG (`viewBox`, `stroke-width`): геометрия, оформление, градиенты, маркеры, фильтры и анимация. Принимается и любой атрибут `data-*`.',
  'The first argument of an SVG tag factory: props, or a child in place of props.':
    'Первый аргумент фабрики SVG-тега: props или дочерний узел вместо них.',
  'Tags that exist only in SVG. `a`, `script`, `style` and `title` are HTML tags too, and JSX builds children before their parent, so those four are always created as HTML elements.':
    'Теги, существующие только в SVG. `a`, `script`, `style` и `title` есть и в HTML, а JSX строит children раньше родителя, поэтому эти четыре всегда создаются как HTML-элементы.',
  // @reely/dommy-kit
  'Keeps the bitmap of `canvas` at the pixels of its box on this screen, and its 2d context scaled to CSS pixels, until the render that created it is disposed. Each new fit clears the canvas and is a new value: draw in an effect that reads it. `width` and `height` are 0 until the canvas has a box; a box that goes (`display: none`) keeps the last fit. Throws when the canvas gives no 2d context.':
    'Поддерживает битмап `canvas` в пикселях его блока на этом экране, а 2d-контекст — в масштабе CSS-пикселей, пока не освобождён создавший его рендер. Каждая новая подгонка очищает canvas и даёт новое значение: рисуйте в эффекте, который его читает. `width` и `height` равны 0, пока у canvas нет блока; если блок пропадает (`display: none`), сохраняется последняя подгонка. Выбрасывает ошибку, если canvas не даёт 2d-контекст.',
  'Calls `fn` with the latest arguments once the calls stop for `ms`. Disposing the render that made it drops the waiting call, and later calls are ignored.':
    'Вызывает `fn` с последними аргументами, когда вызовы прекращаются на `ms`. Освобождение создавшего его рендера отменяет ожидающий вызов, а последующие вызовы игнорируются.',
  'Runs `change`, a synchronous DOM change such as a `For` reorder, and animates each child of `container` that moved from where it is seen. Nothing moves under reduced motion, or for a child with no box before or after. Without a `container`, as with a ref not yet set, `change` just runs.':
    'Выполняет `change` — синхронное изменение DOM, например перестановку в `For`, — и анимирует каждый дочерний элемент `container`, сдвинувшийся с того места, где он был виден. При включённом уменьшении движения ничего не двигается, как и элемент без блока до или после. Без `container`, например когда ref ещё не установлен, `change` просто выполняется.',
  'Holds a press on `element`: `press` gets the `pointerdown` and returns what this press does, or nothing to leave it alone. The pointer is captured, so its moves and release reach `element` off it too, and `up` runs once, on `pointerup`, `pointercancel` or a lost capture. One pointer at a time. A touch pans the page unless `element` has `touch-action: none`. It stops with the render that made it, or by the function it returns, which lets go of a press without `up`.':
    'Отслеживает удержание на `element`: `press` получает `pointerdown` и возвращает, что делать при этом нажатии, или ничего, чтобы его не трогать. Указатель захватывается, поэтому его движения и отпускание доходят до `element` и за его пределами, а `up` вызывается один раз — по `pointerup`, `pointercancel` или при потере захвата. Только один указатель за раз. Касание прокручивает страницу, если у `element` нет `touch-action: none`. Останавливается вместе с создавшим его рендером или возвращённой функцией, которая отпускает нажатие без `up`.',
  'Runs `fn` once after `ms`, unless its owner is disposed first; returns the cancel. With `ms` of 0 it runs once the render is in the document: the place to focus a field or measure a node.':
    'Выполняет `fn` один раз через `ms`, если раньше не освобождён его владелец; возвращает функцию отмены. При `ms`, равном 0, выполняется, когда рендер уже в документе: здесь фокусируют поле или измеряют узел.',
  "Adds a typed event listener, for one type or several (`['pointerup', 'pointercancel']`), that goes away with the render that added it, or when the returned function or `options.signal` stops it.":
    "Добавляет типизированный обработчик событий для одного или нескольких типов (`['pointerup', 'pointercancel']`), который исчезает вместе с добавившим его рендером либо когда его остановит возвращённая функция или `options.signal`.",
  'Whether a media query matches, following it until the render that created it is disposed; `false` where there is no `matchMedia` (jsdom).':
    'Совпадает ли media-запрос; значение следит за этим, пока не освобождён создавший его рендер; `false` там, где нет `matchMedia` (jsdom).',
  'A signal stored as JSON under `key`, following writes of the other signals on that key and storage, in this tab and in others; it writes only when it changes. When the storage is missing or throws (a private window, a full quota), it keeps working in memory. A signal stored as JSON under `key`, as above. A nullable value has no kind to check what was read back against, so it names `is`; a wrapper that passes its own optional `is` on answers for that.':
    'Сигнал, который хранится в виде JSON под ключом `key` и следует за записями других сигналов этого ключа и хранилища — в этой вкладке и в других; записывает только при изменении. Если хранилища нет или оно выбрасывает ошибки (приватное окно, переполненная квота), продолжает работать в памяти. Сигнал, который хранится в виде JSON под ключом `key`, как выше. У значения, допускающего null, нет типа, по которому можно проверить прочитанное, поэтому для него указывают `is`; обёртка, которая передаёт дальше собственный необязательный `is`, отвечает за это сама.',
  "The size of an element's content box through a `ResizeObserver`, which disconnects with the render that created it. It is measured at once, or, for an element a render has yet to insert, once the render is in, so a canvas drawn in the first frame has its size; `0 × 0` while the element is not laid out. Where there is no `ResizeObserver` (jsdom), that measured size stays.":
    'Размер content box элемента через `ResizeObserver`, который отключается вместе с создавшим его рендером. Измеряется сразу или, для элемента, который рендер ещё не вставил, — когда рендер окажется на странице, так что у canvas, нарисованного в первом кадре, есть размер; `0 × 0`, пока элемент не участвует в раскладке. Там, где нет `ResizeObserver` (jsdom), остаётся этот измеренный размер.',
  'Follows `source` at most once per `ms`: the first change passes at once, the latest one within the interval passes when it ends.':
    'Следует за `source` не чаще раза в `ms`: первое изменение проходит сразу, а последнее за интервал — по его окончании.',
  'A canvas fitted to its box: draw on `ctx` in CSS pixels, up to `width` × `height`.':
    'Canvas, подогнанный под свой блок: рисуйте на `ctx` в CSS-пикселях в пределах `width` × `height`.',
  'A function that waits out its calls, with a way to drop the waiting call or make it now.':
    'Функция, которая пережидает серию вызовов, с возможностью отменить ожидающий вызов или выполнить его сразу.',
  'The content box of an element, in CSS pixels.': 'Content box элемента в CSS-пикселях.',
  'The events a target dispatches, by type: `keydown` on `window` is a `KeyboardEvent`.':
    'События, которые отправляет цель, по типам: `keydown` на `window` — это `KeyboardEvent`.',
  'What one held press does as its pointer moves and lets go.':
    'Что делает одно удерживаемое нажатие, пока указатель движется и отпускается.',
  'How `hold` treats the presses it holds.': 'Как `hold` обращается с нажатиями, которые удерживает.',
  // @reely/emitter
  'A typed publish-subscribe channel. An emit calls the listeners it began with and still has; `on`, `off` and `emit` work taken off the emitter.':
    'Типизированный канал publish-subscribe. Emit вызывает слушателей, которые были на момент его начала и всё ещё подписаны; `on`, `off` и `emit` работают и оторванными от эмиттера.',
  '`emit` data: optional when it may be `undefined`, required otherwise.':
    'Данные `emit`: необязательны, когда могут быть `undefined`, и обязательны в остальных случаях.',
  'Event names with the type of their data (`undefined` for none); an `interface` fits.':
    'Имена событий с типами их данных (`undefined`, если данных нет); подходит и `interface`.',
  'Removes its own subscription only; calling it again does nothing.':
    'Снимает только свою подписку; повторный вызов ничего не делает.',
  // @reely/queue
  'Runs async tasks, at most `concurrency` at a time (1 by default), in the order they were added. A listener that throws does not affect the tasks; its error is reported as uncaught. `drain` comes after the promise of the last task settles.':
    'Выполняет асинхронные задачи, не более `concurrency` одновременно (по умолчанию 1), в порядке их добавления. Слушатель, выбросивший ошибку, не влияет на задачи; его ошибка сообщается как неперехваченная. `drain` наступает после того, как завершится промис последней задачи.',
  'Runs tasks synchronously, one at a time. A task added while another runs waits for it and runs before the outer `add` returns (run-to-completion). `add` throws only the error of its own task; a queued task has no caller left to throw to, so its error is reported as uncaught.':
    'Выполняет задачи синхронно, по одной. Задача, добавленная во время выполнения другой, ждёт её и выполняется до того, как вернётся внешний `add` (run-to-completion). `add` выбрасывает только ошибку своей задачи; у задачи из очереди не осталось вызывающего, которому её выбросить, поэтому её ошибка сообщается как неперехваченная.',
  'What `SyncQueue.add` did: ran the task, or queued it behind the one running.':
    'Что сделал `SyncQueue.add`: выполнил задачу или поставил её в очередь за выполняющейся.',
  // @reely/state-machine
  'A machine that awaits target selectors and actions, one transition at a time (ADR 0001): `send` resolves once its transition has run. Inside an action, send through `change.machine`: it answers `queued` at once.':
    'Автомат, который дожидается селекторов цели и действий, по одному переходу за раз (ADR 0001): промис `send` завершается, когда его переход выполнен. Внутри действия отправляйте события через `change.machine`: он сразу отвечает `queued`.',
  'A machine whose transitions run inside `send`, one after another (ADR 0001).':
    'Автомат, переходы которого выполняются внутри `send`, один за другим (ADR 0001).',
  'Logs the step, the states and the event.': 'Выводит в лог шаг, состояния и событие.',
  "Logs as `log` does, with the event's data.": 'Выводит в лог то же, что `log`, и данные события.',
  "An action that writes the change to the machine's logger: the step, the states and the event, with its data or the context when asked. Put it where a transition is worth a line; without a logger it writes nothing.":
    'Действие, которое пишет изменение в логгер автомата: шаг, состояния и событие, по запросу — с его данными или контекстом. Ставьте его там, где переход стоит строки лога; без логгера оно ничего не пишет.',
  'Logs as `log` does, with the context.': 'Выводит в лог то же, что `log`, и контекст.',
  "Matches a change in hand (the `pipe` form): `matchAction(change).when({ type: 'start' }, …)`. Its functions run in order, one returning a promise awaited before the next; in an async machine, return `.done` to have it awaited.":
    "Сопоставляет имеющееся изменение (форма для `pipe`): `matchAction(change).when({ type: 'start' }, …)`. Его функции выполняются по порядку, и функция, вернувшая промис, дожидается перед следующей; в асинхронном автомате верните `.done`, чтобы его дождались.",
  'Describes the matching first and takes the change later (the `flow` form): an action for the config, whose rules run in order, a promise awaited before the next.':
    'Сначала описывает сопоставление, а изменение получает позже (форма для `flow`): действие для конфига, правила которого выполняются по порядку, а промис дожидается перед следующим.',
  'One action made of several, run in order; one returning a promise is awaited before the next.':
    'Одно действие из нескольких, выполняемых по порядку; действие, вернувшее промис, дожидается перед следующим.',
  'The `flow` form: an action for the config; `when` returns a new one with one more rule.':
    'Форма для `flow`: действие для конфига; `when` возвращает новое, с ещё одним правилом.',
  'The `pipe` form: matches the change in hand; `done` is the wait for what its functions returned, if any.':
    'Форма для `pipe`: сопоставляет имеющееся изменение; `done` — это ожидание того, что вернули его функции, если вернули.',
  'Adds a rule: `action` runs for the changes `pattern` matches.':
    'Добавляет правило: `action` выполняется для изменений, подходящих под `pattern`.',
  'Which changes a rule takes: by event type, by target, or both.':
    'Какие изменения принимает правило: по типу события, по цели или по обоим.',
  'A running machine. It starts in `initial` without running its `entry`.':
    'Запущенный автомат. Начинает в `initial`, не выполняя его `entry`.',
  "What a pattern can match: a change's event type and target.":
    'Что может сопоставить шаблон: тип события изменения и цель.',
  'A change narrowed by the pattern it matched.': 'Изменение, суженное по шаблону, под который оно подошло.',
  'A function the machine runs at a step of a transition; the async machine awaits what it returns.':
    'Функция, которую автомат выполняет на шаге перехода; асинхронный автомат дожидается того, что она вернула.',
  'One action, or several run in order.': 'Одно действие или несколько, выполняемых по порядку.',
  'What `send` returns: the result, or a promise of it in the async machine.':
    'Что возвращает `send`: результат, а в асинхронном автомате — промис результата.',
  'What an action and a listener get about one transition.': 'Что действие и слушатель получают об одном переходе.',
  "A machine as a schema, in XState's words: `initial`, `context`, `states`, and `on` for any-state transitions.":
    'Автомат в виде схемы, словами XState: `initial`, `context`, `states` и `on` для переходов из любого состояния.',
  'The context of a machine: `undefined` where its types declare none.':
    'Контекст автомата: `undefined`, если в его типах он не объявлен.',
  'An event as actions see it: its type and, where the type declares it, its data.':
    'Событие, каким его видят действия: его тип и, если он объявлен в типах, данные.',
  'What the machine emits: `stateChanged` after every transition taken.':
    'Что отправляет автомат: `stateChanged` после каждого совершённого перехода.',
  'Where the machine and its log actions write; `console` fits.':
    'Куда пишут автомат и его действия логирования; подходит `console`.',
  '`sync` runs a transition inside `send`; `async` awaits target selectors and actions, one transition at a time.':
    '`sync` выполняет переход внутри `send`; `async` дожидается селекторов цели и действий, по одному переходу за раз.',
  'How a machine is created: `logger` gets failures and the lines of log actions.':
    'Как создаётся автомат: `logger` получает сбои и строки действий логирования.',
  'What `send` did. `queued`: sent from an action, it runs right after the current transition.':
    'Что сделал `send`. `queued`: отправлено из действия и выполнится сразу после текущего перехода.',
  'What a target selector gets: the change before its target is known.':
    'Что получает селектор цели: изменение до того, как известна его цель.',
  'The name of a state.': 'Имя состояния.',
  'A state: its transitions, and the actions run on entering and leaving it.':
    'Состояние: его переходы и действия, выполняемые при входе и выходе.',
  'The step of a transition an action runs at; listeners of `stateChanged` get `changed`.':
    'Шаг перехода, на котором выполняется действие; слушатели `stateChanged` получают `changed`.',
  'The target of a transition: a state, a state with actions, or a selector that picks one (`undefined` refuses).':
    'Цель перехода: состояние, состояние с действиями или селектор, который выбирает состояние (`undefined` отклоняет переход).',
  'The transitions of a state, or of the machine for any state, by event type.':
    'Переходы состояния или самого автомата для любого состояния, по типам событий.',
  'What a machine is made of: `state`, the names of its states; `events`, each event type with its data (`undefined` for none); and `context`, if it has one, optional in the config where optional here.':
    'Из чего состоит автомат: `state` — имена его состояний; `events` — типы событий с их данными (`undefined`, если данных нет); и `context`, если он есть, — необязательный в конфиге, когда необязателен здесь.',
  // @reely/simple-store
  'A `ValueStore` of a plain object, whose fields `set` changes a few at a time: it makes a new object when a field it is given differs (by `Object.is`), and notifies.':
    '`ValueStore` обычного объекта, в котором `set` меняет по нескольку полей: он создаёт новый объект, когда переданное поле отличается (по `Object.is`), и оповещает подписчиков.',
  'A value that notifies when a different one (by `Object.is`) is set; reads are read-only.':
    'Значение, которое оповещает подписчиков, когда устанавливают другое (по `Object.is`); читаемое значение нельзя изменить.',
  'A store to read and follow: a selection, or a store passed to code that must not change it.':
    'Стор для чтения и подписки: выборка или стор, переданный коду, который не должен его менять.',
  // @reely/logger
  'The logger of `scope`, the same one on every call; a named scope stays silent until `setEnabled(true)`.':
    'Логгер области `scope`, один и тот же при каждом вызове; именованная область молчит, пока не вызовут `setEnabled(true)`.',
  // @reely/async
  'Create a reusable retry wrapper with preset options':
    'Создаёт переиспользуемую обёртку для повторов с заданными настройками',
  'Retry failed async functions with exponential backoff':
    'Повторяет упавшие асинхронные функции с экспоненциальной задержкой',
  'Retries each task on its own and resolves with every result; once one fails for good, rejects with its error and stops the others.':
    'Повторяет каждую задачу независимо и завершается всеми результатами; когда какая-то падает окончательно, отклоняется с её ошибкой и останавливает остальные.',
  'Execute multiple async operations, returning all results (including errors)':
    'Выполняет несколько асинхронных операций и возвращает все результаты (включая ошибки)',
  "Resolves with the first task to succeed after its retries; rejects with an `AggregateError` of every task's error once all fail.":
    'Завершается первой задачей, успешной после своих повторов; отклоняется с `AggregateError` из ошибок всех задач, когда все упали.',
  'What an attempt fails with when it runs longer than `timeout`.':
    'Ошибка, с которой падает попытка, выполняющаяся дольше `timeout`.',
  'Wrap a function to always retry on failure': 'Оборачивает функцию так, что при сбое она всегда повторяется',
  'A task `retry` calls: the attempt number from 0, and a signal to pass on, to `fetch` say.':
    'Задача, которую вызывает `retry`: номер попытки начиная с 0 и signal, который можно передать дальше, например в `fetch`.',
  // @reely/colors
  'Moves each channel toward 0 by `percent` (0–100); the colour a hex or as `parseColor` reads it.':
    'Сдвигает каждый канал к 0 на `percent` (0–100); цвет — hex или в виде, который читает `parseColor`.',
  'The WCAG contrast ratio, from 1 to 21; both colours hex or as `parseColor` reads them.':
    'Коэффициент контраста по WCAG, от 1 до 21; оба цвета — hex или в виде, который читает `parseColor`.',
  'Accepts 3- or 6-digit hex, `#` optional; throws on anything else.':
    'Принимает hex из 3 или 6 цифр, `#` необязателен; на всё остальное выбрасывает ошибку.',
  'Whether `color` is a string of 3 or 6 hex digits, with or without `#`.':
    'Проверяет, что `color` — строка из 3 или 6 шестнадцатеричных цифр, с `#` или без.',
  'Whether each channel is an integer from 0 to 255.': 'Проверяет, что каждый канал — целое число от 0 до 255.',
  'Moves each channel toward 255 by `percent` (0–100); the colour a hex or as `parseColor` reads it.':
    'Сдвигает каждый канал к 255 на `percent` (0–100); цвет — hex или в виде, который читает `parseColor`.',
  'The colour `weight` of the way from `from` to `to` (0 gives `from`, 1 gives `to`), as `#rrggbb`; either colour a hex or as `parseColor` reads it.':
    'Цвет на доле `weight` пути от `from` к `to` (0 даёт `from`, 1 — `to`) в виде `#rrggbb`; каждый из цветов — hex или в виде, который читает `parseColor`.',
  'Reads `#rgb`, `#rrggbb`, and `rgb()`/`rgba()` in either syntax (commas, or spaces with `/ alpha`), as `getComputedStyle` gives a colour set in hex, `rgb()` or by name. The alpha is dropped and a fractional channel rounded; anything else, a name or `oklch()` included, throws.':
    'Читает `#rgb`, `#rrggbb` и `rgb()`/`rgba()` в обоих синтаксисах (через запятые или через пробелы с `/ alpha`) — так `getComputedStyle` отдаёт цвет, заданный в hex, `rgb()` или по имени. Альфа-канал отбрасывается, дробный канал округляется; на всё остальное, включая имя цвета и `oklch()`, выбрасывает ошибку.',
  'A random `#rrggbb`; pass a seeded `random` (values in [0, 1)) for a colour that repeats.':
    'Случайный `#rrggbb`; передайте `random` с seed (значения в [0, 1)), чтобы цвет повторялся.',
  'Lowercase `#rrggbb`, each channel rounded; throws unless each channel is a number from 0 to 255.':
    '`#rrggbb` в нижнем регистре, каждый канал округляется; выбрасывает ошибку, если какой-то канал — не число от 0 до 255.',
  'Hue in degrees, saturation and lightness in percent, rounded.':
    'Тон в градусах, насыщенность и светлота в процентах, с округлением.',
  'The colour with `alpha` (0–1) as `rgb(r g b / alpha)`, for a canvas stroke or shadow; the colour a hex or as `parseColor` reads it.':
    'Цвет с `alpha` (0–1) в виде `rgb(r g b / alpha)` — для обводки или тени на canvas; цвет — hex или в виде, который читает `parseColor`.',
  // @reely/strings
  "Capitalizes each word, `don't` being one; with `allWords` false, only the first letter, lowercasing the rest.":
    "Делает заглавной первую букву каждого слова (`don't` — одно слово); при `allWords`, равном false, — только первую букву строки, а остальные делает строчными.",
  "Picks the form of a word for a count by the plural rules of `locale` (one, few, many…); the runtime's own locale when none is given.":
    'Выбирает форму слова для числа по правилам множественного числа локали `locale` (one, few, many…); если локаль не задана — по локали самой среды.',
  'A lowercase, hyphen-separated form of `text` for a URL or a file name. Letters of every script stay, with the signs they are written with; a Latin letter loses its accent (`Café` → `cafe`, `Łódź` → `lodz`); what is not a letter, a digit, a space, `_` or `-` goes.':
    'Форма `text` в нижнем регистре с дефисами — для URL или имени файла. Буквы любой письменности сохраняются вместе со своими знаками; латинская буква теряет акцент (`Café` → `cafe`, `Łódź` → `lodz`); всё, что не буква, цифра, пробел, `_` или `-`, убирается.',
  'The forms of a word by count; `other` is the one used where a form is not given.':
    'Формы слова по числу; `other` используется там, где нужная форма не задана.',
};
