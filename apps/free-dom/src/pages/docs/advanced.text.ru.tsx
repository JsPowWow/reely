import { packageHref, sitePaths } from '../../site/site.paths';
import { Contents } from './advanced.contents';
import { Code, DocLink } from './docs.live';
import {
  batchSource,
  cycleSource,
  errorsSource,
  granularitySource,
  nodesSource,
  ownerSource,
  persistedSource,
  searchSource,
  selfWriteSource,
  untrackedSource,
  widgetSource,
} from './docs.snippets';

import type { AdvancedExamples } from './advanced.examples';
import type { AdvancedId } from './advanced.outline';
import type { DocsText } from './docs.text';

const titles: Readonly<Record<AdvancedId, string>> = {
  'how-it-runs': 'Как всё выполняется',
  'effects-and-batch': 'Запись сразу запускает эффекты',
  tracking: 'Отслеживается только прочитанное',
  'signal-granularity': 'Отдельный сигнал на то, что меняется отдельно',
  order: 'В каком порядке идут эффекты',
  'self-referencing': 'Эффект пишет в то, что читает',
  errors: 'Ошибки',
  cycles: 'Циклы',
  owner: 'Владелец и память',
  'what-an-owner-releases': 'Что освобождает владелец',
  'releasing-bindings': 'Узел, созданный вручную, остаётся подписанным',
  untracked: 'Прочитать без подписки',
  'signal-dom-node': 'Храните в сигналах данные, а не DOM-узлы',
  limitations: 'Ограничения и подводные камни',
  'not-there': 'Чего нет в dommy',
  values: 'Значения и элементы',
  lifetime: 'Ветки, списки и время жизни',
  recipes: 'Рецепты',
  'lifecycle-hooks': 'Фокус на поле, которое уже на странице',
  'host-page': 'Виджет на чужой странице',
  'game-loop': 'Игровой цикл на canvas',
  saving: 'Сохранить состояние между перезагрузками',
  search: 'Поиск по мере ввода',
  'custom-elements': 'Свой HTML-элемент',
  accessible: 'Доступность по умолчанию',
};

export const advancedTextRu: DocsText['topics']['advanced'] = {
  title: 'Продвинутые темы',
  lead: 'Когда выполняются эффекты, что освобождает память, где код только выглядит правильным и как решить частые задачи: виджет на чужой странице, игровой цикл, сохранение и поиск по мере ввода.',
  Details: ({ hud, leak, pauseMenu, canvasRace, starRating, crewList }: AdvancedExamples): Node => (
    <>
      <Contents label='На этой странице' titles={titles} />

      <h2 id='how-it-runs'>{titles['how-it-runs']}</h2>
      <p>Здесь о том, когда ваш код запускается снова, в каком порядке и что будет, если он бросит исключение.</p>

      <h3 id='effects-and-batch'>{titles['effects-and-batch']}</h3>
      <p>
        Эффект выполняется прямо во время записи, которая изменила прочитанное им, поэтому вне эффекта и{' '}
        <code>batch</code> на следующей строке результат уже готов. С привязками так же: сразу после присваивания DOM
        уже обновлён. <code>batch</code> придерживает эффекты, пока не сделаны все записи, и запускает каждый один раз с
        итоговыми значениями. Он действует только на записи, сделанные до возврата из его функции: после{' '}
        <code>await</code> он уже не работает. Подробнее — <DocLink slug='batch'>Пакетная запись: batch</DocLink>.
      </p>
      <Code caption='cart.ts' source={batchSource} />

      <h3 id='tracking'>{titles.tracking}</h3>
      <p>
        <code>computed</code>, <code>effect</code> и привязанная функция запоминают, какие сигналы прочитали в последний
        раз, и повторно запускаются только из-за них. Сигнал из ветки, в которую код не зашёл, не считается.
      </p>
      <p>
        Попробуйте: на экране здоровье. Нажмите «Выстрелить»: патронов стало меньше, а «Пересчётов» не изменилось.
        Переключите вид, и теперь выстрел считается.
      </p>
      {hud}

      <h3 id='signal-granularity'>{titles['signal-granularity']}</h3>
      <p>
        Новое значение перезапускает всё, что читало сигнал. Поэтому тому, что меняется само по себе, дайте отдельный
        сигнал. Если объект всё же лежит в одном сигнале, читайте поле через <code>computed</code>: он передаёт
        изменение дальше, только когда изменился его результат.
      </p>
      <Code caption='tasks.ts' source={granularitySource} />

      <h3 id='order'>{titles.order}</h3>
      <ul>
        <li>
          Эффекты выполняются в том порядке, в каком они подписались на изменившийся сигнал. Обычно это порядок, в
          котором вы их создали.
        </li>
        <li>
          После <code>batch</code> они идут в порядке его записей.
        </li>
        <li>
          Если эффект что-то записал, зависящие от этого эффекты выполнятся после него, а не в середине. Эффект, который
          уже ждёт своей очереди, выполнится один раз с последними значениями.
        </li>
      </ul>

      <h3 id='self-referencing'>{titles['self-referencing']}</h3>
      <p>
        Собственная запись не перезапускает эффект, поэтому читать и писать один сигнал можно: зацикливания не будет.
        Запись извне эффект по-прежнему запускает, а это и нужно, чтобы держать значение в границах. Но поправка
        происходит после записи: эффект, подписавшийся раньше, или чтение внутри того же <code>batch</code> ещё увидят
        130. Если этого нельзя допустить, ограничивайте там, где пишете.
      </p>
      <Code caption='health.ts' source={selfWriteSource} />
      <p>
        Это один шаг на каждую запись извне, а не повторение до конечного значения. Если в эффекте стоит{' '}
        <code>if (x.value {'<'} 10) x.value++</code>, а <code>x</code> был 0, он станет 1, а не 10. С{' '}
        <code>computed</code> так же: эффект читает его и пишет в сигнал, от которого этот <code>computed</code>{' '}
        зависит, но сам остаётся со старым значением до следующей записи извне. Если значение просто следует из других,
        вычисляйте его в <code>computed</code>, а не записывайте.
      </p>

      <h3 id='errors'>{titles.errors}</h3>
      <p>
        Разметка строится один раз. Если при построении что-то бросило исключение, <code>mount</code> бросит его и
        ничего не добавит на страницу. Позже привязки и эффекты выполняются внутри записи, которая их запустила, поэтому
        исключение получает эта запись.
      </p>
      <ul>
        <li>Остальные эффекты этой записи всё равно выполнятся. Записанное значение остаётся: запись не отменяется.</li>
        <li>
          Первую ошибку бросает сама запись. Каждая следующая уходит в <code>reportError</code> как необработанная, так
          что ни одна не теряется.
        </li>
        <li>
          Эффект остаётся подписан на то, что успел прочитать до исключения, и выполнится снова при следующем изменении.
          Эффект, упавший в первом запуске, удаляется.
        </li>
        <li>
          На экране: привязка сохраняет прежний текст. Ветка <code>Show</code> остаётся пустой, пока <code>when</code>{' '}
          не станет из истинного ложным или наоборот, ветка <code>Keyed</code> — до следующего значения.{' '}
          <code>For</code>, у которого не построилась новая строка, оставляет прежний список.
        </li>
        <li>
          Границ ошибок (error boundary) нет. Представление для ошибки (<code>catch</code>) есть только у{' '}
          <code>Await</code> и <code>Router</code>: на случай отклонённого промиса или страницы, которая не загрузилась
          или не отрисовалась.
        </li>
        <li>
          Эффект, который возвращает функцию, не пройдёт проверку типов: такая очистка никогда бы не выполнилась.
          Регистрируйте её через <code>onCleanup</code>.
        </li>
      </ul>
      <Code caption='speed.ts' source={errorsSource} />

      <h3 id='cycles'>{titles.cycles}</h3>
      <p>
        Два эффекта, которые пишут в то, что читает другой, крутились бы вечно. После 100 кругов запись, с которой всё
        началось, бросает <code>a cycle of effects</code>. Ничего не откатывается: в сигналах остаются последние
        значения, ожидающие запуски отбрасываются, а эффекты остаются подписаны, поэтому следующая запись всё повторит.
        Не ловите эту ошибку, а уберите цикл: один сигнал — источник, остальное вычисляется через <code>computed</code>.{' '}
        <code>computed</code>, который читает сам себя, бросает <code>a cycle of computeds</code>.
      </p>
      <Code caption='score.ts' source={cycleSource} />

      <h2 id='owner'>{titles.owner}</h2>
      <p>
        Здесь о том, что и когда перестаёт слушать изменения, чтобы убранный интерфейс не тратил ни память, ни время.
      </p>

      <h3 id='what-an-owner-releases'>{titles['what-an-owner-releases']}</h3>
      <p>
        Владелец (owner) — это список того, что потом нужно отменить: эффекты и привязки, созданные, пока он был
        текущим, и функции из <code>onCleanup</code>. Свой владелец есть у каждого <code>mount</code>, у каждой ветки{' '}
        <code>Show</code>, <code>Keyed</code>, <code>For</code> и <code>Await</code> и у каждого запуска эффекта. Когда
        его освобождают, весь список отменяется. Сами сигналы освобождать не надо: когда на сигнал никто не ссылается,
        его уберёт сборщик мусора, как любой объект. Подробнее —{' '}
        <DocLink slug='lifecycle'>Монтирование и очистка</DocLink>.
      </p>
      <Code caption='scoreboard.tsx' source={ownerSource} />

      <h3 id='releasing-bindings'>{titles['releasing-bindings']}</h3>
      <p>
        Если убрать узел со страницы, он не отпишется: отписывает только владелец. У узла, который вы сами создали в
        обработчике клика и вставили вручную, владельца нет, и он обновляется, пока жив сигнал.
      </p>
      <p>
        Попробуйте: нажмите «Переключить через Show» два раза, и счётчик снова ноль. Потом несколько раз нажмите
        «Переключить вручную»: он растёт с каждым новым узлом, даже если тот уже убрали.
      </p>
      {leak}
      <p>
        Как чинить: пусть узел строит владелец. Переключайте узлы через <code>Show</code>, <code>Keyed</code> или{' '}
        <code>For</code>. Для разовой вставки вызовите <code>mount(list, () =&gt; …)</code> и сохраните функцию
        освобождения. Узел, который живёт на уровне модуля, создавайте внутри <code>withOwner(fn)</code>. Чтобы найти
        такие узлы, <code className='wraps'>{'defineDommyConfig({ useLogger: true, logger, warnUnowned: true })'}</code>{' '}
        предупредит о первой привязке, созданной без владельца.
      </p>

      <h3 id='untracked'>{titles.untracked}</h3>
      <p>
        Чтение сигнала внутри эффекта подписывает на него. Если значение нужно сейчас, а перезапускаться из-за него не
        надо, читайте через <code>untracked</code> или <code>peek()</code>.
      </p>
      <Code caption='laps.ts' source={untrackedSource} />

      <h3 id='signal-dom-node'>{titles['signal-dom-node']}</h3>
      <p>
        Узел может стоять только в одном месте, а привязанный дочерний элемент — это текст. Поэтому сигнал с узлами в
        качестве дочернего элемента не пройдёт проверку типов (в обычном JavaScript он покажется текстом, и логгер
        предупредит). То же с функцией, которая возвращает список узлов: берите <code>For</code>. В сигнале храните
        данные, а узлы пусть строят компоненты <code>Show</code>, <code>Keyed</code> и <code>For</code>.
      </p>
      <Code caption='price.tsx' source={nodesSource} />
      <p>
        Целая игра по этим правилам, с таймерами, которые останавливаются вместе с интерфейсом, разобрана в статье{' '}
        <a href={sitePaths.memory}>про игру «Память»</a>.
      </p>

      <h2 id='limitations'>{titles.limitations}</h2>
      <p>Чего в dommy нет и какой код только выглядит правильным: что вы увидите, почему и что делать.</p>

      <h3 id='not-there'>{titles['not-there']}</h3>
      <ul>
        <li>
          <strong>Страница пуста, пока не выполнится скрипт.</strong> Серверного рендеринга и гидратации нет.{' '}
          <a href={`${sitePaths.dommy}#status`}>Что такое dommy и чего в нём пока нет</a>.
        </li>
        <li>
          <strong>Пока нет devtools и библиотеки компонентов,</strong> а в версиях 0.x минорный выпуск может изменить
          API, поэтому зафиксируйте версию.{' '}
          <a href={`${sitePaths.dommy}#status`}>Что такое dommy и чего в нём пока нет</a>.
        </li>
        <li>
          <strong>Ошибка в привязке вылетает там, где вы меняете сигнал.</strong> Границ ошибок нет: кроме{' '}
          <code>catch</code> у <code>Await</code> и <code>Router</code>, ловите ошибку там, где пишете.{' '}
          <DocLink slug='advanced' at='errors'>
            {titles.errors}
          </DocLink>
          .
        </li>
        <li>
          <strong>Нет контекста и стора.</strong> Импортируйте сигнал из модуля или передайте пропсом, отдельный на
          каждое изменяемое значение.{' '}
          <DocLink slug='advanced' at='signal-granularity'>
            {titles['signal-granularity']}
          </DocLink>
          .
        </li>
        <li>
          <strong>Нет компонента для порталов.</strong> Чтобы отрисовать в другом родителе, напишите в компоненте{' '}
          <code>onCleanup(mount(layer, view))</code>: всё уберётся вместе с ним.{' '}
          <DocLink slug='lifecycle'>Монтирование и очистка</DocLink>.
        </li>
        <li>
          <strong>Нужны свежие компилятор и браузер.</strong> Для проверки типов — TypeScript 5.4 или новее, для запуска
          — <code>AbortSignal.any</code>: Chrome и Edge 116, Firefox 124, Safari 17.4 или новее.{' '}
          <DocLink slug='getting-started' at='set-up-jsx'>
            Настройка JSX
          </DocLink>
          .
        </li>
      </ul>

      <h3 id='values'>{titles.values}</h3>
      <ul>
        <li>
          <strong>Текст не обновляется.</strong> Компонент выполняется один раз, поэтому <code>{'{count.value}'}</code>{' '}
          и шаблонная строка читаются однажды. Передайте сам сигнал или функцию.{' '}
          <DocLink slug='bindings'>Привязки</DocLink>.
        </li>
        <li>
          <strong>Добавление в список ничего не меняет на экране.</strong> <code>todos.value.push(todo)</code> никого не
          оповещает, а запись того же массива не считается изменением. Записывайте новый массив.{' '}
          <DocLink slug='signals'>Сигналы</DocLink>.
        </li>
        <li>
          <strong>Эффект срабатывает несколько раз на одно действие.</strong> Каждая запись запускает его. Оберните
          записи в <code>batch</code>; после <code>await</code> нужен свой <code>batch</code>.{' '}
          <DocLink slug='batch'>Пакетная запись: batch</DocLink>.
        </li>
        <li>
          <strong>Очищенное числовое поле становится нулём.</strong> <code>Number('')</code> равно 0, и привязка пишет
          его обратно. Храните в сигнале набранный текст, а число вычисляйте через <code>computed</code>.{' '}
          <DocLink slug='bindings'>Привязки</DocLink>.
        </li>
        <li>
          <strong>Вместо узла из сигнала виден текст или пустое место.</strong> Привязанный дочерний элемент — это
          текст. Храните данные и пользуйтесь <code>Show</code>.{' '}
          <DocLink slug='advanced' at='signal-dom-node'>
            {titles['signal-dom-node']}
          </DocLink>
          .
        </li>
        <li>
          <strong>JSX-элемент не присваивается переменной нужного типа.</strong> Любое JSX-выражение имеет тип{' '}
          <code>Node</code>. Нужен <code>HTMLInputElement</code> — берите его у функции тега или через{' '}
          <code>elementRef</code>.{' '}
          <DocLink slug='elements' at='factories-or-jsx'>
            Фабрики или JSX
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>class</code> или <code>for</code> — ошибка типов.
          </strong>{' '}
          Пропсы называются как в DOM: <code>className</code>, <code>htmlFor</code>. <code>onChange</code> — это событие{' '}
          <code>change</code>, а на каждое нажатие клавиши нужен <code>onInput</code>.{' '}
          <DocLink slug='elements' at='dom-names'>
            Пропсы называются как в DOM
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>innerHTML</code> и <code>srcObject</code> не принимаются как пропсы.
          </strong>{' '}
          Пропсы задают только атрибуты и состояние вроде <code>value</code> и <code>checked</code>. Всё остальное
          задавайте через <code>elementRef</code>.{' '}
          <DocLink slug='elements' at='attributes-vs-properties'>
            Атрибуты и свойства
          </DocLink>
          .
        </li>
        <li>
          <strong>Обработчик своего события не вызывается.</strong> <code>onRatingChange</code> слушает{' '}
          <code>ratingchange</code>. Пишите <code>on:rating-change</code>.{' '}
          <DocLink slug='advanced' at='custom-elements'>
            {titles['custom-elements']}
          </DocLink>
          .
        </li>
        <li>
          <strong>Ссылка от пользователя выполняет скрипт.</strong> URL записываются как есть, <code>javascript:</code>{' '}
          тоже. Сначала проверьте протокол.{' '}
          <DocLink slug='elements' at='text-stays-text'>
            Текст остаётся текстом
          </DocLink>
          .
        </li>
      </ul>

      <h3 id='lifetime'>{titles.lifetime}</h3>
      <ul>
        <li>
          <strong>
            <code>For</code> не принимает ваш массив.
          </strong>{' '}
          Ему нужен сигнал или геттер, чтобы следить за изменениями; в чистом JavaScript массив отрисуется один раз, с
          предупреждением. И ключи должны различаться: второй элемент с тем же ключом не получит строки.{' '}
          <DocLink slug='lists' at='keys-and-items'>
            Ключи и элементы
          </DocLink>
          .
        </li>
        <li>
          <strong>Строка списка показывает старые данные.</strong> Строка строится один раз на ключ, и вычисленное при
          построении не меняется. Читайте элемент через переданный геттер.{' '}
          <DocLink slug='lists' at='new-object-same-key'>
            Новый объект под тем же ключом
          </DocLink>
          .
        </li>
        <li>
          <strong>
            Ветка <code>Show</code> сохраняет старое состояние.
          </strong>{' '}
          Она переключается, только когда <code>when</code> меняет истинность. Если для каждого значения нужно новое
          состояние, берите <code>Keyed</code>.{' '}
          <DocLink slug='conditions' at='new-branch'>
            Новая ветка для нового значения
          </DocLink>
          .
        </li>
        <li>
          <strong>Скрытое всё равно работает.</strong> Обычный дочерний элемент <code>Show</code> строится, даже пока
          скрыт. Передайте функцию, чтобы он строился только при показе.{' '}
          <DocLink slug='conditions' at='plain-child-or-function'>
            Обычный узел или функция
          </DocLink>
          .
        </li>
        <li>
          <strong>Старый запрос не отменяется.</strong> <code>Await</code> покажет только последний промис, но
          устаревший запрос продолжит выполняться. Отмените его в <code>onCleanup</code> внутри геттера.{' '}
          <DocLink slug='async' at='latest-promise'>
            Только последний промис
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>Await</code> не перезагружается при изменении сигнала.
          </strong>{' '}
          Геттер отслеживает только то, что прочитал до первого <code>await</code>. Прочитайте сигнал раньше.{' '}
          <DocLink slug='async' at='resource-getter'>
            Ресурс из геттера
          </DocLink>
          .
        </li>
        <li>
          <strong>Набранный текст пропадает при перезагрузке данных.</strong> Следующий результат строится заново, а{' '}
          <code>{'reload="keep"'}</code> лишь оставляет старый на время загрузки. Держите введённое в сигнале снаружи.{' '}
          <DocLink slug='async'>Асинхронность</DocLink>.
        </li>
        <li>
          <strong>Эффект срабатывает только один раз и не доводит значение до цели.</strong> Собственные записи его не
          перезапускают, записи из других мест — перезапускают.{' '}
          <DocLink slug='advanced' at='self-referencing'>
            {titles['self-referencing']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            Ошибка <code>a cycle of effects</code>.
          </strong>{' '}
          Два эффекта запускают друг друга. Одно из значений вычисляйте через <code>computed</code>.{' '}
          <DocLink slug='advanced' at='cycles'>
            {titles.cycles}
          </DocLink>
          .
        </li>
        <li>
          <strong>Убранные узлы продолжают обновляться.</strong> Привязку или эффект без владельца никто не освободит, а{' '}
          <code>onCleanup</code> там не выполнится. <code>warnUnowned</code> предупреждает только о привязках.{' '}
          <DocLink slug='advanced' at='releasing-bindings'>
            {titles['releasing-bindings']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            Виджет, очищенный через <code>innerHTML = ''</code>, остаётся подписан.
          </strong>{' '}
          Отписывает только функция освобождения.{' '}
          <DocLink slug='advanced' at='host-page'>
            {titles['host-page']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>focus()</code> в компоненте ничего не делает.
          </strong>{' '}
          Хука монтирования нет, а компонент выполняется, когда его узлы ещё не в документе.{' '}
          <DocLink slug='advanced' at='lifecycle-hooks'>
            {titles['lifecycle-hooks']}
          </DocLink>
          .
        </li>
        <li>
          <strong>Ссылка перезагружает всю страницу.</strong> Роутер перехватывает только обычный клик по ссылке того же
          источника без <code>target</code>, <code>download</code> и <code>{'rel="external"'}</code>.{' '}
          <DocLink slug='routing' at='the-router'>
            Роутер
          </DocLink>
          .
        </li>
        <li>
          <strong>Маршруты не находятся в подпапке.</strong> Настройки базового пути нет: впишите папку прямо в шаблоны.{' '}
          <DocLink slug='routing' at='patterns'>
            Шаблоны и параметры
          </DocLink>
          .
        </li>
      </ul>

      <h2 id='recipes'>{titles.recipes}</h2>
      <p>Короткие ответы на задачи из настоящих приложений: копируйте и переделывайте.</p>

      <h3 id='lifecycle-hooks'>{titles['lifecycle-hooks']}</h3>
      <p>
        Компонент выполняется раньше, чем его узлы попадают в документ. <code>later(0, fn)</code> из{' '}
        <code>@reely/dommy-kit</code> выполнит <code>fn</code> сразу после этого и отменится, если интерфейс уберут
        раньше. Так ставят фокус на поле или измеряют узел. Обратная сторона — <code>onCleanup</code>.
      </p>
      <p>Попробуйте: нажмите «Пауза». Фокус уже на «Продолжить», и Enter вернёт игру.</p>
      {pauseMenu}

      <h3 id='host-page'>{titles['host-page']}</h3>
      <p>
        Чтобы вставить интерфейс в страницу, которой вы не управляете, оберните его в свой элемент (custom element).
        Браузер сообщит ему, когда страница его удалит, даже через <code>innerHTML = ''</code>, и он всё освободит.
        Shadow DOM не пропускает селекторы страницы внутрь, а ваш <code>{'<style>'}</code> не выпускает наружу.
        Наследуемые стили, например шрифт и цвет, всё же проходят; их сбрасывает <code>:host {'{ all: initial }'}</code>
        . Без своего элемента сохраните функцию, которую вернул <code>mount</code>, и вызовите её перед очисткой
        контейнера. В примере все экземпляры показывают один сигнал; свои данные каждому передавайте через атрибуты. При
        переносе элемента интерфейс освобождается и строится заново, поэтому то, что должно сохраниться, держите вне
        его.
      </p>
      <Code caption='visitor.count.tsx' source={widgetSource} />

      <h3 id='game-loop'>{titles['game-loop']}</h3>
      <p>
        Держите состояние игры в сигналах, рисуйте его в эффекте, двигайте в <code>requestAnimationFrame</code> и
        отменяйте кадр в <code>onCleanup</code>. Чтобы canvas оставался чётким на любом экране, возьмите{' '}
        <code>canvasFit</code> из <a href={packageHref('dommy-kit')}>@reely/dommy-kit</a>.
      </p>
      <p>
        Попробуйте: нажмите «Старт» и дождитесь круга. Холст перерисовывается каждый кадр, а в страницу пишется, только
        когда меняется номер круга. «Стоп» убирает трассу вместе с циклом.
      </p>
      {canvasRace}

      <h3 id='saving'>{titles.saving}</h3>
      <p>
        <code>persisted</code> из <code>@reely/dommy-kit</code> — это сигнал, который хранится в{' '}
        <code>localStorage</code>. Если хранилище переполнено или закрыто, значение остаётся в памяти, а{' '}
        <code>onSaveError</code> узнаёт об ошибке. JSON не восстанавливает сигналы: сохраняйте простые значения,
        например <code>done: true</code>, а при загрузке создавайте сигналы заново. Как сделать то же своими руками — в{' '}
        <DocLink slug='first-app' at='saving'>
          списке дел
        </DocLink>
        .
      </p>
      <Code caption='cart.ts' source={persistedSource} />

      <h3 id='search'>{titles.search}</h3>
      <p>
        Дождитесь, пока человек перестанет печатать, потом загружайте и отменяйте устаревший запрос. <code>later</code>{' '}
        внутри эффекта — это debounce для сигнала. Чтобы слова остались в адресе:{' '}
        <DocLink slug='routing' at='url-search'>
          Маршруты
        </DocLink>
        .
      </p>
      <Code caption='search.tsx' source={searchSource} />

      <h3 id='custom-elements'>{titles['custom-elements']}</h3>
      <p>
        Объявите тег в <code>HTMLElementTagNameMap</code>, а его событие в <code>HTMLElementEventMap</code>, и JSX будет
        знать типы обоих. Строковый или числовой проп становится атрибутом, так что элемент его отслеживает. Для своего
        события пишите <code>on:</code> и его точное имя.
      </p>
      <p>
        Попробуйте: нажмите на звезду. Элемент отправит <code>rating-change</code>, сигнал получит число, и вслед за ним
        обновятся атрибут и цифра. Пять добавленных узлов в счётчике — это звёзды, которые элемент вставляет сам.
      </p>
      {starRating}

      <h3 id='accessible'>{titles.accessible}</h3>
      <p>
        Дайте имя каждому полю: оберните его в <code>{'<label>'}</code> (без других элементов, которым нужна подпись)
        или задайте <code>{'aria={{ ariaLabel }}'}</code>, когда видимого текста нет. Placeholder именем не считается.
      </p>
      <p>
        Объявляйте то, что приносит <code>Await</code>: держите вокруг него элемент с <code>role='status'</code>,
        который есть на странице ещё до ответа, а сообщению из <code>catch</code> дайте <code>role='alert'</code>, как в
        прогнозе на странице <DocLink slug='async'>асинхронной загрузки</DocLink>.
      </p>
      <p>
        Сохраняйте фокус, когда строка <code>For</code> исчезает: нажатая кнопка уходит вместе с ней. Возьмите соседнюю
        строку до записи списка, а фокус переведите после: к этому моменту страница уже обновлена.
      </p>
      <p>
        Попробуйте: дойдите клавишей Tab до кнопки «Удалить» и нажмите Enter. Фокус останется в списке, а строка ниже
        скажет, кого убрали.
      </p>
      {crewList}
    </>
  ),
};
