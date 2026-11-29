import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { Bootstrap, FreshPlay, ScanBucket, ScanPlay, ScanResult } from '../types';
import { accTone, fmtNum, fmtTime, plural } from '../utils';
import { locale, useT } from '../i18n';
import { IconArrowRight, IconClose, IconRefresh, IconSpark, IconStar, IconTarget } from './Icons';
import { PreviewButton } from './Preview';
import { ReplayCard } from './ReplayCard';
import { openInOsu } from '../openMap';

interface Props {
  boot: Bootstrap;
  fresh: FreshPlay | null;
  /** Set by «открыть разбор» on the results screen: which play to show. */
  focus?: { id: number; at: number } | null;
  onScan: () => void;
}

// Dismissed for the rest of the session: switching tabs remounts the screen,
// but a closed hint should stay closed.
let fatigueDismissed = false;

const MOD_LABEL: Record<string, string> = {
  NM: 'NM',
  HD: 'HD',
  HR: 'HR',
  DT: 'DT',
  EZ: 'EZ',
  FL: 'FL',
  HT: 'HT',
  NC: 'NC',
  SO: 'SO',
  SD: 'SD',
  PF: 'PF',
};

type T = ReturnType<typeof useT>;

function when(at: number, t: T): string {
  if (!at) return t('только что');
  return new Date(at).toLocaleString(locale(), {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function modsText(mods: string[]): string {
  if (!mods.length) return 'NM';
  return mods.map((mod) => MOD_LABEL[mod] ?? mod).join('');
}

/** Expected accuracy on this star rating, from the player's own buckets. */
function expectedAcc(buckets: ScanBucket[] | undefined, stars: number | null) {
  if (!buckets?.length || stars == null) return null;
  const sorted = [...buckets].filter((bucket) => bucket.count > 0).sort((a, b) => a.star - b.star);
  if (!sorted.length) return null;

  let best = sorted[0];
  for (const bucket of sorted) {
    if (Math.abs(bucket.star - stars) < Math.abs(best.star - stars)) best = bucket;
  }
  return best.median || best.acc || null;
}

interface Verdict {
  tone: 'good' | 'ok' | 'bad';
  title: string;
  text: string;
  advice: string;
}

function verdictFor(play: ScanPlay, expected: number | null, repeated: number, t: T): Verdict {
  const delta = expected == null ? null : play.acc - expected;

  if (play.miss >= 5) {
    return {
      tone: 'bad',
      title: t('миссы съели карту'),
      text: t('Промахов {n}. При такой точности {acc}% комбо рвётся постоянно, и pp уходит в ноль.', {
        n: play.miss,
        acc: fmtNum(play.acc, 2),
      }),
      advice: t(
        'Скинь 0.2–0.3★ и сыграй эту же карту на чистоту. Один прогон без миссов даст больше, чем пять с промахами.',
      ),
    };
  }

  if (delta != null && delta >= 1.5 && play.miss === 0) {
    return {
      tone: 'good',
      title: t('сильнее обычного'),
      text: t('Точность {acc}% — на {delta} пункта выше твоего обычного уровня на {stars}★.', {
        acc: fmtNum(play.acc, 2),
        delta: fmtNum(delta, 1),
        stars: fmtNum(play.stars ?? 0, 1),
      }),
      advice: t('Закрепляй: сыграй её ещё 2–3 раза, пока результат стабильный. Потом можно шагнуть на +0.2★.'),
    };
  }

  if (delta != null && delta <= -1.5) {
    return {
      tone: 'bad',
      title: t('ниже твоего уровня'),
      text: t('Точность {acc}% — на {delta} пункта ниже обычного.', {
        acc: fmtNum(play.acc, 2),
        delta: fmtNum(Math.abs(delta), 1),
      }),
      advice:
        play.miss > 0
          ? t('Сначала убери промахи: играй медленнее по рукам, а не по глазам. Карта пока не твоя.')
          : t('Скорее всего устал или карта неудобная по ритму. Вернись к ней в начале сессии, на свежих руках.'),
    };
  }

  if (play.miss > 0) {
    return {
      tone: 'ok',
      title: t('почти, но промахи'),
      text:
        play.miss === 1
          ? t('Точность {acc}% держится, но {n} {misses} ломает комбо.', {
              acc: fmtNum(play.acc, 2),
              n: play.miss,
              misses: plural(play.miss, 'промах', 'промаха', 'промахов'),
            })
          : t('Точность {acc}% держится, но {n} {misses} ломают комбо.', {
              acc: fmtNum(play.acc, 2),
              n: play.miss,
              misses: plural(play.miss, 'промах', 'промаха', 'промахов'),
            }),
      advice: t('Найди место, где сыпешься: обычно это самый плотный участок. Прогони карту в редакторе или на 0.9x.'),
    };
  }

  return {
    tone: 'ok',
    title: t('ровно, в своём коридоре'),
    text:
      expected == null
        ? t('Точность {acc}%, промахов нет.', { acc: fmtNum(play.acc, 2) })
        : t('Точность {acc}% при обычных {expected}% на этой сложности.', {
            acc: fmtNum(play.acc, 2),
            expected: fmtNum(expected, 1),
          }),
    advice:
      repeated > 15
        ? t('Ты играешь её часто. Попробуй соседнюю карту того же маппера — навык перенесётся, а свежесть вернётся.')
        : t('Это рабочий результат. Чтобы росло, добавь чуть больше скорости или длины, а не сложности.'),
  };
}

function goalAcc(play: ScanPlay, expected: number | null): number {
  const base = expected == null ? play.acc + 2 : Math.max(play.acc + 1, expected);
  return Math.min(99.5, base);
}

/** Three concrete things to try on the next run. Deterministic, same numbers as the verdict. */
function nextSteps(play: ScanPlay, expected: number | null, t: T): string[] {
  const stars = play.stars ?? 3.5;

  if (play.miss > 0) {
    return [
      t('Сбрось до {stars}★ — на этой сложности миссы ещё лезут.', {
        stars: fmtNum(Math.max(1.5, stars - 0.3), 1),
      }),
      t('Цель — ноль промахов и {acc}% точности.', {
        acc: fmtNum(Math.min(99.5, Math.max(play.acc + 2, expected ?? play.acc + 2)), 1),
      }),
      t('Три карты подряд без миссов, и только потом возвращайся сюда.'),
    ];
  }

  if (play.acc < 95) {
    return [
      t('Комбо чистое — не хватает ритма. Слушай бит, а не смотри на круги.'),
      t('Держи {acc}% — это уже следующий уровень.', {
        acc: fmtNum(Math.min(99.5, play.acc + 1.5), 1),
      }),
      t('Одна карта на +0.2★ за сессию, без спешки.'),
    ];
  }

  return [
    t('Держи эту же карту — {acc}% уже рядом.', {
      acc: fmtNum(Math.min(99.5, play.acc + 1), 1),
    }),
    t('Добавь одну карту на +0.2★: комбо и точность держатся.'),
    t('Не гонись за pp — сначала стабильность на этой сложности.'),
  ];
}

export function PlaysView({ boot, fresh, focus, onScan }: Props) {
  const t = useT();
  const scan = boot.scan;
  const [picked, setPicked] = useState<{ id: number; at: number } | null>(null);
  const [mapNote, setMapNote] = useState('');
  const [opening, setOpening] = useState(false);
  const [fatigueHidden, setFatigueHidden] = useState(fatigueDismissed);
  const detailRef = useRef<HTMLDivElement>(null);

  // A run that osu! has not written to scores.db yet. Once the db has it,
  // the db copy wins and the in-memory one is dropped.
  const showFresh = useMemo(() => {
    if (!fresh) return false;
    return !(scan?.recent ?? []).some((play) => play.id === fresh.id && Math.abs(play.acc - fresh.acc) < 0.01);
  }, [fresh, scan]);

  const recent = useMemo<ScanPlay[]>(() => {
    const base = scan?.recent ?? [];
    const freshRow = showFresh && fresh ? [fresh] : [];
    return [...freshRow, ...base].slice(0, 10);
  }, [scan, fresh, showFresh]);

  const byId = useMemo(() => new Map((scan?.maps ?? []).map((map) => [map.id, map])), [scan]);

  const selected = useMemo(() => {
    if (!recent.length) return null;
    // A row click wins until a newer «открыть разбор» arrives with its own id.
    const selectedId = focus && (!picked || picked.at < focus.at) ? focus.id : (picked?.id ?? null);
    return recent.find((play) => play.id === selectedId) ?? recent[0];
  }, [recent, focus, picked]);

  const meta = useMemo(() => {
    if (!selected) return undefined;
    const known = byId.get(selected.id);
    if (known) return known;
    if (showFresh && fresh && selected.id === fresh.id) {
      return {
        setId: fresh.setId,
        bpm: fresh.bpm,
        ar: fresh.ar,
        drainTime: fresh.drainTime,
        plays: 0,
        bestAcc: 0,
      };
    }
    return undefined;
  }, [byId, selected, showFresh, fresh]);

  // The previous run on the same map, not the previous row in the list. The
  // full local log keeps it even when it happened months ago.
  const previous = useMemo(() => {
    if (!selected?.at) return null;
    const log = scan?.playLog ?? [];
    const index = log.findIndex((play) => play.id === selected.id && play.at < selected.at);
    return index >= 0 ? log[index] : null;
  }, [scan?.playLog, selected]);

  // Best local score on this map before the selected run, with its mods and
  // date. Not a leaderboard: just the player's own ceiling for this map.
  const bestEver = useMemo(() => {
    if (!selected?.at) return null;
    return (scan?.playLog ?? [])
      .filter((play) => play.id === selected.id && play.at < selected.at)
      .reduce<NonNullable<ScanResult['playLog']>[number] | null>(
        (best, play) => (!best || play.acc > best.acc ? play : best),
        null,
      );
  }, [scan?.playLog, selected]);

  // Soft fatigue signal from measurable things only: accuracy drop and UR
  // growth across recent runs. Never a diagnosis, always a suggestion.
  const fatigue = useMemo(() => {
    const log = scan?.playLog ?? [];
    if (log.length < 10) return null;
    const recentRows = log.slice(0, 5);
    const before = log.slice(5, 15);
    if (!before.length) return null;
    const mean = (rows: typeof recentRows, key: 'acc' | 'ur') => {
      const values = rows.map((play) => play[key]).filter((value): value is number => typeof value === 'number');
      return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
    };
    const accNow = mean(recentRows, 'acc');
    const accBefore = mean(before, 'acc');
    const urNow = mean(recentRows, 'ur');
    const urBefore = mean(before, 'ur');
    const drop = accNow != null && accBefore != null ? accBefore - accNow : 0;
    const urRise = urNow != null && urBefore != null ? urNow - urBefore : 0;
    if (drop < 1.5 && urRise < 8) return null;
    return { drop, urRise };
  }, [scan?.playLog]);

  const fatigueText = fatigue
    ? t(
        'последние пять заходов: {acc}, {ur}. Похоже, руки забились или пошел тильт. Перерыв 10 минут или карта полегче — вернёмся свежими.',
        {
          acc:
            fatigue.drop >= 0.1 ? t('точность −{n} п.п.', { n: fmtNum(fatigue.drop, 1) }) : t('точность почти та же'),
          ur: fatigue.urRise >= 1 ? `UR +${fmtNum(fatigue.urRise, 0)}` : t('UR без роста'),
        },
      )
    : null;

  // «Открыть разбор» from the results screen should land on that run, not on
  // whatever happened to be selected last. Selection itself is derived above;
  // this only brings the card into view.
  useEffect(() => {
    if (!focus) return;
    const timer = window.setTimeout(
      () => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      160,
    );
    return () => window.clearTimeout(timer);
  }, [focus]);

  if (!scan?.ok) {
    return (
      <div className="bd fade-in">
        <div className="card maps-empty">
          <IconTarget size={22} />
          <b>{t('Пока нечего разбирать')}</b>
          <p className="note">{t('Сначала прочитай базу osu! — тогда появятся последние игры.')}</p>
          <button className="btn" onClick={onScan}>
            {t('сканировать')}
          </button>
        </div>
      </div>
    );
  }

  if (!recent.length) {
    return (
      <div className="bd fade-in">
        <div className="card maps-empty">
          <IconTarget size={22} />
          <b>{t('Игр пока нет')}</b>
          <p className="note">{t('Сыграй пару карт, и здесь появятся разборы последних десяти.')}</p>
        </div>
      </div>
    );
  }

  const expected = expectedAcc(scan.buckets, selected?.stars ?? null);
  const verdict = selected ? verdictFor(selected, expected, meta?.plays ?? 0, t) : null;

  return (
    <div className="bd fade-in">
      <div className="bd-head">
        <div>
          <div className="card-title">{t('разборы игр')}</div>
          <div className="maps-stats">
            <span>
              {t('последние')} <b>{recent.length}</b> {plural(recent.length, 'игра', 'игры', 'игр')}
            </span>
            <span>{showFresh ? t('свежая — уже из tosu') : t('без ИИ, только цифры')}</span>
          </div>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {fatigue && !fatigueHidden && (
            <motion.div
              key={fatigueText}
              className="card bd-fatigue"
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <IconRefresh size={15} />
              <div className="bd-fatigue-text">
                <b>{t('привал, а не героизм')}</b>
                <p>{fatigueText}</p>
              </div>
              <button
                className="bd-fatigue-close"
                aria-label={t('скрыть подсказку')}
                title={t('скрыть')}
                onClick={() => {
                  fatigueDismissed = true;
                  setFatigueHidden(true);
                }}
              >
                <IconClose size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      <div className="bd-grid">
        <div className="card bd-list">
          {recent.map((play) => (
            <button
              key={`${play.id}-${play.at}`}
              className={'bd-row tone-' + accTone(play.acc) + (selected?.at === play.at ? ' on' : '')}
              onClick={() => {
                setPicked({ id: play.id, at: Date.now() });
                setMapNote('');
              }}
            >
              <div className="bd-row-main">
                <b>{play.title}</b>
                <span>
                  {play.artist || t('карта не в базе')}
                  {play.diff ? ` · [${play.diff}]` : ''}
                </span>
              </div>
              <div className="bd-row-facts">
                <span className="bd-acc">{fmtNum(play.acc, 2)}%</span>
                {play.stars ? <span>{fmtNum(play.stars, 1)}★</span> : null}
                <span className={play.miss > 0 ? 'bd-miss' : 'bd-clean'}>
                  {play.miss > 0 ? `${play.miss} miss` : 'FC'}
                </span>
              </div>
              <div className="bd-row-time">{when(play.at, t)}</div>
            </button>
          ))}
        </div>

        {selected && verdict && (
          <div className="card bd-detail" ref={detailRef}>
            <div className="bd-detail-top">
              <div className="bd-title-wrap">
                <div className="bd-title">{selected.title}</div>
                <div className="bd-sub">
                  {selected.artist || t('карта не в базе')}
                  {selected.diff ? ` · [${selected.diff}]` : ''}
                  {selected.mapper ? ` · ${selected.mapper}` : ''}
                </div>
                <div className="bd-tags">
                  {selected.stars ? <span>{fmtNum(selected.stars, 2)}★</span> : null}
                  {meta && <span>{Math.round(meta.bpm)} BPM</span>}
                  {meta && <span>AR {fmtNum(meta.ar, 1)}</span>}
                  <span>{modsText(selected.mods)}</span>
                  <span>
                    {meta?.plays
                      ? t('{n} {times}', {
                          n: meta.plays,
                          times: plural(meta.plays, 'раз', 'раза', 'раз'),
                        })
                      : t('первый раз')}
                  </span>
                </div>
              </div>
              <div className="bd-actions">
                <PreviewButton setId={meta?.setId ?? 0} size={12} label={t('трек')} />
                <button
                  className="btn ghost bd-open"
                  disabled={!selected.id || opening}
                  title={selected.id ? t('Открыть карту в osu!') : t('Карты нет в базе osu! — открывать нечего')}
                  onClick={() => {
                    if (!selected.id || opening) return;
                    setMapNote('');
                    setOpening(true);
                    void openInOsu({ id: selected.id, title: selected.title }).then((note) => {
                      setOpening(false);
                      if (note) setMapNote(note.text);
                    });
                  }}
                >
                  <IconArrowRight size={14} /> {opening ? t('открываю…') : t('в osu!')}
                </button>
              </div>
            </div>

            {mapNote && <div className="bd-open-note">{mapNote}</div>}

            <div className={'bd-hero ' + verdict.tone}>
              <span className="bd-hero-mark">
                {verdict.tone === 'bad' ? <IconTarget size={19} /> : <IconSpark size={19} />}
              </span>
              <div className="bd-hero-body">
                <b>{verdict.title}</b>
                <p>{verdict.text}</p>
              </div>
              {expected != null && (
                <motion.div
                  key={`delta-${selected.at}`}
                  className="bd-hero-delta"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <b className={selected.acc >= expected ? 'up' : 'down'}>
                    {selected.acc >= expected ? '+' : ''}
                    {fmtNum(selected.acc - expected, 1)}
                  </b>
                  <span>{t('п.п. к обычному')}</span>
                </motion.div>
              )}
            </div>

            <div className="bd-metrics">
              <div className="bd-metric acc">
                <span>{t('точность')}</span>
                <b>
                  {fmtNum(selected.acc, 2)}
                  <i>%</i>
                </b>
                <div className="bd-meter">
                  <i style={{ width: `${Math.max(2, Math.min(100, selected.acc))}%` }} />
                </div>
              </div>
              <div className="bd-metric">
                <span>{t('промахи')}</span>
                <b>{selected.miss}</b>
                <em>{selected.miss === 0 ? t('чисто') : t('рвут комбо')}</em>
              </div>
              <div className="bd-metric">
                <span>{t('комбо')}</span>
                <b>{selected.combo}</b>
                <em>{modsText(selected.mods)}</em>
              </div>
              <div className="bd-metric">
                <span>{t('длина')}</span>
                <b>{meta ? fmtTime(meta.drainTime * 1000) : '—'}</b>
                <em>
                  {meta?.plays
                    ? t('играл {n} {times}', {
                        n: meta.plays,
                        times: plural(meta.plays, 'раз', 'раза', 'раз'),
                      })
                    : t('первый раз')}
                </em>
              </div>
            </div>

            {previous && (
              <div className="bd-compare">
                <div className="bd-compare-head">
                  <IconRefresh size={13} />
                  <b>{t('сравнение с собой')}</b>
                  <span>{t('прошлый заход · {when}', { when: when(previous.at, t) })}</span>
                </div>
                <div className="bd-compare-grid">
                  <div>
                    <span>{t('точность')}</span>
                    <b className={selected.acc >= previous.acc ? 'up' : 'down'}>
                      {selected.acc >= previous.acc ? '+' : ''}
                      {fmtNum(selected.acc - previous.acc, 2)} {t('п.п.')}
                    </b>
                    <em>
                      {fmtNum(previous.acc, 2)}% → {fmtNum(selected.acc, 2)}%
                    </em>
                  </div>
                  <div>
                    <span>{t('промахи')}</span>
                    <b className={selected.miss <= previous.miss ? 'up' : 'down'}>
                      {selected.miss <= previous.miss ? '−' : '+'}
                      {Math.abs(selected.miss - previous.miss)}
                    </b>
                    <em>
                      {previous.miss} → {selected.miss}
                    </em>
                  </div>
                  <div>
                    <span>{t('комбо')}</span>
                    <b className={selected.combo >= previous.combo ? 'up' : 'down'}>
                      {selected.combo >= previous.combo ? '+' : ''}
                      {selected.combo - previous.combo}
                    </b>
                    <em>
                      {previous.combo} → {selected.combo}
                    </em>
                  </div>
                  <div>
                    <span>{t('моды')}</span>
                    <b>{modsText(selected.mods)}</b>
                    <em>{t('было {mods}', { mods: modsText(previous.mods) })}</em>
                  </div>
                </div>
                <p>
                  {selected.acc - previous.acc >= 0.25 && selected.miss <= previous.miss
                    ? t('Вот это и есть рост: точность выше, промахов не стало больше. Закрепи ещё парой заходов.')
                    : selected.acc - previous.acc >= 0.25
                      ? t(
                          'Точность выросла, но промахи съели часть выгоды. Сначала чистое комбо, потом снова эта карта.',
                        )
                      : selected.acc - previous.acc <= -0.25
                        ? t('В этот раз просела точность. Сравни моды и усталость — карта та же, значит дело в заходе.')
                        : t('Почти то же самое. Такое бывает, когда карта уже освоена и потолок рядом.')}
                </p>
              </div>
            )}

            {bestEver && (!previous || previous.at !== bestEver.at) && (
              <div className="bd-shadow">
                <IconStar size={13} />
                <div>
                  <b>{t('теневой соперник')}</b>
                  <p>
                    {t('Лучший локальный результат на этой карте:')} <strong>{fmtNum(bestEver.acc, 2)}%</strong>{' '}
                    {t('· {n} {misses} · {mods} · {when}. Сейчас {delta} п.п. к нему.', {
                      n: bestEver.miss,
                      misses: plural(bestEver.miss, 'промах', 'промаха', 'промахов'),
                      mods: modsText(bestEver.mods),
                      when: when(bestEver.at, t),
                      delta: `${selected.acc >= bestEver.acc ? '+' : ''}${fmtNum(selected.acc - bestEver.acc, 2)}`,
                    })}
                  </p>
                </div>
              </div>
            )}

            <div className="bd-next">
              <div className="bd-next-head">
                <IconTarget size={13} />
                <b>{t('следующая попытка')}</b>
                <span className="bd-next-goal">
                  {t('цель {acc}%', { acc: fmtNum(goalAcc(selected, expected), 1) })}
                </span>
              </div>
              <ol>
                {nextSteps(selected, expected, t).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="bd-see">
              <IconStar size={12} />
              <p>
                {t(
                  'Этот разбор считает точность, промахи и комбо по сорингам osu!. Паттерны карты и тайминги нажатий смотрит разбор файла .osr ниже — это две разные вещи.',
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      <section className="bd-replay-section">
        <div className="section-title">
          <IconStar size={13} /> {t('файл реплея .osr')}
        </div>
        <p className="section-note">
          {t(
            'Это отдельный разбор по файлу из папки Replays: тапы, стримы и аим. Выше — разбор твоей игры по цифрам, и это разные вещи.',
          )}
        </p>
        <ReplayCard />
      </section>
    </div>
  );
}
