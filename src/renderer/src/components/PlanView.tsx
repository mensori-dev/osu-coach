import { useMemo, useState } from 'react';
import type { Bootstrap, CampaignState, MapEntry } from '../types';
import { useNow } from '../hooks';
import { locale, t, useT } from '../i18n';
import { fmtNum, fmtTime, plural } from '../utils';
import { IconArrowRight, IconSpark, IconStar, IconTarget } from './Icons';
import { PreviewButton } from './Preview';
import { NextStepBanner } from './Progress';
import { Campaign } from './Campaign';
import { Segmented } from './ui';
import { openInOsu } from '../openMap';

interface Props {
  boot: Bootstrap;
  onOpenMaps: () => void;
  onShowFinale?: () => void;
  onViewArchive?: (campaign: CampaignState) => void;
}

interface Goal {
  key: string;
  label: string;
  value: number;
  target: number;
  tone: string;
  line: string;
}

const COMFORT_ACC = 92;

function skillGoals(boot: Bootstrap): Goal[] {
  const skills = boot.scan?.skills;
  const comfort = boot.scan?.comfortStar ?? 3.5;
  if (!skills) return [];

  const accuracy = Math.round(skills.accuracy);
  const speed = Math.round(skills.speed ?? skills.accuracy);
  const stamina = Math.round(skills.stamina ?? skills.accuracy);
  const consistency = Math.round(skills.consistency);

  return [
    {
      key: 'accuracy',
      label: t('точность'),
      value: accuracy,
      target: 97,
      tone: accuracy < 90 ? 'bad' : accuracy < 96 ? 'ok' : 'good',
      line: t('Играй карты на {stars}★, пока не будет 97%+ стабильно.', {
        stars: fmtNum(Math.max(2, comfort - 0.3), 1),
      }),
    },
    {
      key: 'speed',
      label: t('скорость'),
      value: speed,
      target: 90,
      tone: speed < 75 ? 'bad' : speed < 88 ? 'ok' : 'good',
      line: t('Две карты на {bpm}+ BPM за сессию, без гонки за комбо.', {
        bpm: Math.round(skills.speedCut + 10),
      }),
    },
    {
      key: 'stamina',
      label: t('выносливость'),
      value: stamina,
      target: 90,
      tone: stamina < 75 ? 'bad' : stamina < 88 ? 'ok' : 'good',
      line: t('Одна карта длиннее {time} — держи руки расслабленными.', {
        time: fmtTime((skills.staminaCut + 30) * 1000),
      }),
    },
    {
      key: 'consistency',
      label: t('стабильность'),
      value: consistency,
      target: 90,
      tone: consistency < 70 ? 'bad' : consistency < 85 ? 'ok' : 'good',
      line: t('Разрыв с лучшим {gap} п.п. — играй серии по 3–4 карты, а не одну на рекорд.', {
        gap: fmtNum(skills.gap, 1),
      }),
    },
  ];
}

/** Maps right below the comfort line where accuracy is close, but not there yet. */
function cleanList(maps: MapEntry[], comfort: number): MapEntry[] {
  return maps
    .filter((map) => map.plays > 0 && map.bestAcc > 0 && map.bestAcc < 97.5 && map.stars <= comfort + 0.2)
    .sort((a, b) => a.bestAcc - b.bestAcc || b.stars - a.stars)
    .slice(0, 6);
}

/** Maps one step above comfort: the place where the ceiling actually moves. */
function pushList(maps: MapEntry[], comfort: number, nextStar: number | null): MapEntry[] {
  const top = nextStar != null ? nextStar + 0.15 : comfort + 0.9;
  return maps
    .filter((map) => map.stars > comfort + 0.2 && map.stars <= top && map.plays <= 8)
    .sort((a, b) => a.stars - b.stars || b.bestAcc - a.bestAcc)
    .slice(0, 6);
}

/** Weak spots come from the player's own high/low groups, never from a table. */
function weakSpots(boot: Bootstrap): { label: string; text: string }[] {
  const out: { label: string; text: string }[] = [];
  const labels: { key: 'ar' | 'cs' | 'od' | 'bpm' | 'drain'; label: string; unit?: string }[] = [
    { key: 'ar', label: 'AR' },
    { key: 'cs', label: 'CS' },
    { key: 'od', label: 'OD' },
    { key: 'bpm', label: 'BPM', unit: ' BPM' },
    { key: 'drain', label: t('длине') },
  ];
  for (const item of labels) {
    const seg = boot.scan?.segments?.[item.key];
    if (!seg || seg.delta == null || seg.delta >= -0.5 || seg.highN < 5) continue;
    const cut = item.key === 'drain' ? fmtTime(seg.cut * 1000) : `${fmtNum(seg.cut, 1)}${item.unit ?? ''}`;
    out.push({
      label: item.label,
      text: t('на {label} ≥ {cut} точность на {delta} п.п. ниже, чем ниже порога ({runs} заходов)', {
        label: item.label,
        cut,
        delta: fmtNum(Math.abs(seg.delta), 1),
        runs: seg.highN,
      }),
    });
  }
  const overall = boot.scan?.medianAcc ?? 0;
  for (const mod of boot.scan?.modStats ?? []) {
    if (mod.mod === 'NM' || overall - mod.acc < 1.5) continue;
    out.push({
      label: mod.mod,
      text: t('в {mod} медиана {median}% — на {delta} п.п. ниже общей ({runs} заходов)', {
        mod: mod.mod,
        median: fmtNum(mod.acc, 1),
        delta: fmtNum(overall - mod.acc, 1),
        runs: mod.plays,
      }),
    });
  }
  return out.slice(0, 5);
}

function GoalCard({ goal }: { goal: Goal }) {
  const t = useT();
  const pct = Math.max(4, Math.min(100, goal.value));
  const targetPct = Math.max(4, Math.min(100, goal.target));

  return (
    <div className={'card goal-card ' + goal.tone}>
      <div className="goal-head">
        <span>{goal.label}</span>
        <b>{goal.value}</b>
      </div>
      <div className="goal-track">
        <div className="goal-fill" style={{ width: `${pct}%` }} />
        <i style={{ left: `${targetPct}%` }} title={t('цель {target}', { target: goal.target })} />
      </div>
      <div className="goal-foot">
        <span>{t('сейчас')}</span>
        <span>{t('цель {target}', { target: goal.target })}</span>
      </div>
      <p>{goal.line}</p>
    </div>
  );
}

function PlanRow({ map, reason, onOpen }: { map: MapEntry; reason: string; onOpen: () => void }) {
  const t = useT();
  return (
    <div className="map-row">
      <div className="map-main">
        <div className="map-line">
          <b>{map.title}</b>
          <span className="map-diff-inline">[{map.diff}]</span>
        </div>
        <div className="map-sub">
          {map.artist}
          {map.mapper ? ` · ${map.mapper}` : ''}
        </div>
        <div className="map-chips">
          <span className="map-chip plan-why">{reason}</span>
          <span className="map-chip">
            {t('{n} {plays}', { n: map.plays, plays: plural(map.plays, 'игра', 'игры', 'игр') })}
          </span>
        </div>
      </div>

      <div className="map-facts">
        <span className="map-star">
          <IconStar size={11} /> {fmtNum(map.stars, 2)}
        </span>
        <span>{Math.round(map.bpm)} BPM</span>
        <span>{fmtTime(map.drainTime * 1000)}</span>
      </div>

      <div className="online-actions">
        <PreviewButton setId={map.setId} className="online-preview" size={12} />
        <button className="btn ghost map-go" onClick={onOpen}>
          <IconArrowRight size={14} /> {t('в osu!')}
        </button>
      </div>
    </div>
  );
}

export function PlanView({ boot, onOpenMaps, onShowFinale, onViewArchive }: Props) {
  const t = useT();
  const scan = boot.scan;
  const maps = useMemo(() => scan?.maps ?? [], [scan]);
  const comfort = scan?.comfortStar ?? 3.5;
  const goals = useMemo(() => skillGoals(boot), [boot]);
  const weak = useMemo(() => weakSpots(boot), [boot]);
  const now = useNow(60_000);
  const byId = useMemo(() => new Map(maps.map((map) => [map.id, map])), [maps]);

  const week = useMemo(() => {
    const rows = (scan?.playLog ?? []).filter((play) => now - play.at <= 7 * 86_400_000);
    const clean = rows.filter((play) => play.miss === 0).length;
    const acc = rows.length ? rows.reduce((sum, play) => sum + play.acc, 0) / rows.length : 0;
    const fresh = new Set(rows.filter((play) => (byId.get(play.id)?.plays ?? 9) <= 1).map((play) => play.id)).size;
    return { plays: rows.length, clean, acc, fresh };
  }, [scan?.playLog, byId, now]);

  const mapOfDay = useMemo(
    () =>
      maps
        .filter((map) => map.plays > 0 && map.lastAt > 0 && now - map.lastAt > 14 * 86_400_000)
        .sort((a, b) => b.bestAcc - a.bestAcc)[0] ?? null,
    [maps, now],
  );
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<'run' | 'skills'>('run');

  const nextStar = useMemo(() => {
    const rows = (scan?.buckets ?? []).filter((bucket) => bucket.count >= 3).sort((a, b) => a.star - b.star);
    const next = rows.find((row) => row.star > comfort && row.median < COMFORT_ACC);
    return next ? next.star : null;
  }, [scan, comfort]);

  const clean = useMemo(() => cleanList(maps, comfort), [maps, comfort]);
  const push = useMemo(() => pushList(maps, comfort, nextStar), [maps, comfort, nextStar]);

  async function open(map: MapEntry) {
    setNote('');
    const message = await openInOsu({ id: map.id, title: map.title });
    if (message) setNote(message.text);
  }

  if (!scan?.ok) {
    return (
      <div className="plan fade-in">
        <div className="card maps-empty">
          <IconTarget size={22} />
          <b>{t('Плана пока нет')}</b>
          <p className="note">{t('Сначала прочитай базу osu! — тогда посчитаю, где ты проседаешь.')}</p>
        </div>
      </div>
    );
  }

  const weakest = goals.length ? [...goals].sort((a, b) => a.value - b.value)[0] : null;
  const strongest = goals.length ? [...goals].sort((a, b) => b.value - a.value)[0] : null;

  return (
    <div className="plan fade-in">
      <div className="plan-head">
        <div>
          <div className="card-title">
            {mode === 'run' ? t('забег по своим картам') : t('план до следующей ступени')}
          </div>
          <div className="maps-stats">
            <span>
              {t('комфорт')} <b>{fmtNum(comfort, 1)}★</b>
            </span>
            <span>{t('считаю по твоим скорам, без ИИ')}</span>
          </div>
        </div>
        <div className="plan-head-actions">
          <Segmented
            label={t('режим плана')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'run', label: t('забег') },
              { value: 'skills', label: t('навыки') },
            ]}
          />
          <button className="btn ghost" onClick={onOpenMaps}>
            <IconSpark size={13} /> {t('новые карты')}
          </button>
        </div>
      </div>

      {note && <div className="bd-open-note">{note}</div>}

      {mode === 'run' && (
        <Campaign boot={boot} onOpenMaps={onOpenMaps} onShowFinale={onShowFinale} onViewArchive={onViewArchive} />
      )}

      {mode === 'skills' && (
        <>
          <NextStepBanner buckets={scan.buckets} comfort={scan.comfortStar} />

          {weakest && strongest && (
            <div className="plan-verdict">
              <IconTarget size={15} />
              <p>
                {t('Слабое место —')} <b>{weakest.label}</b> ({weakest.value}). {t('Сильное —')}{' '}
                <b>{strongest.label}</b> ({strongest.value}).{' '}
                {t('Это не приговор, а порядок работы: сначала слабое, потом силу закрепляешь.')}
              </p>
            </div>
          )}

          <div className="goal-grid">
            {goals.map((goal) => (
              <GoalCard key={goal.key} goal={goal} />
            ))}
          </div>

          {weak.length > 0 && (
            <section className="plan-section">
              <div className="section-title">
                <IconTarget size={13} /> {t('слабые места')}
              </div>
              <p className="section-note">
                {t('Группы из твоих же заходов: где точность проседает, а не «ворчунья из таблицы».')}
              </p>
              <div className="card radar-list">
                {weak.map((item) => (
                  <div className="radar-row" key={item.label}>
                    <span className="radar-tag">{item.label}</span>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="plan-section">
            <div className="section-title">
              <IconSpark size={13} /> {t('неделя')}
            </div>
            <div className="card week-list">
              {[
                { label: t('чистых проходов'), value: week.clean, goal: 7 },
                { label: t('новых карт'), value: week.fresh, goal: 3 },
                { label: t('средняя точность'), value: Number(fmtNum(week.acc, 1)), goal: 95 },
              ].map((row) => (
                <div className="week-row" key={row.label}>
                  <span>{row.label}</span>
                  <div className="week-track">
                    <i style={{ width: `${Math.max(4, Math.min(100, (row.value / row.goal) * 100))}%` }} />
                  </div>
                  <b>
                    {row.value} / {row.goal}
                  </b>
                </div>
              ))}
              <p className="note">
                {t('Считаю по последним семи дням из локального лога. Никаких серверов и напоминалок.')}
              </p>
            </div>
          </section>

          {mapOfDay && (
            <section className="plan-section">
              <div className="section-title">
                <IconStar size={13} /> {t('карта дня')}
              </div>
              <p className="section-note">
                {t('Играл её давно, а лучший результат был неплохим. Самый дешёвый способ вернуться в форму.')}
              </p>
              <div className="card map-list plan-list">
                <PlanRow
                  map={mapOfDay}
                  reason={t('последний раз {date} · лучший {acc}%', {
                    date: new Date(mapOfDay.lastAt).toLocaleDateString(locale()),
                    acc: fmtNum(mapOfDay.bestAcc, 1),
                  })}
                  onOpen={() => void open(mapOfDay)}
                />
              </div>
            </section>
          )}

          <section className="plan-section">
            <div className="section-title">
              <IconTarget size={13} /> {t('чистые проходы')}
            </div>
            <p className="section-note">
              {t('Карты, где ты уже близко к 97%. Здесь растёт точность, а сложность не мешает.')}
            </p>
            <div className="card map-list plan-list">
              {clean.length ? (
                clean.map((map) => (
                  <PlanRow
                    key={map.id}
                    map={map}
                    reason={t('до 97% ещё {pp} п.п.', { pp: fmtNum(Math.max(0.1, 97 - map.bestAcc), 1) })}
                    onOpen={() => void open(map)}
                  />
                ))
              ) : (
                <div className="empty">
                  {t('Нет карт, где точность ниже 97.5% — уже чисто. Переходи к шагу вверх.')}
                </div>
              )}
            </div>
          </section>

          <section className="plan-section">
            <div className="section-title">
              <IconStar size={13} /> {t('шаг вверх')}
            </div>
            <p className="section-note">
              {nextStar != null
                ? t('Чуть выше комфорта, но не сразу {stars}★. Здесь поднимается потолок, а не цифра на табло.', {
                    stars: fmtNum(nextStar, 1),
                  })
                : t('Сложность выше комфорта: один-два прохода, чтобы тело привыкло к темпу.')}
            </p>
            <div className="card map-list plan-list">
              {push.length ? (
                push.map((map) => (
                  <PlanRow
                    key={map.id}
                    map={map}
                    reason={t('лучшая {acc}% · цель 92%', { acc: fmtNum(map.bestAcc, 1) })}
                    onOpen={() => void open(map)}
                  />
                ))
              ) : (
                <div className="empty">
                  {t('Подходящих карт в базе нет. Открой «Карты» и скачай что-нибудь на {from}–{to}★.', {
                    from: fmtNum(comfort + 0.3, 1),
                    to: fmtNum(comfort + 0.7, 1),
                  })}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
