import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { Bootstrap, FreshPlay, ScanBucket, ScanPlay, ScanResult } from '../types';
import { accTone, fmtNum, fmtTime, plural } from '../utils';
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

function when(at: number): string {
  if (!at) return 'только что';
  return new Date(at).toLocaleString('ru-RU', {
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

function verdictFor(play: ScanPlay, expected: number | null, repeated: number): Verdict {
  const delta = expected == null ? null : play.acc - expected;

  if (play.miss >= 5) {
    return {
      tone: 'bad',
      title: 'миссы съели карту',
      text: `Промахов ${play.miss}. При такой точности ${fmtNum(play.acc, 2)}% комбо рвётся постоянно, и pp уходит в ноль.`,
      advice:
        'Скинь 0.2–0.3★ и сыграй эту же карту на чистоту. Один прогон без миссов даст больше, чем пять с промахами.',
    };
  }

  if (delta != null && delta >= 1.5 && play.miss === 0) {
    return {
      tone: 'good',
      title: 'сильнее обычного',
      text: `Точность ${fmtNum(play.acc, 2)}% — на ${fmtNum(delta, 1)} пункта выше твоего обычного уровня на ${fmtNum(play.stars ?? 0, 1)}★.`,
      advice: 'Закрепляй: сыграй её ещё 2–3 раза, пока результат стабильный. Потом можно шагнуть на +0.2★.',
    };
  }

  if (delta != null && delta <= -1.5) {
    return {
      tone: 'bad',
      title: 'ниже твоего уровня',
      text: `Точность ${fmtNum(play.acc, 2)}% — на ${fmtNum(Math.abs(delta), 1)} пункта ниже обычного.`,
      advice:
        play.miss > 0
          ? 'Сначала убери промахи: играй медленнее по рукам, а не по глазам. Карта пока не твоя.'
          : 'Скорее всего устал или карта неудобная по ритму. Вернись к ней в начале сессии, на свежих руках.',
    };
  }

  if (play.miss > 0) {
    return {
      tone: 'ok',
      title: 'почти, но промахи',
      text: `Точность ${fmtNum(play.acc, 2)}% держится, но ${play.miss} ${plural(play.miss, 'промах', 'промаха', 'промахов')} ${play.miss === 1 ? 'ломает' : 'ломают'} комбо.`,
      advice: 'Найди место, где сыпешься: обычно это самый плотный участок. Прогони карту в редакторе или на 0.9x.',
    };
  }

  return {
    tone: 'ok',
    title: 'ровно, в своём коридоре',
    text:
      expected == null
        ? `Точность ${fmtNum(play.acc, 2)}%, промахов нет.`
        : `Точность ${fmtNum(play.acc, 2)}% при обычных ${fmtNum(expected, 1)}% на этой сложности.`,
    advice:
      repeated > 15
        ? 'Ты играешь её часто. Попробуй соседнюю карту того же маппера — навык перенесётся, а свежесть вернётся.'
        : 'Это рабочий результат. Чтобы росло, добавь чуть больше скорости или длины, а не сложности.',
  };
}

function goalAcc(play: ScanPlay, expected: number | null): number {
  const base = expected == null ? play.acc + 2 : Math.max(play.acc + 1, expected);
  return Math.min(99.5, base);
}

/** Three concrete things to try on the next run. Deterministic, same numbers as the verdict. */
function nextSteps(play: ScanPlay, expected: number | null): string[] {
  const stars = play.stars ?? 3.5;

  if (play.miss > 0) {
    return [
      `Сбрось до ${fmtNum(Math.max(1.5, stars - 0.3), 1)}★ — на этой сложности миссы ещё лезут.`,
      `Цель — ноль промахов и ${fmtNum(Math.min(99.5, Math.max(play.acc + 2, expected ?? play.acc + 2)), 1)}% точности.`,
      'Три карты подряд без миссов, и только потом возвращайся сюда.',
    ];
  }

  if (play.acc < 95) {
    return [
      'Комбо чистое — не хватает ритма. Слушай бит, а не смотри на круги.',
      `Держи ${fmtNum(Math.min(99.5, play.acc + 1.5), 1)}% — это уже следующий уровень.`,
      'Одна карта на +0.2★ за сессию, без спешки.',
    ];
  }

  return [
    `Держи эту же карту — ${fmtNum(Math.min(99.5, play.acc + 1), 1)}% уже рядом.`,
    'Добавь одну карту на +0.2★: комбо и точность держатся.',
    'Не гонись за pp — сначала стабильность на этой сложности.',
  ];
}

export function PlaysView({ boot, fresh, focus, onScan }: Props) {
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
    return {
      drop,
      urRise,
      text: `последние пять заходов: точность ${drop >= 0.1 ? `−${fmtNum(drop, 1)} п.п.` : 'почти та же'}, ${
        urRise >= 1 ? `UR +${fmtNum(urRise, 0)}` : 'UR без роста'
      }. Похоже, руки забились или пошел тильт. Перерыв 10 минут или карта полегче — вернёмся свежими.`,
    };
  }, [scan?.playLog]);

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
          <b>Пока нечего разбирать</b>
          <p className="note">Сначала прочитай базу osu! — тогда появятся последние игры.</p>
          <button className="btn" onClick={onScan}>
            сканировать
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
          <b>Игр пока нет</b>
          <p className="note">Сыграй пару карт, и здесь появятся разборы последних десяти.</p>
        </div>
      </div>
    );
  }

  const expected = expectedAcc(scan.buckets, selected?.stars ?? null);
  const verdict = selected ? verdictFor(selected, expected, meta?.plays ?? 0) : null;

  return (
    <div className="bd fade-in">
      <div className="bd-head">
        <div>
          <div className="card-title">разборы игр</div>
          <div className="maps-stats">
            <span>
              последние <b>{recent.length}</b> {plural(recent.length, 'игра', 'игры', 'игр')}
            </span>
            <span>{showFresh ? 'свежая — уже из tosu' : 'без ИИ, только цифры'}</span>
          </div>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {fatigue && !fatigueHidden && (
            <motion.div
              key={fatigue.text}
              className="card bd-fatigue"
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <IconRefresh size={15} />
              <div className="bd-fatigue-text">
                <b>привал, а не героизм</b>
                <p>{fatigue.text}</p>
              </div>
              <button
                className="bd-fatigue-close"
                aria-label="скрыть подсказку"
                title="скрыть"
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
                  {play.artist || 'карта не в базе'}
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
              <div className="bd-row-time">{when(play.at)}</div>
            </button>
          ))}
        </div>

        {selected && verdict && (
          <div className="card bd-detail" ref={detailRef}>
            <div className="bd-detail-top">
              <div className="bd-title-wrap">
                <div className="bd-title">{selected.title}</div>
                <div className="bd-sub">
                  {selected.artist || 'карта не в базе'}
                  {selected.diff ? ` · [${selected.diff}]` : ''}
                  {selected.mapper ? ` · ${selected.mapper}` : ''}
                </div>
                <div className="bd-tags">
                  {selected.stars ? <span>{fmtNum(selected.stars, 2)}★</span> : null}
                  {meta && <span>{Math.round(meta.bpm)} BPM</span>}
                  {meta && <span>AR {fmtNum(meta.ar, 1)}</span>}
                  <span>{modsText(selected.mods)}</span>
                  <span>
                    {meta?.plays ? `${meta.plays} ${plural(meta.plays, 'раз', 'раза', 'раз')}` : 'первый раз'}
                  </span>
                </div>
              </div>
              <div className="bd-actions">
                <PreviewButton setId={meta?.setId ?? 0} size={12} label="трек" />
                <button
                  className="btn ghost bd-open"
                  disabled={!selected.id || opening}
                  title={selected.id ? 'Открыть карту в osu!' : 'Карты нет в базе osu! — открывать нечего'}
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
                  <IconArrowRight size={14} /> {opening ? 'открываю…' : 'в osu!'}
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
                  <span>п.п. к обычному</span>
                </motion.div>
              )}
            </div>

            <div className="bd-metrics">
              <div className="bd-metric acc">
                <span>точность</span>
                <b>
                  {fmtNum(selected.acc, 2)}
                  <i>%</i>
                </b>
                <div className="bd-meter">
                  <i style={{ width: `${Math.max(2, Math.min(100, selected.acc))}%` }} />
                </div>
              </div>
              <div className="bd-metric">
                <span>промахи</span>
                <b>{selected.miss}</b>
                <em>{selected.miss === 0 ? 'чисто' : 'рвут комбо'}</em>
              </div>
              <div className="bd-metric">
                <span>комбо</span>
                <b>{selected.combo}</b>
                <em>{modsText(selected.mods)}</em>
              </div>
              <div className="bd-metric">
                <span>длина</span>
                <b>{meta ? fmtTime(meta.drainTime * 1000) : '—'}</b>
                <em>
                  {meta?.plays ? `играл ${meta.plays} ${plural(meta.plays, 'раз', 'раза', 'раз')}` : 'первый раз'}
                </em>
              </div>
            </div>

            {previous && (
              <div className="bd-compare">
                <div className="bd-compare-head">
                  <IconRefresh size={13} />
                  <b>сравнение с собой</b>
                  <span>прошлый заход · {when(previous.at)}</span>
                </div>
                <div className="bd-compare-grid">
                  <div>
                    <span>точность</span>
                    <b className={selected.acc >= previous.acc ? 'up' : 'down'}>
                      {selected.acc >= previous.acc ? '+' : ''}
                      {fmtNum(selected.acc - previous.acc, 2)} п.п.
                    </b>
                    <em>
                      {fmtNum(previous.acc, 2)}% → {fmtNum(selected.acc, 2)}%
                    </em>
                  </div>
                  <div>
                    <span>промахи</span>
                    <b className={selected.miss <= previous.miss ? 'up' : 'down'}>
                      {selected.miss <= previous.miss ? '−' : '+'}
                      {Math.abs(selected.miss - previous.miss)}
                    </b>
                    <em>
                      {previous.miss} → {selected.miss}
                    </em>
                  </div>
                  <div>
                    <span>комбо</span>
                    <b className={selected.combo >= previous.combo ? 'up' : 'down'}>
                      {selected.combo >= previous.combo ? '+' : ''}
                      {selected.combo - previous.combo}
                    </b>
                    <em>
                      {previous.combo} → {selected.combo}
                    </em>
                  </div>
                  <div>
                    <span>моды</span>
                    <b>{modsText(selected.mods)}</b>
                    <em>было {modsText(previous.mods)}</em>
                  </div>
                </div>
                <p>
                  {selected.acc - previous.acc >= 0.25 && selected.miss <= previous.miss
                    ? 'Вот это и есть рост: точность выше, промахов не стало больше. Закрепи ещё парой заходов.'
                    : selected.acc - previous.acc >= 0.25
                      ? 'Точность выросла, но промахи съели часть выгоды. Сначала чистое комбо, потом снова эта карта.'
                      : selected.acc - previous.acc <= -0.25
                        ? 'В этот раз просела точность. Сравни моды и усталость — карта та же, значит дело в заходе.'
                        : 'Почти то же самое. Такое бывает, когда карта уже освоена и потолок рядом.'}
                </p>
              </div>
            )}

            {bestEver && (!previous || previous.at !== bestEver.at) && (
              <div className="bd-shadow">
                <IconStar size={13} />
                <div>
                  <b>теневой соперник</b>
                  <p>
                    Лучший локальный результат на этой карте: <strong>{fmtNum(bestEver.acc, 2)}%</strong> ·{' '}
                    {bestEver.miss} {plural(bestEver.miss, 'промах', 'промаха', 'промахов')} · {modsText(bestEver.mods)}{' '}
                    · {when(bestEver.at)}. Сейчас {selected.acc >= bestEver.acc ? '+' : ''}
                    {fmtNum(selected.acc - bestEver.acc, 2)} п.п. к нему.
                  </p>
                </div>
              </div>
            )}

            <div className="bd-next">
              <div className="bd-next-head">
                <IconTarget size={13} />
                <b>следующая попытка</b>
                <span className="bd-next-goal">цель {fmtNum(goalAcc(selected, expected), 1)}%</span>
              </div>
              <ol>
                {nextSteps(selected, expected).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="bd-see">
              <IconStar size={12} />
              <p>
                Этот разбор считает точность, промахи и комбо по сорингам osu!. Паттерны карты и тайминги нажатий
                смотрит разбор файла .osr ниже — это две разные вещи.
              </p>
            </div>
          </div>
        )}
      </div>

      <section className="bd-replay-section">
        <div className="section-title">
          <IconStar size={13} /> файл реплея .osr
        </div>
        <p className="section-note">
          Это отдельный разбор по файлу из папки Replays: тапы, стримы и аим. Выше — разбор твоей игры по цифрам, и это
          разные вещи.
        </p>
        <ReplayCard />
      </section>
    </div>
  );
}
