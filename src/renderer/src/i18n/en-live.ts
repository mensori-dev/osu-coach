/**
 * English for the live screen, dashboard, shell overlays and map previews.
 * Keys are the exact Russian strings used as source text.
 */
export const enLive: Record<string, string> = {
  // Live: play screen
  'прогресс карты': 'map progress',
  трек: 'track',
  объектов: 'objects',
  точность: 'accuracy',
  'не считается': 'not counted',
  'карта не ранкнута: pending, loved или graveyard. Играй на точность и комбо — pp тут не дадут.':
    'the map is not ranked: pending, loved or graveyard. Play for accuracy and combo — there is no pp here.',
  'pp сейчас': 'pp now',
  '+{gain} pp, если доиграешь чисто': '+{gain} pp if you finish clean',
  'держишь максимум, не сломай': 'you are at the maximum, do not break it',
  'потенциал FC': 'FC potential',
  'максимум карты': 'map maximum',
  комбо: 'combo',
  'макс {max}': 'max {max}',
  счёт: 'score',
  'нет данных': 'no data',
  'ровно по центру': 'right on centre',
  'жмёшь раньше': 'you hit early',
  'жмёшь позже': 'you hit late',

  // Live: idle screen
  'Демо-режим': 'Demo mode',
  'Клиент на связи': 'Client connected',
  'tosu не найден': 'tosu not found',
  'Так выглядит лайв во время игры. Когда включишь tosu, цифры будут настоящими.':
    'This is what live looks like during a play. Turn on tosu and the numbers become real.',
  'Выбери карту в osu! и нажми играть. Всё появится само.':
    'Pick a map in osu! and press play. Everything appears on its own.',
  'tosu читает состояние osu! и отдаёт его этой проге. Без него живых цифр не будет.':
    'tosu reads the state of osu! and passes it to this app. Without it there are no live numbers.',
  'UAC закрыли, tosu не стартовал.': 'UAC was closed, tosu did not start.',
  'Не нашёл tosu.exe. Укажи путь вручную.': 'Could not find tosu.exe. Set the path manually.',
  'Не получилось запустить tosu.': 'Could not start tosu.',
  'tosu уже работает, подключаюсь.': 'tosu is already running, connecting.',
  'tosu открылся, но ещё не отвечает. Дай ему пару секунд.':
    'tosu opened but is not answering yet. Give it a couple of seconds.',
  'tosu запущен от админа. Жду подключения…': 'tosu started as admin. Waiting for a connection…',
  'Путь сохранён: {path}': 'Path saved: {path}',
  'Запускаю…': 'Starting…',
  'Запустить tosu': 'Start tosu',
  'Указать tosu.exe': 'Choose tosu.exe',
  'Выключить демо': 'Turn demo off',
  'Включить демо': 'Turn demo on',
  'Если tosu ещё нет —': 'If you do not have tosu yet —',
  'скачать с GitHub': 'download it from GitHub',
  ', распаковать куда угодно и нажать «Запустить tosu». Windows спросит UAC — согласись, иначе tosu не увидит osu!.':
    ', unpack it anywhere and press “Start tosu”. Windows will ask for UAC — allow it, otherwise tosu will not see osu!.',
  'Демо не трогает игру и ничего не отправляет на сервер.':
    'Demo does not touch the game and sends nothing to a server.',

  // Live: results screen
  'без pp': 'no pp',
  'открыть разбор': 'open the breakdown',
  'послушать трек': 'play the track',
  'разбор последних игр лежит во вкладке «Разборы». Вернёшься в osu! — этот экран сменится сам.':
    'breakdowns of your recent plays are in the “Plays” tab. Go back to osu! and this screen changes on its own.',

  // Dashboard: hero
  'уровень {level}': 'level {level}',
  '{count} игр': '{count} plays',
  '{time} в игре': '{time} played',
  ранг: 'rank',
  'ср. точность': 'avg accuracy',
  'Не удалось прочитать osu!.db: {error}': 'Could not read osu!.db: {error}',
  'Нет данных. Запусти сканирование в настройках.': 'No data. Run a scan in settings.',
  'что это значит': 'what this means',
  'лучшие плеи': 'best plays',
  'по данным osu! API': 'from the osu! API',
  'пока пусто': 'empty for now',
  обновить: 'update',
  'Нет данных API. Проверь ключи и ник в настройках, потом нажми обновить.':
    'No API data. Check the keys and the nickname in settings, then press update.',
  'Локальные данные не прочитаны. Проверь путь к osu! в настройках.':
    'Local data was not read. Check the osu! path in settings.',

  // Dashboard: insights
  До: 'Up to',
  'типичная точность держится на': 'your usual accuracy holds at',
  '. Это твой текущий потолок.': '. That is your current ceiling.',
  На: 'At',
  'медиана падает до': 'the median drops to',
  '. Вот где уходят pp.': '. That is where the pp goes.',
  из: 'of',
  'плеев — на {stars}★ и выше. Выше потолка ты играешь чаще, чем внутри него.':
    'plays are at {stars}★ and above. You play above your ceiling more often than inside it.',
  'Средняя точность по всем скорам:': 'Average accuracy across all scores:',
  '. До 95% не хватает': '. Short of 95% by',
  '{gap} п.п.': '{gap} pts',
  '. Это уже хорошо.': '. That is already good.',

  // Dashboard: skill profile
  'медиана по {n} плеям': 'median over {n} plays',
  скорость: 'speed',
  'от {bpm} BPM · {n} плеев': 'from {bpm} BPM · {n} plays',
  выносливость: 'stamina',
  'длиннее {time} · {n} плеев': 'longer than {time} · {n} plays',
  '{miss}% нот в мисс': '{miss}% notes missed',
  стабильность: 'consistency',
  'разрыв лучший/медиана {gap} п.п.': 'best/median gap {gap} pts',
  'чтение AR {cut}+': 'AR reading {cut}+',
  '{high}% против {low}% на низком AR': '{high}% against {low}% at low AR',
  'мелкие круги CS {cut}+': 'small circles CS {cut}+',
  '{high}% против {low}% на крупных': '{high}% against {low}% on large ones',
  'высокий BPM': 'high BPM',
  '{high}% на {bpm}+ BPM, {low}% на остальных': '{high}% at {bpm}+ BPM, {low}% on the rest',
  '{high}% на картах длиннее {time}': '{high}% on maps longer than {time}',
  '{a}% плеев с миссами · {b}% нот мимо': '{a}% of plays have misses · {b}% notes missed',
  'профиль навыков': 'skill profile',
  'без ИИ: медианы, разрывы и доля миссов по твоим локальным скорам':
    'no AI: medians, gaps and the miss rate from your local scores',
  'сильно · {label}': 'strong · {label}',
  'слабо · {label}': 'weak · {label}',
  'сильные стороны': 'strengths',
  ровно: 'flat',
  'слабые стороны': 'weaknesses',
  'явных провалов нет': 'no obvious gaps',
  'ни один срез не проседает больше 1 п.п.': 'no slice drops by more than 1 pt',
  'На {stars}★ медиана {acc}%, а лучший плей — {best}%. Разрыв между «могу» и «делаю стабильно» и есть точка роста.':
    'At {stars}★ the median is {acc}% and your best play is {best}%. The gap between “I can” and “I do it every time” is where growth starts.',
  'Держи 97%+ на комфортной сложности — и потолок поднимется сам.':
    'Hold 97%+ at a comfortable difficulty and the ceiling rises on its own.',

  // Greeting
  'клик — сразу дальше': 'click to skip',

  // Splash
  'попробовать ещё раз': 'try again',
  'читаю базу osu!': 'reading the osu! database',
  'Комбо — следствие ритма, а не наоборот.': 'Combo follows the rhythm, not the other way round.',
  'Разминка: две карты ниже комфорта, одна на комфорте.': 'Warm-up: two maps below your comfort level, one at it.',
  'Промах стоит дороже сотки: чистота важнее скорости.': 'A miss costs more than a 100: clean beats fast.',
  'Три подхода к одной карте полезнее трёх новых.': 'Three runs on one map beat three new maps.',
  'Усталость видно по цифрам, а не по ощущениям.': 'Tiredness shows in the numbers, not in how you feel.',
  'Слушай трек, а не счётчик комбо.': 'Listen to the track, not the combo counter.',
  'Длинная карта в конце сессии учит выносливости.': 'A long map at the end of a session builds stamina.',

  // Update bar
  'это последняя версия': 'this is the latest version',
  'в сборке обновления проверяются, в дев-режиме нет': 'the build checks for updates, dev mode does not',
  'не получилось проверить обновление — скорее всего нет сети':
    'could not check for an update — most likely there is no network',
  'обновление скачано': 'update downloaded',
  'качаю {version}': 'downloading {version}',
  'вышла версия {version}': 'version {version} is out',
  'перезапущусь на новую версию, настройки и данные останутся.':
    'I will restart into the new version, settings and data stay.',
  '{percent}% · можно продолжать играть': '{percent}% · you can keep playing',
  'скачается в фоне, поставится по кнопке.': 'downloads in the background, installs on a button.',
  перезапустить: 'restart',
  позже: 'later',
  скрыть: 'hide',
  'ещё раз': 'again',

  // Record toast
  'личный рекорд': 'personal best',

  // Warm-up card
  'разминка на сегодня': 'warm-up for today',
  'три карты из твоей базы · набор меняется раз в день':
    'three maps from your own library · the set changes once a day',
  'лучшая {acc}%': 'best {acc}%',
  разогрев: 'warm-up',
  'держи 97%+, тут важна чистота': 'stay at 97%+, clean is what matters here',
  'в форме': 'in shape',
  'ровно, без погони за рекордом': 'steady, no chasing a record',
  'на выносливость': 'for stamina',
  'точность можно отпустить': 'accuracy can slide',
  'Открыть карту в osu!': 'Open the map in osu!',
  'в osu!': 'in osu!',

  // Preview button
  'Превью не загрузилось — нужен интернет': 'Preview did not load — check your connection',
  Остановить: 'Stop',
  'Послушать трек': 'Play the track',
  'Остановить превью': 'Stop the preview',
  стоп: 'stop',

  // Stream overlay
  результат: 'result',
  'этап зачтён': 'stage passed',
  'до цели не дотянул': 'short of the goal',
  'цель ≥ {acc}% · ≤ {misses} промахов · {got} в этом заходе': 'goal ≥ {acc}% · ≤ {misses} misses · {got} this run',
  'osu! coach · жду игру': 'osu! coach · waiting for a play',
  'цель ≥ {acc}% · ≤ {misses} промахов': 'goal ≥ {acc}% · ≤ {misses} misses',
  промах: 'miss',
  промахов: 'misses',
};
