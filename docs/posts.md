# Черновики постов

Тон везде один: сделал для себя, может пригодиться. Без «revolutionize your practice».
Ссылка: https://github.com/mensori-dev/osu-coach (лендинг: https://mensori-dev.github.io/osu-coach/).

## r/osugame (English)

**I built a local osu! coach that reads my own scores.db — no AI, no telemetry**

I kept guessing whether a bad session was fatigue, a warm-up problem, or a map that is simply
too hard. So I built a small Windows app next to osu! stable.

What it does:

- live accuracy, combo, UR and pp via tosu;
- breaks down the last 10 plays against your own accuracy curve;
- parses `.osr` replays and shows where it fell apart (streams vs jumps);
- runs a 7-map "session" with targets from your own numbers;
- finds new maps by your taste (genre/language/artist), not by someone else's popularity.

It reads `osu!.db`, `scores.db` and `collection.db` locally. No account, no cloud, no telemetry.
osu! API keys are optional and only for profile/search.

Requires osu! stable + tosu. Lazer is not supported and I won't pretend it is.

Free, MIT, source and installer: https://github.com/mensori-dev/osu-coach
I'd love feedback, especially where the numbers disagree with what you feel in-game.

## osu! forum → Fan-made tools (English)

**osu! Coach — local practice analysis for stable**

A desktop companion for osu! stable (Windows). It watches a live play through tosu and reads your
local database, so everything is computed from your own scores: an accuracy curve by star rating,
play-by-play verdicts, a replay heat strip, and a seven-map session with honest pass criteria
(your accuracy, your miss budget, relief after repeated fails).

No AI, no telemetry, no account. Optional osu! API keys unlock the profile and online map search.
Source and builds: https://github.com/mensori-dev/osu-coach

## Telegram / Discord (Russian)

Сделал тренера для osu! stable: он смотрит твой живой плей через tosu, читает локальную базу и
показывает, где именно сыпется — по стримам, джампам и времени, а не «играй лучше».

Есть забег на вечер: семь карт, цели по точности и промахам считаются из твоих же результатов.
Плюс разборы последних игр, кривая навыка, подбор карт под вкус и оверлей с целью поверх игры.

Без ИИ, аккаунта и телеметрии. Нужен osu! stable и tosu, lazer не поддерживается.
Бесплатно, исходники открыты: https://github.com/mensori-dev/osu-coach

## VK (Russian)

Надоело угадывать, почему сессия не идёт? Собрал приложение для osu! stable: живая точность,
разбор последних игр, кривая навыка и забег на семь карт с целями из твоих же скоров.
Всё локально, без ИИ и телеметрии. Нужен tosu, lazer не поддерживается.
https://github.com/mensori-dev/osu-coach

## Ответы на частые вопросы (для комментариев)

- «Почему не lazer?» — другая структура данных, обещать поддержку без проверки не буду.
- «Это читы?» — нет: приложение только читает базы и tosu, в игру ничего не пишет, кроме
  коллекции по кнопке и при закрытом osu!.
- «Откуда цифры?» — из `scores.db` и твоего лога; на экране всегда видно, на чём они основаны.
- «Есть телеметрия?» — нет. Экспорт диагностики ручной, файл выбираешь сам.
