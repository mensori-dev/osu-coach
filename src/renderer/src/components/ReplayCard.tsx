import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { ReplayDetail, ReplayResult } from '../types';
import { bridge } from '../hooks';
import { fmtNum, plural } from '../utils';
import { useT } from '../i18n';
import { IconExternal, IconRefresh, IconSearch } from './Icons';

type T = ReturnType<typeof useT>;

const KIND_LABEL: Record<string, string> = {
  stream: 'стрим',
  burst: 'бёрст',
  jump: 'джамп',
  flow: 'ровно',
};

function secs(ms: number): string {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function errorText(error: string | null | undefined, t: T): string {
  if (error === 'no-replays-folder') return t('osu! ещё не сохранил ни одного реплея.');
  if (error === 'empty') return t('Папка Replays пустая — сыграй карту, и файл появится.');
  if (error === 'parse-failed') return t('Реплей нашёлся, но не читается (возможно, другая версия osu!).');
  return t('Не удалось прочитать реплей.');
}

/** A real breakdown of the newest .osr: taps, streams, aim jumps and where it broke. */
export function ReplayCard() {
  const t = useT();
  const [data, setData] = useState<ReplayResult | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    bridge
      .replayLatest()
      .then((res) => {
        if (alive) setData(res);
      })
      .catch(() => {
        if (alive) setData(null);
      });
    return () => {
      alive = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setData(await bridge.replayLatest());
    } finally {
      setLoading(false);
    }
  }, []);

  const pick = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bridge.replayPick();
      if (res.error !== 'cancelled') setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  const a = data?.analysis ?? null;

  return (
    <div className="card replay-card">
      <div className="replay-head">
        <div>
          <div className="card-title">{t('последний .osr')}</div>
          <div className="replay-sub">
            {a
              ? `${a.player} · ${data?.file ?? t('последний')} · ${secs(a.durationMs)}`
              : t('по файлу .osr — где сыпется тап и аим')}
          </div>
        </div>
        <div className="replay-actions">
          <button className="btn ghost replay-refresh" onClick={() => void pick()} disabled={loading}>
            <IconSearch /> {t('выбрать .osr')}
          </button>
          <button className="btn ghost replay-refresh" onClick={() => void bridge.replayOpenFolder()}>
            <IconExternal /> {t('папка Replays')}
          </button>
          <button className="btn ghost replay-refresh" onClick={() => void refresh()} disabled={loading}>
            <IconRefresh /> {loading ? t('читаю…') : t('последний')}
          </button>
        </div>
      </div>

      {data && !a && !loading && (
        <div className="replay-empty">
          <b>{errorText(data?.error, t)}</b>
          <span>
            {t('osu! обычно кладёт реплеи в')} <code>{data?.path || 'osu!\\Replays'}</code>{' '}
            {t('сам после доигранной карты. Если папка пустая — нажми «выбрать .osr» и подсунуть файл руками.')}
          </span>
        </div>
      )}

      {a && (
        <motion.div
          className="replay-body"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="replay-stats">
            <Stat
              label={t('точность')}
              value={`${fmtNum(a.accuracy, 2)}%`}
              tone={a.accuracy >= 97 ? 'good' : a.accuracy >= 92 ? 'ok' : 'bad'}
            />
            <Stat
              label={t('промахи')}
              value={String(a.counts.miss)}
              tone={a.counts.miss === 0 ? 'good' : a.counts.miss <= 3 ? 'ok' : 'bad'}
            />
            <Stat label={t('комбо')} value={`${a.maxCombo}×`} />
            <Stat label={t('темп тапа')} value={a.tapBpm ? `${a.tapBpm} bpm` : '—'} />
            <Stat label={t('чередование')} value={`${Math.round(a.alternate * 100)}%`} />
            <Stat label={t('стримов')} value={String(a.streams)} />
            <Stat label={t('макс. джамп')} value={`${a.maxJump}px`} tone={a.maxJump > 240 ? 'bad' : 'ok'} />
            <Stat label={t('нажатий')} value={String(a.taps)} />
          </div>

          <ReplayChart taps={a.timeline.tapSeries} speed={a.timeline.speedSeries} />

          {a.detail && <ReplayDetailBlock detail={a.detail} counts={a.counts} />}
          {!a.detail && a.detailNote && (
            <div className="replay-caveat">
              {a.detailNote === 'map-not-found'
                ? t('детальный разбор не построить: этой карты нет в твоей базе osu!. Скачай её, и разбор появится.')
                : a.detailNote === 'osu-missing'
                  ? t('карта в базе есть, а файла .osu в Songs не нашлось. Итоги из реплея выше всё равно верные.')
                  : t('карту не получилось разобрать, но итоги из реплея выше верные.')}
            </div>
          )}

          <div className="replay-notes">
            <div className="replay-verdicts">
              {a.summary.verdicts.map((line) => (
                <span key={line}>{t(line)}</span>
              ))}
            </div>
            <div className="replay-tips">
              {a.summary.tips.map((line) => (
                <p key={line}>
                  <b>{t('совет.')}</b> {t(line)}
                </p>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ReplayDetailBlock({
  detail,
  counts,
}: {
  detail: ReplayDetail;
  counts: { n300: number; n100: number; n50: number; miss: number };
}) {
  const t = useT();
  const m = detail.map;
  const { streamAbs, jumpAbs, verdict } = detail.profile;
  return (
    <div className="replay-detail">
      {m && (
        <div className="replay-map">
          <span className="replay-map-title">
            {m.artist} — {m.title}
          </span>
          <span className="replay-map-meta">
            [{m.version}] · {fmtNum(m.stars, 2)}★ · OD {fmtNum(m.od, 1)}
            {m.bpm ? ` · ${Math.round(m.bpm)} bpm` : ''} ·{' '}
            {t('{n} {notes}', {
              n: m.objects,
              notes: plural(m.objects, 'нота', 'ноты', 'нот'),
            })}
          </span>
        </div>
      )}

      <div className="replay-profile">
        <div className="replay-profile-item">
          <span>{t('стримы')}</span>
          <b className={streamAbs > jumpAbs + 5 ? 'tone-bad' : ''}>{t('{n} мс', { n: streamAbs })}</b>
        </div>
        <div className="replay-profile-item">
          <span>{t('джампы')}</span>
          <b className={jumpAbs > streamAbs + 5 ? 'tone-bad' : ''}>{t('{n} мс', { n: jumpAbs })}</b>
        </div>
        <div className="replay-profile-verdict">{t(verdict ?? 'мало данных для сравнения')}</div>
      </div>

      <div className="replay-moments">
        <div className="replay-moments-title">{t('где сыпалось')}</div>
        {detail.moments.length ? (
          detail.moments.map((moment) => (
            <div className="replay-moment" key={`${moment.at}-${moment.text}`}>
              <span className={'rm-kind rm-' + moment.kind}>{t(KIND_LABEL[moment.kind] ?? moment.kind)}</span>
              <span className="rm-text">{t(moment.text)}</span>
            </div>
          ))
        ) : (
          <div className="replay-moment-empty">
            {counts.miss || counts.n100 || counts.n50
              ? t(
                  'в тапах явного провала не нашлось: в стримах окна перекрываются, поэтому такие промахи тут не видны. Итоги выше — из самого реплея.',
                )
              : t('ни одного промаха в реплее — сыграно чисто, разбирать нечего.')}
          </div>
        )}
      </div>

      <SectionHeatmap detail={detail} />

      <OffsetChart timeline={detail.offsetTimeline} />

      <div className="replay-caveat">
        {t(
          'позиции считаны по тапам и сетке карты (окно 50: {window} мс). В самом реплее: {miss} {misses}, 100: {n100}, 50: {n50}. Это официальный счёт из файла.',
          {
            window: detail.windows.w50,
            miss: counts.miss,
            misses: plural(counts.miss, 'промах', 'промаха', 'промахов'),
            n100: counts.n100,
            n50: counts.n50,
          },
        )}
      </div>
    </div>
  );
}

/** A strip of the whole map: green where it was clean, amber/red where it broke. */
function SectionHeatmap({ detail }: { detail: ReplayDetail }) {
  const t = useT();
  const sections = detail.sections;
  if (!sections.length) return null;
  const duration = Math.max(1, ...sections.map((item) => item.endMs));
  const w = 600;
  const h = 28;
  const toneOf = (item: (typeof sections)[number]) => {
    const bad = item.miss * 3 + (item.avgAbs > 25 ? 1 : 0) + (item.jitter > 22 ? 1 : 0);
    return bad >= 3 ? 'rh-bad' : bad >= 1 ? 'rh-warn' : 'rh-clean';
  };
  return (
    <div className="replay-heat">
      <div className="replay-heat-legend">
        <span>{t('карта по времени')}</span>
        <span className="rh-clean">{t('чисто')}</span>
        <span className="rh-warn">{t('спорно')}</span>
        <span className="rh-bad">{t('провал')}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        {sections.map((item, index) => {
          const x = (item.startMs / duration) * w;
          const width = Math.max(2, ((item.endMs - item.startMs) / duration) * w);
          return <rect key={index} x={x} y={0} width={width} height={h} rx="2" className={toneOf(item)} />;
        })}
        {detail.moments.slice(0, 12).map((moment) => (
          <line
            key={`${moment.at}-${moment.text}`}
            x1={(moment.at / duration) * w}
            x2={(moment.at / duration) * w}
            y1={0}
            y2={h}
            className="rh-mark"
          />
        ))}
      </svg>
    </div>
  );
}

function OffsetChart({ timeline }: { timeline: ReplayDetail['offsetTimeline'] }) {
  const t = useT();
  const avg = timeline.avg;
  if (!avg.length) return null;
  const w = 600;
  const h = 76;
  const mid = h / 2;
  const peak = Math.max(20, ...avg.map((v) => (v == null ? 0 : Math.abs(v))));
  const bw = w / avg.length;
  return (
    <div className="replay-offsets">
      <div className="replay-offsets-legend">
        <span>
          <i className="ro-early" /> {t('рано')}
        </span>
        <span>{t('тайминг по ходу карты')}</span>
        <span>
          {t('поздно')} <i className="ro-late" />
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <line x1="0" y1={mid} x2={w} y2={mid} className="ro-axis" />
        {avg.map((v, i) => {
          if (v == null) return null;
          const bh = (Math.abs(v) / peak) * (mid - 6);
          const late = v >= 0;
          return (
            <rect
              key={i}
              x={i * bw + 0.5}
              y={late ? mid : mid - bh}
              width={Math.max(1, bw - 1)}
              height={bh}
              rx="1.5"
              className={late ? 'ro-late' : 'ro-early'}
            />
          );
        })}
      </svg>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'ok' | 'bad' }) {
  return (
    <div className={'replay-stat' + (tone ? ' tone-' + tone : '')}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
function ReplayChart({ taps, speed }: { taps: number[]; speed: number[] }) {
  const t = useT();
  const n = Math.max(taps.length, speed.length);
  if (n < 2) return null;
  const w = 600;
  const h = 110;
  const maxTap = Math.max(1, ...taps);
  const maxSpeed = Math.max(1, ...speed);
  const bw = w / n;

  const line = speed.map((v, i) => `${(i + 0.5) * bw},${h - (v / maxSpeed) * (h - 14) - 6}`).join(' ');

  return (
    <div className="replay-chart">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        {taps.map((v, i) => {
          const bh = (v / maxTap) * (h - 12);
          return (
            <rect
              key={i}
              x={i * bw + 0.5}
              y={h - bh}
              width={Math.max(1, bw - 1)}
              height={bh}
              rx="2"
              className="rc-bar"
            />
          );
        })}
        <polyline points={line} className="rc-line" />
      </svg>
      <div className="replay-chart-legend">
        <span>
          <i className="rc-dot-bar" /> {t('тапы')}
        </span>
        <span>
          <i className="rc-dot-line" /> {t('скорость аима')}
        </span>
      </div>
    </div>
  );
}
