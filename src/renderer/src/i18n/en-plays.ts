/**
 * English for the play breakdown screens: PlaysView, ReplayCard, Progress and
 * the profile. Keys are the exact Russian strings used as source text.
 */
export const enPlays: Record<string, string> = {
  // PlaysView: verdicts
  'только что': 'just now',
  'миссы съели карту': 'misses ruined the map',
  'Промахов {n}. При такой точности {acc}% комбо рвётся постоянно, и pp уходит в ноль.':
    'Misses: {n}. At {acc}% accuracy the combo keeps breaking and pp drops to zero.',
  'Скинь 0.2–0.3★ и сыграй эту же карту на чистоту. Один прогон без миссов даст больше, чем пять с промахами.':
    'Drop 0.2–0.3★ and play the same map for cleanliness. One clean run beats five with misses.',
  'сильнее обычного': 'stronger than usual',
  'Точность {acc}% — на {delta} пункта выше твоего обычного уровня на {stars}★.':
    'Accuracy {acc}% — {delta} points above your usual level at {stars}★.',
  'Закрепляй: сыграй её ещё 2–3 раза, пока результат стабильный. Потом можно шагнуть на +0.2★.':
    'Lock it in: play it 2–3 more times while the result holds. Then you can step up +0.2★.',
  'ниже твоего уровня': 'below your level',
  'Точность {acc}% — на {delta} пункта ниже обычного.': 'Accuracy {acc}% — {delta} points below your usual.',
  'Сначала убери промахи: играй медленнее по рукам, а не по глазам. Карта пока не твоя.':
    'Clear the misses first: play slower with your hands, not your eyes. This map is not yours yet.',
  'Скорее всего устал или карта неудобная по ритму. Вернись к ней в начале сессии, на свежих руках.':
    'Probably tired, or the map is awkward rhythmically. Come back at the start of a session, on fresh hands.',
  'почти, но промахи': 'almost, but misses',
  'Точность {acc}% держится, но {n} {misses} ломает комбо.':
    'Accuracy {acc}% holds, but {n} {misses} breaks the combo.',
  'Точность {acc}% держится, но {n} {misses} ломают комбо.': 'Accuracy {acc}% holds, but {n} {misses} break the combo.',
  'Найди место, где сыпешься: обычно это самый плотный участок. Прогони карту в редакторе или на 0.9x.':
    'Find the spot where you fall apart: usually the densest section. Run the map in the editor or at 0.9x.',
  'ровно, в своём коридоре': 'steady, in your usual range',
  'Точность {acc}%, промахов нет.': 'Accuracy {acc}%, no misses.',
  'Точность {acc}% при обычных {expected}% на этой сложности.':
    'Accuracy {acc}% against your usual {expected}% at this difficulty.',
  'Ты играешь её часто. Попробуй соседнюю карту того же маппера — навык перенесётся, а свежесть вернётся.':
    'You play it often. Try a neighbouring map by the same mapper — the skill carries over and freshness returns.',
  'Это рабочий результат. Чтобы росло, добавь чуть больше скорости или длины, а не сложности.':
    'This is a solid result. To grow, add a little speed or length, not difficulty.',

  // PlaysView: next steps
  'Сбрось до {stars}★ — на этой сложности миссы ещё лезут.':
    'Drop to {stars}★ — misses still creep in at this difficulty.',
  'Цель — ноль промахов и {acc}% точности.': 'Target: zero misses and {acc}% accuracy.',
  'Три карты подряд без миссов, и только потом возвращайся сюда.':
    'Three maps in a row without misses, and only then come back here.',
  'Комбо чистое — не хватает ритма. Слушай бит, а не смотри на круги.':
    'The combo is clean — rhythm is what is missing. Listen to the beat, not the circles.',
  'Держи {acc}% — это уже следующий уровень.': 'Hold {acc}% — that is the next level already.',
  'Одна карта на +0.2★ за сессию, без спешки.': 'One map at +0.2★ per session, no rush.',
  'Держи эту же карту — {acc}% уже рядом.': 'Stay on this map — {acc}% is close.',
  'Добавь одну карту на +0.2★: комбо и точность держатся.': 'Add one map at +0.2★: the combo and accuracy hold.',
  'Не гонись за pp — сначала стабильность на этой сложности.':
    'Do not chase pp — stability at this difficulty comes first.',

  // PlaysView: fatigue hint
  'последние пять заходов: {acc}, {ur}. Похоже, руки забились или пошел тильт. Перерыв 10 минут или карта полегче — вернёмся свежими.':
    'last five runs: {acc}, {ur}. Hands look tired or you are on tilt. Ten minutes off or an easier map — we come back fresh.',
  'точность −{n} п.п.': 'accuracy −{n} points',
  'точность почти та же': 'accuracy about the same',
  'UR без роста': 'UR flat',
  'привал, а не героизм': 'a rest, not heroism',
  'скрыть подсказку': 'hide the hint',
  скрыть: 'hide',

  // PlaysView: empty states and header
  'Пока нечего разбирать': 'Nothing to review yet',
  'Сначала прочитай базу osu! — тогда появятся последние игры.':
    'Read the osu! database first — your latest plays will appear here.',
  сканировать: 'scan',
  'Игр пока нет': 'No plays yet',
  'Сыграй пару карт, и здесь появятся разборы последних десяти.':
    'Play a couple of maps and breakdowns of your last ten will appear here.',
  'разборы игр': 'play breakdowns',
  последние: 'last',
  'свежая — уже из tosu': 'fresh, already from tosu',
  'без ИИ, только цифры': 'no AI, just numbers',
  'карта не в базе': 'map not in the database',
  '{n} {times}': '{n} {times}',
  'первый раз': 'first play',
  трек: 'track',
  'Открыть карту в osu!': 'Open the map in osu!',
  'Карты нет в базе osu! — открывать нечего': 'Map is not in the osu! database — nothing to open',
  'открываю…': 'opening…',
  'в osu!': 'in osu!',
  'п.п. к обычному': 'points vs usual',

  // PlaysView: metrics and comparison
  точность: 'accuracy',
  промахи: 'misses',
  чисто: 'clean',
  'рвут комбо': 'break the combo',
  комбо: 'combo',
  длина: 'length',
  'играл {n} {times}': 'played {n} {times}',
  'сравнение с собой': 'compared with yourself',
  'прошлый заход · {when}': 'previous run · {when}',
  'п.п.': 'points',
  моды: 'mods',
  'было {mods}': 'was {mods}',
  'Вот это и есть рост: точность выше, промахов не стало больше. Закрепи ещё парой заходов.':
    'This is growth: accuracy up, no extra misses. Lock it in with a couple more runs.',
  'Точность выросла, но промахи съели часть выгоды. Сначала чистое комбо, потом снова эта карта.':
    'Accuracy rose, but misses ate part of the gain. Clean combos first, then this map again.',
  'В этот раз просела точность. Сравни моды и усталость — карта та же, значит дело в заходе.':
    'Accuracy dipped this time. Check mods and fatigue — same map, so the run itself is the difference.',
  'Почти то же самое. Такое бывает, когда карта уже освоена и потолок рядом.':
    'Pretty much the same. That happens once the map is learned and the ceiling is near.',
  'теневой соперник': 'shadow rival',
  'Лучший локальный результат на этой карте:': 'Your best local score on this map:',
  '· {n} {misses} · {mods} · {when}. Сейчас {delta} п.п. к нему.':
    '· {n} {misses} · {mods} · {when}. Now {delta} points against it.',
  'следующая попытка': 'next attempt',
  'цель {acc}%': 'target {acc}%',
  'Этот разбор считает точность, промахи и комбо по сорингам osu!. Паттерны карты и тайминги нажатий смотрит разбор файла .osr ниже — это две разные вещи.':
    'This breakdown counts accuracy, misses and combo from osu! scores. Map patterns and tap timing come from the .osr breakdown below — those are two different things.',
  'файл реплея .osr': 'replay file .osr',
  'Это отдельный разбор по файлу из папки Replays: тапы, стримы и аим. Выше — разбор твоей игры по цифрам, и это разные вещи.':
    'A separate breakdown from a file in the Replays folder: taps, streams and aim. Above is your play read in numbers — different things.',

  // ReplayCard
  стрим: 'stream',
  бёрст: 'burst',
  джамп: 'jump',
  ровно: 'even',
  'osu! ещё не сохранил ни одного реплея.': 'osu! has not saved a replay yet.',
  'Папка Replays пустая — сыграй карту, и файл появится.':
    'The Replays folder is empty — play a map and the file will appear.',
  'Реплей нашёлся, но не читается (возможно, другая версия osu!).':
    'The replay was found but cannot be read (possibly a different osu! version).',
  'Не удалось прочитать реплей.': 'Could not read the replay.',
  'последний .osr': 'latest .osr',
  последний: 'latest',
  'по файлу .osr — где сыпется тап и аим': 'from the .osr file — where taps and aim break down',
  'выбрать .osr': 'choose .osr',
  'папка Replays': 'Replays folder',
  'читаю…': 'reading…',
  'osu! обычно кладёт реплеи в': 'osu! usually puts replays in',
  'сам после доигранной карты. Если папка пустая — нажми «выбрать .osr» и подсунуть файл руками.':
    'itself after a finished map. If the folder is empty, press “choose .osr” and point it at the file by hand.',
  'темп тапа': 'tap rate',
  чередование: 'alternation',
  стримов: 'streams',
  'макс. джамп': 'max jump',
  нажатий: 'taps',
  'детальный разбор не построить: этой карты нет в твоей базе osu!. Скачай её, и разбор появится.':
    'no detailed breakdown: this map is not in your osu! database. Download it and the breakdown will appear.',
  'карта в базе есть, а файла .osu в Songs не нашлось. Итоги из реплея выше всё равно верные.':
    'the map is in the database, but no .osu file was found in Songs. The replay totals above are still correct.',
  'карту не получилось разобрать, но итоги из реплея выше верные.':
    'the map could not be parsed, but the replay totals above are correct.',
  'совет.': 'tip.',
  '{n} {notes}': '{n} {notes}',
  стримы: 'streams',
  джампы: 'jumps',
  '{n} мс': '{n} ms',
  'мало данных для сравнения': 'not enough data to compare',
  'где сыпалось': 'where it broke',
  'в тапах явного провала не нашлось: в стримах окна перекрываются, поэтому такие промахи тут не видны. Итоги выше — из самого реплея.':
    'no clear failure in the taps: stream windows overlap, so those misses do not show here. The totals above come from the replay itself.',
  'ни одного промаха в реплее — сыграно чисто, разбирать нечего.':
    'not a single miss in the replay — a clean run, nothing to break down.',
  'позиции считаны по тапам и сетке карты (окно 50: {window} мс). В самом реплее: {miss} {misses}, 100: {n100}, 50: {n50}. Это официальный счёт из файла.':
    'positions come from taps and the map grid (hit window 50: {window} ms). The replay itself says: {miss} {misses}, 100: {n100}, 50: {n50}. That is the official score from the file.',
  'карта по времени': 'map over time',
  спорно: 'shaky',
  провал: 'broke',
  рано: 'early',
  'тайминг по ходу карты': 'timing through the map',
  поздно: 'late',
  тапы: 'taps',
  'скорость аима': 'aim speed',

  // Progress: star ladder
  'без изменений': 'no change',
  'Ступени появятся, когда в базе будет больше плеев.': 'The ladder appears once there are more plays in the database.',
  'ступени сложности': 'difficulty steps',
  'медиана точности на каждом шаге в ползвезды · пунктир — 92%':
    'median accuracy at each half-star step · the dashed line is 92%',
  'ты здесь · {star}★': 'you are here · {star}★',
  сейчас: 'now',
  цель: 'goal',
  На: 'At',
  'медиана {median}%. Ещё': 'the median is {median}%. Another',
  '{need} п.п.': '{need} points',
  'до 92% — и ступень станет комфортной. Работай на {lo}–{hi}★, пока цифра не выровняется.':
    'to 92% — and the step becomes comfortable. Work at {lo}–{hi}★ until the number levels out.',
  'Выше комфорта всё уже держится на 92%+. Следующая ступень откроется сама — просто играй.':
    'Everything above comfort already holds at 92%+. The next step opens on its own — just play.',
  'Пока мало данных, чтобы отметить комфорт. Сыграй несколько карт одной сложности подряд.':
    'Not enough data to mark comfort yet. Play a few maps of the same difficulty in a row.',

  // Progress: momentum
  динамика: 'momentum',
  'точность по дням': 'accuracy by day',
  'Пока один-два дня с плеями. Сыграй ещё пару сессий — здесь появится линия точности по дням, и будет видно, растёт она или стоит.':
    'Only a day or two with plays so far. Play a couple more sessions — the accuracy line by day appears here, and you will see whether it grows or stalls.',
  было: 'then',
  прирост: 'gain',
  'п.п. вверх': 'points up',
  'п.п. вниз': 'points down',
  'точность по дням · {n} активных {days} за месяц': 'accuracy by day · {n} active {days} this month',
  вверх: 'up',
  вниз: 'down',
  'С {day} точность поднялась с {from}% до {to}% — это': 'Since {day} accuracy went from {from}% to {to}% — that is',
  'за {days} игровых дней и {plays} плеев. Лучший день — {best}: {bestAcc}% и {bestPlays} {notes}.':
    'over {days} play days and {plays} plays. Best day is {best}: {bestAcc}% and {bestPlays} {notes}.',
  'Первый день — один плей, так что смотри на линию, а не на цифру.':
    'The first day is a single play, so watch the line, not the number.',

  // Progress: next step banner
  '{star}★ · ещё {need} п.п. до комфорта': '{star}★ · {need} points to comfort',
  'Сейчас на этой ступени медиана {median}%. Держи 92% на {lo}–{hi}★ — тогда {star}★ перестанет быть подвигом.':
    'Right now the median at this step is {median}%. Hold 92% at {lo}–{hi}★ — then {star}★ stops being a feat.',

  // Month labels
  янв: 'Jan',
  фев: 'Feb',
  мар: 'Mar',
  апр: 'Apr',
  мая: 'May',
  июн: 'Jun',
  июл: 'Jul',
  авг: 'Aug',
  сен: 'Sep',
  окт: 'Oct',
  ноя: 'Nov',
  дек: 'Dec',

  // Profile: labels from module-level records
  мышь: 'mouse',
  планшет: 'tablet',
  тачпад: 'touchpad',
  'не указано': 'not set',
  'одним пальцем': 'one finger',
  чередую: 'alternating',
  'двумя руками': 'two hands',
  'по-разному': 'it depends',
  pp: 'pp',
  стабильность: 'consistency',
  скорость: 'speed',
  'в кайф': 'for fun',

  // Profile: fact tags and text
  полночь: 'midnight',
  полдень: 'noon',
  музыка: 'music',
  вкус: 'taste',
  заезжено: 'on repeat',
  ночь: 'night',
  'час пик': 'peak hour',
  'лучшее время': 'best time',
  'в картах': 'in maps',
  рекорд: 'record',
  жемчужины: 'gems',
  марафон: 'marathon',
  'плеев на {artist}. Это {share}% твоих плеев. {tail}': 'plays of {artist}. That is {share}% of your plays. {tail}',
  'Часто возвращаешься к этому артисту.': 'You come back to this artist often.',
  'Но вкус не зациклен на одном.': 'But your taste is not stuck on one.',
  'разных артистов на {plays} плеев. {tail}': 'different artists across {plays} plays. {tail}',
  'Плейлист длиннее, чем сессия.': 'The playlist is longer than any session.',
  'И новое пробуешь, и старое не бросаешь.': 'You try new things and keep the old ones.',
  'Круг узкий: играешь в основном одних артистов.': 'Narrow circle: mostly the same artists.',
  'раз сыграна «{title}».': 'plays of “{title}”.',
  'плеев после 22:00 ({share}%).': 'plays after 22:00 ({share}%).',
  'чаще всего садишься играть.': 'when you most often sit down to play.',
  'медиана {acc}% по {n} заходам — на {diff} п.п. выше обычной. Если можешь, садись в это время.':
    'median {acc}% across {n} runs — {diff} points above your usual. If you can, play at this time.',
  '{n} ч': '{n} h',
  'чистого времени. Это {days} {dayWord}. Можно было выучить язык, но зато стримы.':
    'of clean play time. That is {days} {dayWord}. You could have learned a language, but instead: streams.',
  '«{title}» от {artist}. Лучшая точность среди всех плеев.':
    '“{title}” by {artist}. Your best accuracy across all plays.',
  '«{title}». Лучшая точность среди всех плеев.': '“{title}”. Your best accuracy across all plays.',
  'карт лежат в библиотеке и ни разу не открывались. Например, «{title}».':
    'maps sit in your library and were never opened. For example, “{title}”.',
  'одна из них': 'one of them',
  'плеев за день {day}. Личный рекорд по числу плеев.': 'plays in one day, {day}. Your personal record for play count.',

  // Profile: music portrait
  'Чаще всего играешь {artists}. На них {share}% всех плеев. {tail}':
    'You mostly play {artists}. They make up {share}% of all your plays. {tail}',
  'Круг узкий: ты возвращаешься к одним и тем же артистам.': 'Narrow circle: you return to the same artists.',
  'Круг широкий: тебе заходит почти всё, что попадает в руки.':
    'Wide circle: almost everything you pick up lands well.',
  'Из отдельных карт чаще всего возвращаешься к {tracks}.': 'Among single maps you come back to {tracks} most often.',
  'Сам ты говоришь, что слушаешь: {music}.': 'You say you listen to {music}.',
  'Пока мало данных для музыкального портрета. Сыграй ещё несколько карт и обнови сканирование.':
    'Not enough data for a music portrait yet. Play a few more maps and rescan.',
  'музыкальный портрет': 'music portrait',
  'по числу плеев на разных картах, без ИИ': 'by play count across different maps, no AI',
  'Артисты появятся после сканирования.': 'Artists will appear after a scan.',

  // Profile: goal card and page
  'Сначала просканируй osu!, чтобы я мог показать прогресс к цели.':
    'Scan osu! first so progress toward your goal can be shown.',
  'медиана точности по всем плеям': 'median accuracy across all plays',
  'разрыв лучший/медиана {gap} п.п.': 'best/median gap: {gap} points',
  'медиана на быстрых картах': 'median on fast maps',
  '{pp} pp сейчас': '{pp} pp now',
  'играть в кайф': 'play for fun',
  'Без цифры. Просто следи, чтобы точность не падала ниже 90% на комфорте.':
    'No number. Just keep accuracy from dropping below 90% at your comfort level.',
  'из {value}': 'of {value}',
  игрок: 'player',
  'цель:': 'goal:',
  ранг: 'rank',
  часов: 'hours',
  'интересные факты': 'notable facts',
  'всё считается по твоим скорам': 'everything comes from your scores',
  'как это считается': 'how this is computed',
  'Всё, что видно на этой странице, считается по твоим локальным скорам и сохраняется в':
    'Everything on this page is computed from your local scores and stored in',
  '. Никакой ИИ и облака: только твои цифры и немного здравого смысла.':
    '. No AI and no cloud: just your numbers and a little common sense.',
  пересканировать: 'rescan',
  'Локальные данные не прочитаны. Проверь папку osu! и запусти сканирование.':
    'Local data was not read. Check the osu! folder and run a scan.',
};
