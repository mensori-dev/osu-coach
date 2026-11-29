/**
 * English for the map finder and the plan: filters, chips, download notices,
 * goals and advice. Keys are the exact Russian strings used as source text.
 */
export const enMaps: Record<string, string> = {
  // Map finder: reasons and dates
  'та же сложность {stars}★': 'same difficulty {stars}★',
  'похожий темп {bpm} BPM': 'similar tempo {bpm} BPM',
  'тот же маппер': 'same mapper',
  'тот же артист': 'same artist',
  'ещё не играл': 'not played yet',
  сегодня: 'today',
  вчера: 'yesterday',
  '{n} дн. назад': '{n} d ago',
  '{n} нед. назад': '{n} wk ago',
  '{n} мес. назад': '{n} mo ago',

  // Beatmap status
  ранкед: 'ranked',
  квалифай: 'qualified',
  лавд: 'loved',
  'на модерации': 'pending',
  'в работе': 'work in progress',
  'не ранкед': 'unranked',

  // Rows and cards
  'Карта уже в osu! — открыть её': 'Map is already in osu! — open it',
  'в osu!': 'in osu!',
  скачана: 'downloaded',
  'уже в osu!': 'already in osu!',
  'не играл': 'not played',
  'нравится — подниму похожие карты': 'like — I will push similar maps up',
  нравится: 'like',
  'убрать отметку': 'remove the like',
  'нравится артист': 'like the artist',
  'нравится маппер': 'like the mapper',
  'качаю…': 'downloading…',
  скачать: 'download',
  'больше не предлагать': 'never suggest again',
  'скрыть артиста': 'hide the artist',
  'скрыть маппера': 'hide the mapper',
  'Открыть страницу карты': 'Open the map page',

  // Search and selection
  'часто играешь {tracks}': 'you play {tracks} a lot',
  'только ранкед': 'ranked only',
  'твои отметки «нравится»': 'your likes',
  'цель {stars}★': 'target {stars}★',
  'комфорт {stars}★': 'comfort {stars}★',
  'новое для тебя': 'new for you',
  'лучший {acc}%': 'best {acc}%',
  '{n} {plays}': '{n} {plays}',
  '«{title}» ушла в osu! — он импортирует её сам. Через пару секунд можно жать «в osu!».':
    '“{title}” went to osu! — it imports the file itself. In a couple of seconds you can press “in osu!”.',
  '«{title}» лежит в загрузках, но osu! файл не подхватил. Открой его вручную.':
    '“{title}” is in your downloads, but osu! did not pick the file up. Open it by hand.',
  ошибка: 'error',
  '«{title}» нет ни в одном зеркале ({why}). Такие карты ({kind}) архивы хранят не все. Открыл страницу osu! — скачать можно после входа в аккаунт.':
    '“{title}” is in no mirror ({why}). Archives do not keep every map of this kind ({kind}). Opened the osu! page — you can download it after signing in.',
  'Скачать не вышло ({why}). Открываю страницу карты в браузере.':
    'Download failed ({why}). Opening the map page in the browser.',
  'Скачать не вышло: {error}. Открываю страницу карты.': 'Download failed: {error}. Opening the map page.',
  'Карты пока не прочитаны': 'No maps read yet',
  'Проверь папку osu! в настройках и запусти сканирование. Без него я не знаю, что у тебя есть.':
    'Check the osu! folder in settings and run a scan. Without it I do not know what you have.',
  сканировать: 'scan',
  'Добавь свои ключи osu! API в Настройках — тогда появятся новые карты. Без них всё локальное работает.':
    'Add your osu! API keys in Settings and new maps will show up. Without them everything local still works.',
  'osu! не ответил: {error}. Чаще всего это лимит запросов или сеть — попробуй ещё раз.':
    'osu! did not answer: {error}. Most often it is a rate limit or the network — try again.',
  'подбор карт': 'map finder',
  'карт в базе': 'maps in library',
  играл: 'played',
  комфорт: 'comfort',
  'только новое': 'new only',
  'включая знакомое': 'including known',
  обновить: 'refresh',
  'найти карту: название, артист или маппер': 'find a map: title, artist or mapper',
  очистить: 'clear',
  'поиск · «{query}»': 'search · “{query}”',
  'все статусы': 'all statuses',
  'в osu! {n} {maps} · показано {shown}': 'osu! has {n} {maps} · showing {shown}',
  'уже в базе': 'already in library',
  'в osu! такого не нашлось': 'nothing like that on osu!',
  'поиск не отвечает': 'search is not answering',
  'Без ключей osu! API ищу только по своей базе — она выше. Ключи можно добавить в Настройках.':
    'Without osu! API keys I only search your own library — it is above. Keys can be added in Settings.',
  'Попробуй другое название или проверь сеть.': 'Try another title or check the network.',
  'тяну…': 'pulling…',
  'показать ещё': 'show more',
  'точка отсчёта': 'starting point',
  'Это твоя последняя карта. От неё считаю похожие: темп, сложность и длина рядом — значит играется знакомо.':
    'This is your last map. Similar ones are measured from it: tempo, difficulty and length close by mean it plays familiar.',
  'новое из osu! · под твой вкус': 'new from osu! · to your taste',

  // Filters
  фильтры: 'filters',
  'Дальше выдача пустая — вернул в начало.': 'Nothing further — back to the start.',
  'Дальше новых карт нет. Это вся подборка под твой вкус.':
    'No more new maps. That is the whole selection for your taste.',
  другие: 'others',
  'учитываю: {filters}, темп и длину': 'counting: {filters}, tempo and length',
  жанр: 'genre',
  язык: 'language',
  сложность: 'difficulty',
  ещё: 'more',
  сбросить: 'reset',
  скрыто: 'hidden',
  'вернуть в подборку': 'bring back into the selection',
  'пусто — значит любой. Жанр и язык берутся из метаданных карты. Сердце поднимает артиста или маппера в подборке, крестик убирает их совсем; твоя отметка сильнее того, что я вывел из истории.':
    'empty means any. Genre and language come from the map metadata. The heart pushes an artist or mapper up in the selection, the cross removes them entirely; your mark outweighs what I read from your history.',
  электроника: 'electronic',
  рок: 'rock',
  поп: 'pop',
  'хип-хоп': 'hip hop',
  метал: 'metal',
  классика: 'classical',
  фолк: 'folk',
  джаз: 'jazz',
  аниме: 'anime',
  игровая: 'game',
  новинки: 'novelty',
  инструментал: 'instrumental',
  английский: 'english',
  русский: 'russian',
  японский: 'japanese',
  'мой уровень': 'my level',
  'чуть выше': 'a bit higher',
  пошире: 'wider',

  // Online states
  'Ключи osu! API не заданы': 'osu! API keys are not set',
  'osu! не ответил': 'osu! did not answer',
  повторить: 'retry',
  'пересканировать базу': 'rescan the library',
  'Дальше пусто': 'Nothing further',
  'Подходящих карт не нашлось': 'No fitting maps found',
  'Нажми «другие» ещё раз — вернёт в начало подборки.':
    'Press “others” again — it goes back to the start of the selection.',
  'Всё, что подходило под вкус, уже в базе. Сыграй что-нибудь новое — подберу заново.':
    'Everything that fitted your taste is already in the library. Play something new and I will pick again.',
  'в начало': 'to the start',
  'обновить подборку': 'refresh the selection',
  'подходящего под твой вкус мало — вот ближайшее, но это не твой жанр':
    'little fits your taste — here is the closest, but it is not your genre',
  'похожие по темпу и сложности': 'similar in tempo and difficulty',
  'Похожего не нашлось. Выключи «только новое» или обнови базу карт.':
    'Nothing similar found. Turn off “new only” or refresh the map library.',
  'следующий шаг': 'next step',
  'Все карты этого уровня уже сыграны. Загляни в «похожие».':
    'Every map at this level is already played. Look in “similar”.',
  'давно не играл': 'not played in a while',

  // Plan: skills
  точность: 'accuracy',
  'Играй карты на {stars}★, пока не будет 97%+ стабильно.': 'Play maps at {stars}★ until 97%+ comes steadily.',
  скорость: 'speed',
  'Две карты на {bpm}+ BPM за сессию, без гонки за комбо.':
    'Two maps at {bpm}+ BPM per session, without racing for combo.',
  выносливость: 'stamina',
  'Одна карта длиннее {time} — держи руки расслабленными.': 'One map longer than {time} — keep your hands loose.',
  стабильность: 'consistency',
  'Разрыв с лучшим {gap} п.п. — играй серии по 3–4 карты, а не одну на рекорд.':
    'Gap to your best is {gap} pp — play sets of 3–4 maps, not one for a record.',
  длине: 'duration',
  'на {label} ≥ {cut} точность на {delta} п.п. ниже, чем ниже порога ({runs} заходов)':
    'at {label} ≥ {cut} accuracy is {delta} pp lower than under the threshold ({runs} runs)',
  'в {mod} медиана {median}% — на {delta} п.п. ниже общей ({runs} заходов)':
    'in {mod} the median is {median}% — {delta} pp below your overall ({runs} runs)',
  'цель {target}': 'goal {target}',
  сейчас: 'now',

  // Plan: header and sections
  'Плана пока нет': 'No plan yet',
  'Сначала прочитай базу osu! — тогда посчитаю, где ты проседаешь.':
    'Read the osu! library first — then I can work out where you fall short.',
  'забег по своим картам': 'a run through your own maps',
  'план до следующей ступени': 'plan to the next step',
  'считаю по твоим скорам, без ИИ': 'counted from your own scores, no AI',
  'режим плана': 'plan mode',
  забег: 'run',
  навыки: 'skills',
  'новые карты': 'new maps',
  'Слабое место —': 'Weakest —',
  'Сильное —': 'Strongest —',
  'Это не приговор, а порядок работы: сначала слабое, потом силу закрепляешь.':
    'This is not a verdict but an order of work: the weak side first, then you lock the strength in.',
  'слабые места': 'weak spots',
  'Группы из твоих же заходов: где точность проседает, а не «ворчунья из таблицы».':
    'Groups from your own runs: where accuracy drops, not “a grumbler from a table”.',
  неделя: 'this week',
  'чистых проходов': 'clean runs',
  'новых карт': 'new maps',
  'средняя точность': 'average accuracy',
  'Считаю по последним семи дням из локального лога. Никаких серверов и напоминалок.':
    'Counted over the last seven days from the local log. No servers, no reminders.',
  'карта дня': 'map of the day',
  'Играл её давно, а лучший результат был неплохим. Самый дешёвый способ вернуться в форму.':
    'You played it long ago and the best result was decent. The cheapest way back into form.',
  'последний раз {date} · лучший {acc}%': 'last played {date} · best {acc}%',
  'чистые проходы': 'clean runs',
  'Карты, где ты уже близко к 97%. Здесь растёт точность, а сложность не мешает.':
    'Maps where you are already close to 97%. Accuracy grows here and difficulty does not get in the way.',
  'до 97% ещё {pp} п.п.': 'still {pp} pp to 97%',
  'Нет карт, где точность ниже 97.5% — уже чисто. Переходи к шагу вверх.':
    'No maps with accuracy below 97.5% — already clean. Move on to the step up.',
  'шаг вверх': 'a step up',
  'Чуть выше комфорта, но не сразу {stars}★. Здесь поднимается потолок, а не цифра на табло.':
    'A little above comfort, but not straight to {stars}★. This raises the ceiling, not the number on the board.',
  'Сложность выше комфорта: один-два прохода, чтобы тело привыкло к темпу.':
    'Difficulty above comfort: one or two runs so the hands get used to the pace.',
  'лучшая {acc}% · цель 92%': 'best {acc}% · goal 92%',
  'Подходящих карт в базе нет. Открой «Карты» и скачай что-нибудь на {from}–{to}★.':
    'No fitting maps in the library. Open “Maps” and download something at {from}–{to}★.',
};
