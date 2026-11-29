/**
 * English for the training run: the Campaign screen and the Finale overlay.
 * Keys are the exact Russian strings used as source text.
 */
export const enPlan: Record<string, string> = {
  // ── Campaign: stage arithmetic ──
  '{acc}% · {miss} {misses}': '{acc}% · {miss} {misses}',
  'Ещё раз — и зачтётся.': 'One more clean try and it counts.',
  'До зачёта: +{acc} п.п. точности и −{miss} {misses}.': 'To pass: +{acc} pp accuracy and {miss} {misses} fewer.',
  'До зачёта: +{acc} п.п. точности.': 'To pass: +{acc} pp accuracy.',
  'До зачёта: −{miss} {misses}.': 'To pass: {miss} {misses} fewer.',
  'Критерии этого этапа посчитаны до обновления правил — пересобери забег.':
    'This stage was worked out before the rules changed. Rebuild the run.',

  // Why block: the map
  'Карта.': 'Map.',
  'Новая карта выше комфорта.': 'A new map above your comfort.',
  'Знакомая карта рядом с комфортом.': 'A familiar map near your comfort.',
  'Шаг выше комфорта.': 'A step above your comfort.',
  'Цель — полоса {lo}–{hi}★ при комфорте {comfort}★, сама карта {stars}★ с учётом {mod} (×{factor}).':
    'Target band {lo}–{hi}★ at comfort {comfort}★, the map itself {stars}★ with {mod} (×{factor}).',
  'Цель — полоса {lo}–{hi}★ при комфорте {comfort}★, сама карта {stars}★.':
    'Target band {lo}–{hi}★ at comfort {comfort}★, the map itself {stars}★.',
  'Длина {length}, карта подобрана в osu!.': 'Length {length}, the map came from osu!.',
  'Длина {length}, карта из твоей базы.': 'Length {length}, the map is from your library.',

  // Why block: accuracy
  'Точность.': 'Accuracy.',
  'на {stars}★ ты обычно даёшь {acc}% — это по {runs} заходам. Надбавка +{head} п.п., итого цель {target}%.':
    'On {stars}★ you usually land {acc}%, over {runs} runs. A +{head} pp bump, so the target is {target}%.',
  'на {stars}★ ты обычно даёшь {acc}% — это по {runs} заходам. Надбавки нет — сложность и так выше, итого цель {target}%.':
    'On {stars}★ you usually land {acc}%, over {runs} runs. No bump, the map is harder anyway, so the target is {target}%.',
  'кривой пока мало данных, за базу взята {base}%. Надбавка +{head} п.п., итого цель {target}%.':
    'The curve has little data so far, so the base is {base}%. A +{head} pp bump, so the target is {target}%.',
  'кривой пока мало данных, за базу взята {base}%. Надбавки нет — сложность и так выше, итого цель {target}%.':
    'The curve has little data so far, so the base is {base}%. No bump, the map is harder anyway, so the target is {target}%.',

  // Why block: misses
  'Промахи.': 'Misses.',
  'Твой обычный процент {rate}% × ≈{notes} нот ≈ {usual}, плюс {cushion} запаса → лимит {limit} (ограничили диапазоном 2–15).':
    'Your usual miss rate {rate}% × about {notes} notes ≈ {usual}, plus {cushion} spare → limit {limit} (clamped to the 2–15 range).',
  'Твой обычный процент {rate}% × ≈{notes} нот ≈ {usual}, плюс {cushion} запаса → лимит {limit}.':
    'Your usual miss rate {rate}% × about {notes} notes ≈ {usual}, plus {cushion} spare → limit {limit}.',
  'После двух провалов цель снижается до 0.6% и лимит вырастает на один.':
    'After two fails the target drops to 0.6% and the limit grows by one.',

  // Archive
  'архив забегов · последние 12': 'run archive · last 12',
  'смотреть финал →': 'see the finale →',

  // Verdict
  'заметно прибавил': 'clearly better',
  'на тех же картах точность выросла на {delta} п.п. — это уже не дрожание рук, а привычка.':
    'Accuracy on the same maps went up {delta} pp. That is not shaky hands any more, it is habit.',
  прибавил: 'you improved',
  'плюс {delta} п.п. к первой попытке. Ровно то, что даёт спокойный повтор, а не новый скилл.':
    '{delta} pp on top of your first attempt. That is what a calm retry gives you, not a new skill.',
  освоился: 'settled in',
  'цифры почти те же (+{delta} п.п.). Карты перестали пугать, но потолок пока не сдвинулся.':
    'The numbers barely moved (+{delta} pp). The maps stopped being scary, but the ceiling has not moved.',
  'потолок рядом': 'the ceiling is close',
  'на этих картах прибавки нет. Это не провал: значит, пора брать новые, а не дожимать старые.':
    'No gain on these maps. That is not a failure: it means it is time for new ones, not for squeezing the old ones.',
  'Улучшил {improved} из {total} карт. Считаю первую и лучшую попытку на каждой — поэтому часть прибавки это разогрев, а не новый скилл. Настоящий рост покажет только карта, которую ты ещё не играл.':
    'Improved on {improved} of {total} maps. I compare the first and the best attempt on each, so part of the gain is warming up, not a new skill. Only a map you have never played shows real growth.',
  'показать финал': 'show the finale',

  // Notes and messages
  'Собрать забег не вышло: база карт не прочитана. Загляни в настройки и запусти сканирование.':
    "Couldn't build the run: the map library was not read. Open Settings and run a scan.",
  'Собрать забег не вышло: {error}.': "Couldn't build the run: {error}.",
  '«{title}» ушла в osu!, он импортирует сам. Через пару секунд можно жать «в osu!».':
    '“{title}” went to osu! and it imports the map itself. In a couple of seconds you can hit “in osu!”.',
  'Карта в загрузках, но osu! файл не подхватил. Открой его вручную из папки загрузок.':
    'The map is in Downloads, but osu! did not pick the file up. Open it by hand from the downloads folder.',
  'Скачать не вышло{reason}. Открою страницу карты в браузере.':
    "Couldn't download{reason}. Opening the map page in your browser.",
  'Скачать не вышло: {error}.': "Couldn't download: {error}.",
  'osu! coach — забег {date}': 'osu! coach — run {date}',
  'Коллекция создана: {maps} {word}.': 'Collection created: {maps} {word}.',
  'Пропущено: {titles}. Эти карты ещё не скачаны. Скачай, пересканируй и нажми снова.':
    'Skipped: {titles}. Those maps are not downloaded yet. Download them, rescan and press again.',
  'Карт забега пока нет в базе osu!. Скачай их, пересканируй и нажми снова.':
    'The run maps are not in your osu! library yet. Download them, rescan and press again.',
  'Не вышло: {error}.': "Couldn't do that: {error}.",
  ошибка: 'error',
  'Карта заменена с той же целью по сложности. Старые попытки сбросились — они были на другой карте.':
    'The map was swapped for one with the same difficulty target. Old attempts are cleared: they were on a different map.',
  'В этой полосе не нашлось другой свободной карты. Попробуй «другие» в поиске карт.':
    'No other free map in this band. Try “others” in map search.',
  'Заменить не вышло: {error}.': "Couldn't swap: {error}.",
  'Подобрать другую карту из этой же полосы': 'Pick another map from the same band',

  // Empty state and intro
  'Забег пока не собрать': 'No run to build yet',
  'Сначала прочитай базу osu! — этапы собираются из твоих карт и твоего комфорта.':
    'Read your osu! library first. Stages are built from your maps and your comfort.',
  'собираю забег…': 'building the run…',
  'забег на вечер': 'an evening run',
  'До семи карт подряд, от твоего комфорта и выше. Цель по точности и промахам считается из твоих же результатов, а не из таблицы сложности. Ретраи без лимита, в зачёт идёт лучшая попытка.':
    'Up to seven maps in a row, starting at your comfort and above. The accuracy and miss targets come from your own results, not from a difficulty table. Retries are unlimited, and the best attempt counts.',
  'Этапы отмечаются сами, как только osu! запишет счёт. Финальную подберу в osu!, если есть сеть и ключи; иначе возьму из твоей базы.':
    'Stages tick themselves off once osu! records the score. The last map comes from osu! when there is a network and keys; otherwise it comes from your library.',
  'собрать забег': 'build a run',

  // Run header
  'забег ·': 'run ·',
  'из {total}': 'of {total}',
  'комфорт {comfort}★ · база точности {base}% · ≈{minutes} {word}':
    'comfort {comfort}★ · accuracy base {base}% · ≈{minutes} {word}',
  модов: 'mods',
  ' · звёзды с учётом {mod} ×{factor}': ' · stars with {mod} ×{factor}',
  ' · {n} {word} подряд': ' · {n} {word} in a row',
  'в коллекцию osu!': 'to an osu! collection',
  'этап {index} · {title} [{diff}]': 'stage {index} · {title} [{diff}]',
  '{value} п.п.': '{value} pp',

  // Stage cards
  'лучшая {acc}%': 'best {acc}%',
  скрыть: 'hide',
  почему: 'why',
  'полоса {lo}–{hi}★, карта {stars}★': 'band {lo}–{hi}★, map {stars}★',
  точность: 'accuracy',
  промахов: 'misses',
  '≈{notes} нот': '≈{notes} notes',
  'твой уровень ≈ {acc}%': 'your level ≈ {acc}%',
  'новая карта': 'new map',
  'скрыть объяснение': 'hide the reasoning',
  'почему эта карта': 'why this map',
  'Пока не зачтено. Лучшая попытка: {best}.': 'Not passed yet. Best attempt: {best}.',
  'Сыграй карту. Этап отметится сам, как только osu! запишет счёт — реплей и кнопки не нужны.':
    'Play the map. The stage ticks off by itself once osu! records the score: no replay or buttons needed.',
  'план отпустил: {n} {word} до 0.6% и одному промаху, потому что накопилось по два провала.':
    'The plan eased off: 0.6% and a single miss allowed, {n} {word} in a row, because two fails piled up.',
  'качаю…': 'downloading…',
  'скачать карту': 'download the map',
  'в osu!': 'in osu!',
  'ищу…': 'searching…',
  'заменить карту': 'swap the map',
  'подобрана под твой вкус': 'picked to your taste',
  'из твоей базы — osu! API сейчас недоступен': 'from your library: the osu! API is down',
  'новая карта не нашлась — эта из твоей базы': 'no new map found, this one is from your library',

  // Records and footer
  'личные рекорды': 'personal bests',
  '{n} {word}': '{n} {word}',
  'собрать забег заново': 'build the run again',
  'поискать новые карты': 'look for new maps',

  // ── Finale ──
  'итог забега': 'run summary',
  'забег пройден': 'run complete',
  'этапов закрыто': 'stages cleared',
  прибавка: 'gain',
  'первая → лучшая': 'first → best',
  'чистых карт': 'clean maps',
  '{clean} из {total}': '{clean} of {total}',
  'без единого промаха': 'not a single miss',
  'средняя точность': 'average accuracy',
  'по лучшим попыткам': 'over best attempts',
  'сильнейшая карта': 'strongest map',
  'ни одного за забег': 'none this run',
  'за весь забег': 'across the run',
  попыток: 'attempts',
  '{n} {word} на {maps} карт': '{n} {word} over {maps} maps',
  времени: 'time taken',
  'между первой и последней попыткой': 'between first and last attempt',
  'попыток пока не было': 'no attempts yet',
  '{maps} карт · {attempts} {word}': '{maps} maps · {attempts} {word}',
  'Картинка в буфере — вставь в Discord или Telegram.':
    'The image is in your clipboard. Paste it into Discord or Telegram.',
  'Не получилось положить в буфер: {error} — скачай файл ниже.':
    "Couldn't put it on the clipboard: {error}. Download the file below.",
  'Не получилось положить в буфер — скачай файл ниже.': "Couldn't put it on the clipboard. Download the file below.",
  'рисую карточку…': 'drawing the card…',
  поделиться: 'share',
  закрыть: 'close',
  'Esc — закрыть. Открыть снова можно в «Плане».': 'Esc closes it. Open it again from “Plan”.',
  'скачать PNG': 'download PNG',
};
