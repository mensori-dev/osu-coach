/**
 * English for the shell: titlebar, app-level messages and theme names.
 * Keys are the exact Russian strings used as source text.
 */
export const enCore: Record<string, string> = {
  // Titlebar
  Лайв: 'Live',
  Разборы: 'Plays',
  План: 'Plan',
  Прогресс: 'Progress',
  Карты: 'Maps',
  Профиль: 'Profile',
  Настройки: 'Settings',
  'демо-режим': 'demo mode',
  'tosu на связи': 'tosu connected',
  'tosu выключен': 'tosu offline',
  'как пользоваться': 'how to use',
  'Выключить демо-режим': 'Turn demo mode off',
  'Включить демо-режим': 'Turn demo mode on',
  Свернуть: 'Minimize',
  'Выйти из полного экрана': 'Exit fullscreen',
  'На весь экран': 'Fullscreen',
  'Вернуть окно': 'Restore window',
  Развернуть: 'Maximize',
  Закрыть: 'Close',

  // App
  'Читаю данные…': 'Reading data…',
  'тема «{name}»': 'theme “{name}”',
  'обложки пока нет': 'no cover yet',
  'обложка текущей карты (tosu)': 'cover of the current map (tosu)',
  'обложка карты (CDN)': 'map cover (CDN)',

  // Settings: language card
  Язык: 'Language',
  'Интерфейс переключается сразу, выбор сохраняется. Названия карт, ники и пути не переводятся.':
    'The interface switches at once and the choice is saved. Map titles, nicknames and paths are not translated.',

  // Theme names
  обложка: 'cover',
  роза: 'rose',
  неон: 'neon',
  закат: 'sunset',
  ночь: 'night',
  'цвета текущей карты': 'colours of the current map',
  'тёплый розовый': 'warm pink',
  'мятный и голубой': 'mint and sky blue',
  'оранжевый и розовый': 'orange and pink',
  'индиго и фиолет': 'indigo and violet',

  // Greeting
  брат: 'mate',
  'Привет, {who}': 'Hi, {who}',
  'О, {who}': 'Oh, {who}',
  'Здорово, {who}': 'Hey, {who}',
  'Йо, {who}': 'Yo, {who}',
  'Снова ты, {who}': 'You again, {who}',
  'На связи, {who}': 'Back at it, {who}',
  'Хэй, {who}': 'Hey, {who}',
  'держишь {acc}% за последние дни': 'holding {acc}% over the last few days',
  'сейчас #{rank} в мире': '#{rank} in the world',
  '{pp} pp в кармане': '{pp} pp in the bag',
  '{plays} {word} уже разобрано': '{plays} {word} analysed',
  плей: 'play',
  плеев: 'plays',
  'сегодня {daypart} — самое время для пары карт': 'it is {daypart}, a good time for a couple of maps',
  утро: 'morning',
  день: 'daytime',
  вечер: 'evening',
  '{timeWord} osu! заходит особенно': 'osu! hits different {timeWord}',
  ночью: 'at night',
  'с утра': 'in the morning',
  днём: 'in the afternoon',
  вечером: 'in the evening',

  // Warm-up
  разогрев: 'warm-up',
  'держи 97%+, тут важна чистота': 'hold 97%+, clean is what matters',
  'в форме': 'in shape',
  'ровно, без погони за рекордом': 'steady, no record chasing',
  'на выносливость': 'for stamina',
  'точность можно отпустить': 'accuracy can slide',

  // Share card
  'osu! coach · забег': 'osu! coach · run',
  'без ИИ, только твои цифры': 'no AI, just your own numbers',
  'этапов закрыто': 'stages cleared',
  'средняя точность': 'average accuracy',
  'прибавка к первой': 'gain over first',
  'сильнейшая карта': 'strongest map',
  'промахов за забег': 'misses in the run',
  попыток: 'attempts',
  времени: 'time',
  'osu! coach — забег {done}/{total}': 'osu! coach — run {done}/{total}',
  '{acc}% средняя точность · {misses} {missWord} · {attempts} {attWord}':
    '{acc}% average accuracy · {misses} {missWord} · {attempts} {attWord}',
  'п.п.': 'pp',

  // Tips
  'Комбо — следствие ритма, а не наоборот.': 'Combo follows the rhythm, not the other way round.',
  'Разминка: две карты ниже комфорта, одна на комфорте.': 'Warm-up: two maps below your comfort, one at it.',
  'Промах стоит дороже сотки: чистота важнее скорости.': 'A miss costs more than a 100: clean beats fast.',
  'Три подхода к одной карте полезнее трёх новых.': 'Three runs on one map beat three new maps.',
  'Усталость видно по цифрам, а не по ощущениям.': 'Fatigue shows in numbers, not in how you feel.',
  'Слушай трек, а не счётчик комбо.': 'Listen to the track, not the combo counter.',
  'Длинная карта в конце сессии учит выносливости.': 'A long map at the end of a session teaches stamina.',
  'Комбо — не цель': 'Combo is not the goal',
  'Смотри на круги и на ритм. Комбо само догонит: стоит начать следить за счётчиком, и рука начинает спешить.':
    'Watch the circles and the rhythm. Combo catches up on its own: the moment you start watching the counter, your hand starts rushing.',
  'Ритм слышно, а не видно': 'Rhythm is heard, not seen',
  'В наушниках 300 ставятся по кликам, а не по пикселям. Если ловишь себя на «поздно» — слушай трек, а не круги.':
    'With headphones, 300s land on clicks, not pixels. If you keep catching yourself late, listen to the track, not the circles.',
  'Разминка не для галочки': 'Warm-up is not a checkbox',
  'Две карты ниже комфорта и одна на комфорте. Руки просыпаются минуте на пятой, рекорды до этого — лотерея.':
    'Two maps below your comfort and one at it. Your hands wake up around minute five; records before that are a lottery.',
  'Усталость видно по цифрам': 'Fatigue shows in the numbers',
  'Если три плея подряд ниже обычного, дело не в карте. Закрой osu! на десять минут: точность вернётся быстрее, чем от ещё одной попытки.':
    'If three plays in a row are below your usual, it is not the map. Close osu! for ten minutes: accuracy comes back faster than from one more attempt.',
  'Одна карта, три подхода': 'One map, three runs',
  'Три прохода по одной карте дают больше, чем три новые за тот же час. Новое тренирует чтение, повторное — чистоту.':
    'Three passes on one map give more than three new ones in the same hour. New maps train reading, repeats train cleanliness.',
  'Хват слишком крепкий': 'Your grip is too tight',
  'Локоть на столе, запястье свободно. Если предплечье устало раньше, чем прошла сессия, ты держишь мышь сильнее, чем нужно.':
    'Elbow on the table, wrist loose. If your forearm tires before the session ends, you are holding the mouse harder than you need to.',
  'Промахи дороже соток': 'Misses cost more than 100s',
  '{rate}% нот уходят в мисс. На разминке играй на 0.9x и не гонись за комбо: три чистых прохода дают больше, чем один рекорд с промахом.':
    "{rate}% of notes end up as misses. Warm up at 0.9x and don't chase combo: three clean passes give more than one record with a miss.",
  'Точность скачет': 'Accuracy jumps around',
  'Между лучшим плеем и медианой {gap} п.п. Это не потолок, это нервы. Сыграй одну карту три раза подряд и держи ровно, а не на рекорд.':
    'Your best play and your median are {gap} pp apart. That is not a ceiling, that is nerves. Play one map three times in a row and hold it steady instead of going for a record.',
  'к разборам': 'to plays',
  'Между комфортом и потолком пусто': 'Nothing between comfort and ceiling',
  'Комфорт заканчивается на {comfort}★, а дальше сразу {hard}★. Возьми две-три карты ровно в середине, без прыжка через ползвезды.':
    'Comfort ends at {comfort}★ and the next thing you have is {hard}★. Take two or three maps right in the middle, without jumping half a star.',
  'подобрать карты': 'find maps',
  'Длинные карты проседают': 'Long maps fall apart',
  'На картах длиннее {time} точность ниже на {delta} п.п. Одна длинная в конце сессии полезнее пяти коротких.':
    'On maps longer than {time} your accuracy drops by {delta} pp. One long map at the end of a session is worth more than five short ones.',
  'Высокий AR не читается': 'High AR does not read',
  'Выше AR {cut} теряешь {delta} п.п. Добавь в разминку одну карту на AR {next} — глазам нужен запас, а не рывок.':
    'Above AR {cut} you lose {delta} pp. Add one AR {next} map to your warm-up: your eyes need headroom, not a sprint.',
  'На скорости сыпется': 'Speed breaks you',
  'После {bpm} BPM точность падает на {delta} п.п. Потренируй {slow} BPM с запасом: скорость приходит от расслабленной руки, а не от силы.':
    'Past {bpm} BPM your accuracy drops by {delta} pp. Practise {slow} BPM with room to spare: speed comes from a loose hand, not from force.',
  'Комбо рвётся': 'Combo keeps breaking',
  'Без единого промаха проходит {zero}% плеев. Начни сессию с трёх карт, где можешь пройти чисто, и только потом лезь выше.':
    'Only {zero}% of your plays have no misses at all. Start a session with three maps you can clear clean, and only then go higher.',
  'Ты не прыгаешь по картам': "You don't jump between maps",
  'В среднем {plays} {word} на карту. Для чтения это хорошо. Раз в сессию всё равно бери карту, которую видишь впервые.':
    'On average {plays} {word} per map. That is good for reading. Still, once a session take a map you have never seen.',
  'найти новое': 'find something new',
  'Лучший плей': 'Best play',
  '{title} [{diff}] — {acc}%. Загляни в разбор: там видно, на чём именно держится точность.':
    '{title} [{diff}], {acc}%. Open the breakdown: it shows what your accuracy actually rests on.',
  'открыть разбор': 'open breakdown',
  'Цель на сегодня': "Today's target",
  'Средняя точность {acc}%. Держи на комфорте {target}% и не трогай сложность, пока цифра не станет скучной.':
    'Average accuracy is {acc}%. Hold {target}% at your comfort level and leave difficulty alone until that number gets boring.',

  // Opening a map in osu!
  'не вышло: {error}': 'failed: {error}',
  'osu! был закрыт — запустил игру. Ссылку stable не принимает, название карты в буфере: вставь в поиск (Ctrl+V).':
    'osu! was closed, so I started it. Stable does not accept the link; the map name is in your clipboard: paste it into search (Ctrl+V).',
  'osu! закрыт, и запустить не вышло. Открой игру вручную.':
    'osu! is closed and would not start. Open the game by hand.',
  'osu! впереди, но ссылку он проигнорировал. Название карты уже в буфере — вставь в поиск (Ctrl+V).':
    'osu! is in front, but it ignored the link. The map name is already in your clipboard: paste it into search (Ctrl+V).',
  'osu! впереди, но ссылку он проигнорировал. Найди карту в song select вручную.':
    'osu! is in front, but it ignored the link. Find the map in song select by hand.',
  'Ссылку отправил, но tosu не подключён — проверить не могу. Включи tosu, если карта не открылась.':
    'Link sent, but tosu is not connected, so I cannot check. Start tosu if the map did not open.',
  'не вышло открыть карту в osu!': 'could not open the map in osu!',

  // Tip card
  совет: 'tip',
  другой: 'another',
  'Показать другой совет': 'Show another tip',

  // Bug report body
  версия: 'version',
  платформа: 'platform',
  экран: 'screen',
  тема: 'theme',
  язык: 'language',
  подключён: 'connected',
  выключен: 'off',
  'ключи osu! API': 'osu! API keys',
  заданы: 'set',
  нет: 'no',
  база: 'database',
  '{maps} карт · {plays} скоров · {unique} уникальных · комфорт {comfort}★':
    '{maps} maps · {plays} scores · {unique} unique · comfort {comfort}★',
  'ошибка скана': 'scan error',
  'ошибка osu! API': 'osu! API error',
  '### Что случилось': '### What happened',
  '<!-- пара предложений: что делал, что ожидал и что получилось -->':
    '<!-- a couple of sentences: what you did, what you expected, what happened -->',
  '### Шаги': '### Steps',
  '### Сводка приложения': '### App summary',
  '### Скриншот или запись': '### Screenshot or recording',
  '<!-- можно перетащить сюда картинку; профиль и секреты прикладывать не нужно -->':
    '<!-- drag an image here; no profile export or secrets needed -->',
  '_Сводка собрана приложением. Ник, пути и ключи в неё не попадают._':
    '_The summary is collected by the app. No nickname, paths or keys are included._',
};
