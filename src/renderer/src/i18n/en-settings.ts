/**
 * English for onboarding, the tutorial, the API guide and settings.
 * Keys are the exact Russian strings used as source text.
 */
export const enSettings: Record<string, string> = {
  // Onboarding: questions and answers
  знакомство: 'introduction',
  'как тебя зовут в osu!?': 'what is your osu! name?',
  'Ник нужен, чтобы подтянуть профиль и не путать тебя с другими. Можно пропустить и вписать потом.':
    'The nickname pulls in your profile and keeps you apart from everyone else. You can skip it and add it later.',
  'например, mens0ri': 'for example, mens0ri',
  устройство: 'device',
  'на чём играешь?': 'what do you play on?',
  'От этого зависит, что советовать: угол атаки, скорость и стиль карт.':
    'It decides what I suggest: aim angle, speed and the kind of maps.',
  мышь: 'mouse',
  'курсор мышью, клики клавишами': 'cursor with the mouse, clicks with keys',
  планшет: 'tablet',
  'перо по планшету, клики клавишами': 'pen on the tablet, clicks with keys',
  тачпад: 'touchpad',
  'ноутбучный тачпад': 'the touchpad on a laptop',
  техника: 'tapping',
  'как жмёшь по кругам?': 'how do you hit the circles?',
  'Это про руки, не про карту. Нужно, чтобы план не советовал чужую технику.':
    "This is about your hands, not the map. The plan should not push someone else's technique on you.",
  'одним пальцем': 'one finger',
  'одна клавиша почти всегда': 'one key almost all the time',
  чередую: 'alternating',
  'две клавиши по очереди': 'two keys in turn',
  'двумя руками': 'two hands',
  'каждая рука на своей клавише': 'each hand on its own key',
  'зависит от карты': 'depends on the map',
  'по-разному': 'depends',
  'на стримах чередую, на джампах одним': 'alternating on streams, one finger on jumps',
  цель: 'goal',
  'что реально хочешь качать?': 'what do you actually want to improve?',
  'Не «правильный ответ», а твой. Под это подстроятся акценты в разборе.':
    'Not the "right answer", yours. The analysis leans on it.',
  точность: 'accuracy',
  'меньше соток и миссов, выше медиана': 'fewer 100s and misses, a higher median',
  'расти в рейтинге': 'climb the rankings',
  стабильность: 'consistency',
  'не разваливаться на середине': 'not falling apart halfway',
  скорость: 'speed',
  'держать высокий BPM': 'holding high BPM',
  'в кайф': 'just for fun',
  'без цифры, просто играть': 'no numbers, just playing',
  режим: 'routine',
  'сколько минут в день готов играть осознанно?': 'how many minutes a day can you play with full attention?',
  'Не «сколько получится», а сколько реально выделишь без спешки.':
    'Not "as much as I can", but what you can really set aside without rushing.',
  '{n} минут': '{n} min',
  'короткая сессия': 'a short session',
  'час с разминкой': 'an hour with a warm-up',
  'полтора часа': 'an hour and a half',
  'два часа и больше': 'two hours and up',
  стиль: 'style',
  'что чаще играешь?': 'what do you play most?',
  'Выбери то, что заходит чаще всего. Если всего понемногу, так и скажи.':
    'Pick what works most often. If it is a bit of everything, say that.',
  джампы: 'jumps',
  'прыжки и широкие движения': 'jumps and wide movement',
  стримы: 'streams',
  'долгие потоки нот': 'long runs of notes',
  техно: 'tech',
  'ритм, углы, нестандартные паттерны': 'rhythm, angles, unusual patterns',
  'всё подряд': 'everything',
  'без одного любимого стиля': 'no single favourite style',
  моды: 'mods',
  'какие моды любишь?': 'which mods do you like?',
  'Один основной вариант. Если вообще без модов, тоже вариант.': 'Your main one. No mods at all counts too.',
  'без модов': 'no mods',
  'чистая карта, как есть': 'the map as it is',
  'жёстче читать и попадать': 'harder to read and hit',
  'быстрее и веселее': 'faster and livelier',
  'круги исчезают, память решает': 'circles fade, memory decides',
  другое: 'other',
  'EZ, FL, миксы': 'EZ, FL, mixes',
  музыка: 'music',
  'что слушаешь вне osu!?': 'what do you listen to outside osu!?',
  'Артисты, жанры, что угодно. По этому я буду искать карты, которые тебе зайдут, а не просто «популярное».':
    'Artists, genres, anything. This is how I look for maps you will like, not just what is popular.',
  'например: Bring Me The Horizon, Drum and Bass, ПОШЛАЯ МОЛЛИ':
    'for example: Bring Me The Horizon, Drum and Bass, ПОШЛАЯ МОЛЛИ',
  'метал / рок': 'metal / rock',
  электроника: 'electronic',
  'поп и русское': 'pop and Russian',
  'аниме / вокал': 'anime / vocals',
  рэп: 'rap',
  боли: 'pain points',
  'что бесит в игре сильнее всего?': 'what annoys you most in the game?',
  'Честно. Тогда разбор будет про твою боль, а не про абстрактные графики.':
    'Be honest. Then the analysis is about your problem, not abstract charts.',
  миссы: 'misses',
  'вроде попадаю, но нет': 'feels like a hit, but it is not',
  'руки не успевают': 'hands cannot keep up',
  чтение: 'reading',
  'AR высокий, глаза болят': 'high AR, eyes hurt',
  'кривые карты': 'awkward maps',
  'паттерны не заходят': 'patterns that do not click',
  ничего: 'nothing',
  'всё устраивает': 'happy with everything',
  проверка: 'check',
  'теперь посмотрим на твои плеи': 'now let us look at your plays',
  Читаю: 'Reading',
  и: 'and',
  'из папки osu!. Без интернета и без записи в игру.': 'from the osu! folder. No internet, no writing to the game.',
  'папка osu!': 'osu! folder',
  пересканировать: 'rescan',
  'найти мои плеи': 'find my plays',
  'на связи': 'connected',
  'не подключён': 'not connected',
  'tosu уже запущен.': 'tosu is already running.',
  'tosu запущен. Если статус не обновился, нажми «проверить» ещё раз.':
    'tosu started. If the status did not update, press "check" once more.',
  'tosu.exe не найден. Укажи путь в настройках.': 'tosu.exe not found. Set the path in settings.',
  'Запустить не вышло: {error}': 'Could not start it: {error}',
  ошибка: 'error',
  проверить: 'check',
  'запустить tosu': 'start tosu',
  плеев: 'plays',
  карт: 'maps',
  комфорт: 'comfort',
  'Данные не найдены. Если osu! стоит в другом месте, укажи путь в настройках после запуска.':
    'No data found. If osu! lives somewhere else, set the path in settings after launch.',
  '{hint}. План: {minutes} минут в день, упор на {goal}.': '{hint}. Plan: {minutes} minutes a day, focused on {goal}.',
  'В наушниках: {music}.': 'On headphones: {music}.',
  'пропустить проверку': 'skip the check',
  'пропустить вопрос': 'skip the question',
  назад: 'back',
  поехали: 'let us go',
  дальше: 'next',
  готово: 'done',

  // Tutorial
  'как этим пользоваться': 'how to use this',
  'Это тренер, а не очередной таймер': 'A coach, not another timer',
  'osu! Coach смотрит, как ты играешь, и считает выводы по твоим же скорам. Никакого ИИ: всё, что видишь, выводится из цифр.':
    'osu! Coach watches how you play and draws its conclusions from your own scores. No AI: everything you see comes from numbers.',
  'Читает базу osu! (osu!.db и scores.db) прямо у тебя на диске':
    'Reads the osu! database (osu!.db and scores.db) right on your disk',
  'Живой режим работает через tosu — поставь его, если ещё нет':
    'Live mode runs through tosu: install it if you have not yet',
  'Данные обновляются сами: закончил карту — цифры уже другие':
    'Data updates itself: finish a map and the numbers have changed',
  'Экран, который живёт во время карты: точность, комбо, pp, UR и где именно рушится ритм.':
    'A screen that lives during the map: accuracy, combo, pp, UR and where the rhythm breaks.',
  'Полосы показывают хиты, сотки, 50-ки и промахи на текущем пле':
    'Bars show 300s, 100s, 50s and misses on the current play',
  'После карты сразу открывается результат с разбором': 'After the map the result opens at once, with the breakdown',
  'Цвета подстраиваются под обложку, если тема стоит на «обложка»':
    'Colours follow the cover when the theme is set to "cover"',
  'Последние плеи с честным вердиктом: что вышло, что просело и что с этим делать.':
    'Recent plays with an honest verdict: what worked, what dropped and what to do about it.',
  'Каждый плей сравнивается с твоим обычным уровнем, а не со стримером':
    'Each play is compared with your own normal level, not with a streamer',
  'Советы считаются по слабым местам: промахи, точность, длина, AR, BPM':
    'Advice comes from weak spots: misses, accuracy, length, AR, BPM',
  'Свежий плей появляется тут сразу, ещё до того как osu! успела записать базу':
    'A fresh play shows up here at once, before osu! has written its database',
  'Главный ответ на вопрос «я вообще расту?». Видно динамику, а не только сегодняшний день.':
    'The answer to "am I actually improving?". You see the trend, not just today.',
  'Кривая точности по дням и импульс: сейчас, было, прирост': 'Accuracy curve by day and momentum: now, before, gain',
  'Ступени сложности: медиана точности по звёздам и линия цели':
    'Difficulty steps: median accuracy by star rating and a target line',
  'Совет дня и разминка — что сыграть прямо сейчас': 'A tip for the day and a warm-up: what to play right now',
  'Что тренировать и на каких картах. Два фронта: дожать чистоту и шагнуть выше комфорта.':
    'What to train and on which maps. Two fronts: tighten accuracy and step above your comfort.',
  'У каждой карты видно, почему она тут': 'Every map shows why it is here',
  'Кнопка «в osu!» открывает карту в клиенте, если она уже скачана':
    'The "in osu!" button opens the map in the client if it is already downloaded',
  'Превью трека можно послушать, не выходя из проги': 'You can listen to a track preview without leaving the app',
  'Подбор новых карт под твой вкус: мапперы, артисты, темп и длина из твоей же истории.':
    'New maps picked for your taste: mappers, artists, tempo and length from your own history.',
  '«обновить» и «другие» реально меняют выдачу': '"refresh" and "others" really change the list',
  'Скачанные карты открываются в osu! одним кликом, без повторного скачивания':
    'Downloaded maps open in osu! with one click, no second download',
  'Если что-то уже есть в папке osu!, прога это видит': 'If something is already in the osu! folder, the app sees it',
  'Профиль и Настройки': 'Profile and Settings',
  'Факты о том, как ты играешь, и ручки под себя: тема, аккаунт, папка osu!, оверлей.':
    'Facts about how you play, and the knobs for your setup: theme, account, osu! folder, overlay.',
  'В профиле: комфортная сложность, потолок, любимые мапперы и время суток':
    'In the profile: comfort star rating, ceiling, favourite mappers and time of day',
  'В настройках можно выбрать тему оформления и вставить ключи osu! API':
    'In settings you can pick a theme and paste your osu! API keys',
  'Ключи хранятся только на этом компьютере': 'Keys stay on this computer only',
  'открыть раздел': 'open the tab',
  понял: 'got it',

  // API guide
  'Новые карты заработают после трёх шагов': 'New maps start working after three steps',
  Открой: 'Open',
  'страницу OAuth-приложений osu!': 'the osu! OAuth applications page',
  'Создай приложение, имя любое. Callback URL можно оставить пустым, а если форма требует значение —':
    'Create an application, any name. The callback URL can stay empty, and if the form insists —',
  'Вход через аккаунт не нужен.': 'No account login is needed.',
  Скопируй: 'Copy',
  'в Настройки, нажми «сохранить ключи» и проверь здесь.': 'into Settings, press "save keys" and check here.',
  'открыть страницу ключей': 'open the keys page',
  'проверяю…': 'checking…',
  'проверить подключение': 'check the connection',
  'Ключи есть, но osu! не ответил: {error}': 'Keys are there, but osu! did not answer: {error}',
  'Подключено. Новые карты появятся через пару секунд.': 'Connected. New maps will appear in a couple of seconds.',
  'Ключи пока не найдены. Проверь, что сохранил их в Настройках.':
    'No keys found yet. Check that you saved them in Settings.',
  'Проверка не вышла: {error}': 'The check did not go through: {error}',
  'Секрет остаётся в твоём `settings.json` и никуда не уходит, кроме запросов к официальному API. Не жми «обновить» двадцать раз подряд: osu! просит не больше 60 запросов в минуту.':
    'The secret stays in your `settings.json` and goes nowhere except requests to the official API. Do not press "refresh" twenty times in a row: osu! asks for no more than 60 requests a minute.',

  // Settings: updates
  'Обновления берутся с GitHub, откуда ты скачал приложение. Ничего не качается само: жмёшь «обновить» — и версия ставится поверх, настройки и данные остаются.':
    'Updates come from GitHub, where you downloaded the app. Nothing downloads on its own: press "update" and the version installs over the old one, settings and data stay.',
  'ещё не проверял': 'not checked yet',
  'в дев-режиме обновления не проверяются': 'updates are not checked in dev mode',
  'у тебя последняя версия': 'you are on the latest version',
  'есть новая версия': 'a new version is available',
  'качаю…': 'downloading…',
  'скачано, жду перезапуска': 'downloaded, waiting for a restart',
  'проверить не вышло': 'could not check',
  'скачать {version}': 'download {version}',
  перезапустить: 'restart',

  // Settings: connection and demo
  связь: 'connection',
  'Живые данные': 'Live data',
  'нет связи': 'no connection',
  'tosu читает состояние osu! и отдаёт его сюда. Запусти tosu, потом osu!. Если osu! запущен от админа — tosu тоже от админа.':
    'tosu reads the state of osu! and passes it here. Start tosu, then osu!. If osu! runs as admin, tosu has to as well.',
  порт: 'port',
  'скачать tosu': 'download tosu',
  документация: 'documentation',
  'Демо-режим': 'Demo mode',
  включён: 'on',
  выключен: 'off',
  'Показывает интерфейс без игры. Удобно, чтобы посмотреть, что получится, или показать друзьям.':
    'Shows the interface without the game. Handy to see what it looks like, or to show friends.',
  Демо: 'Demo',
  'Синтетическая игра, ничего не отправляется': 'A synthetic game, nothing is sent anywhere',

  // Settings: account
  аккаунт: 'account',
  'Аккаунт osu!': 'osu! account',
  подключён: 'connected',
  'нет данных': 'no data',
  'Ник нужен, чтобы тянуть профиль, топ-плеи и статистику. Ключи можно вставить здесь или положить в':
    'The nickname pulls your profile, top plays and stats. You can paste the keys here or put them in',
  'рядом с прогой. Без ключей всё равно работают лайв, кривая навыка и подбор карт — только по локальным данным.':
    'next to the app. Without keys, live mode, the skill curve and map picking still work — on local data only.',
  ник: 'nickname',
  сохранить: 'save',
  'ключи уже заданы': 'keys are already set',
  'число из osu! OAuth': 'the number from osu! OAuth',
  '•••••••• — оставь пустым, чтобы не менять': '•••••••• — leave empty to keep it',
  'секрет из osu! OAuth': 'the secret from osu! OAuth',
  'хранятся только на этом компьютере, в settings.json. Создай приложение по ссылке ниже: Callback URL можно оставить пустым, если форма требует — http://localhost. Скопируй ID и секрет сюда. Наружу уходят лишь запросы к osu! API':
    'stored on this computer only, in settings.json. Create an application via the link below: the callback URL can stay empty, if the form insists use http://localhost. Copy the ID and the secret here. Only requests to the osu! API go out.',
  'сохранить ключи': 'save keys',
  'где взять ключи': 'where to get keys',
  статус: 'status',
  ок: 'ok',
  'не настроено': 'not set up',
  'последнее обновление': 'last update',
  'топ-плеев': 'top plays',
  'обновить API': 'refresh the API',

  // Settings: local data
  данные: 'data',
  'Локальные данные': 'Local data',
  прочитано: 'read',
  'Карты и все локальные скоры берутся прямо из папки osu!, без интернета. Это база для кривой навыка.':
    'Maps and all local scores come straight from the osu! folder, no internet. This is the base for the skill curve.',
  'карт в базе': 'maps in the database',
  'сыграно скоров': 'scores played',
  'уникальных карт': 'unique maps',
  'пусто = автоопределение. Меняй, только если osu! установлен в нестандартное место':
    'empty = auto-detect. Change it only if osu! is installed in an unusual place',
  'данные проги': 'app data',
  'Профиль и диагностика сохранены: {path}': 'Profile and diagnostics saved: {path}',
  'Экспорт не вышло: {error}.': 'The export did not go through: {error}.',
  'экспорт профиля': 'export profile',
  'Профиль загружен. Секрет osu! API остался твоим.': 'Profile loaded. Your osu! API secret stayed yours.',
  'Импорт не вышло: {error}.': 'The import did not go through: {error}.',
  'импорт профиля': 'import profile',
  'Открыл GitHub. Проверь текст и нажми «Submit» уже там: сама прога ничего не отправляет.':
    'GitHub is open. Check the text and press "Submit" there: the app itself sends nothing.',
  'сообщить о проблеме': 'report a problem',
  'Файл содержит настройки, сканы и забеги. Ничего не отправляется само: это ручной бэкап и диагностика для баг-репорта. Кнопка «сообщить о проблеме» кладёт в issue только версию, платформу, счётчики базы, тему и язык; ника, путей и ключей там нет.':
    'The file holds settings, scans and runs. Nothing is sent on its own: it is a manual backup and diagnostics for a bug report. The "report a problem" button puts only the version, platform, database counters, theme and language into the issue; no nickname, paths or keys.',
  'Ошибка: {error}': 'Error: {error}',

  // Settings: appearance
  вид: 'appearance',
  Оформление: 'Appearance',
  'Акцентный цвет интерфейса.': 'The accent colour of the interface.',
  Обложка: 'Cover',
  'подстраивается под текущую карту в лайве, остальные держат выбранную пару цветов постоянно. Тема применяется мгновенно, по всей проге.':
    'follows the current map in live mode; the others keep their pair of colours all the time. The theme applies at once, across the whole app.',

  // Settings: overlay
  'Оверлей поверх osu!': 'Overlay over osu!',
  'Маленькая панель с точностью, комбо, pp и прогрессом поверх игры. Один монитор — не проблема: панель висит в углу того же экрана. Важен только режим osu!:':
    'A small panel with accuracy, combo, pp and progress over the game. One monitor is fine: the panel sits in a corner of the same screen. Only the osu! mode matters:',
  'или оконный. Эксклюзивный фуллскрин Windows перекрывает всё, и обойти это без вмешательства в игру нельзя.':
    'or windowed. Exclusive fullscreen on Windows covers everything, and there is no way around it without touching the game.',
  'Показывать оверлей': 'Show the overlay',
  'Отдельное прозрачное окно, клики проходят сквозь него': 'A separate transparent window, clicks pass through it',
  Оверлей: 'Overlay',
  положение: 'position',
  'слева сверху': 'top left',
  'справа сверху': 'top right',
  'слева снизу': 'bottom left',
  'справа снизу': 'bottom right',
  'как включить borderless в osu!': 'how to turn on borderless in osu!',
  'выбери Borderless': 'choose Borderless',
  'разрешение поставь как у монитора': 'set the resolution to match your monitor',
  'После этого панель будет видна поверх игры. Эксклюзивный фуллскрин она не пробьёт.':
    'After that the panel shows over the game. It will not break through exclusive fullscreen.',

  // Settings: your setup and about
  'Настройка под себя': 'Your setup',
  'Эти ответы задаются один раз при первом запуске и влияют на план, подсказки и подбор карт. Меняются вручную, если что-то поменялось в жизни.':
    'These answers are set once on first launch and shape the plan, the hints and map picking. Edit them by hand if something changed in your life.',
  'в день': 'per day',
  '{n} мин': '{n} min',
  программа: 'app',
  обновления: 'updates',
  'О проге': 'About',
  'osu! coach {version}. Локальные данные читаются из osu!.db и scores.db, живые — из tosu, профиль — из osu! API v2. Ничего не пишет в игру и не отправляет на сервер, кроме запросов к официальному API.':
    'osu! coach {version}. Local data is read from osu!.db and scores.db, live data from tosu, the profile from the osu! API v2. It writes nothing to the game and sends nothing to a server except requests to the official API.',
  'Совет: играй в borderless, если хочешь держать окно рядом. Эксклюзивный фуллскрин перекрывает всё.':
    'Tip: play in borderless if you want the window next to the game. Exclusive fullscreen covers everything.',
};
