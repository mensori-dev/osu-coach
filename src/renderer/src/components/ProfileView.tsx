import type { Bootstrap, ScanResult, Settings } from '../types';
import { fmtInt, fmtNum, plural } from '../utils';
import { locale, useT } from '../i18n';
import { IconRefresh, IconSpark } from './Icons';
import { Card } from './ui';

type T = ReturnType<typeof useT>;

interface Props {
  boot: Bootstrap;
  onScan: () => void;
}

const DEVICE_LABEL: Record<string, string> = {
  mouse: 'мышь',
  tablet: 'планшет',
  touchpad: 'тачпад',
  unknown: 'не указано',
};
const TAP_LABEL: Record<string, string> = {
  single: 'одним пальцем',
  alternate: 'чередую',
  two: 'двумя руками',
  depends: 'по-разному',
  unknown: 'не указано',
};
const GOAL_LABEL: Record<string, string> = {
  accuracy: 'точность',
  pp: 'pp',
  consistency: 'стабильность',
  speed: 'скорость',
  fun: 'в кайф',
};

function dayLabel(day: string): string {
  const date = new Date(`${day}T12:00:00`);
  if (Number.isNaN(date.getTime())) return day;
  return date.toLocaleDateString(locale(), { day: 'numeric', month: 'long' });
}

function hourLabel(hour: number, t: T): string {
  if (hour === 0) return t('полночь');
  if (hour === 12) return t('полдень');
  return `${hour}:00`;
}

function shareOf(plays: number, total: number): number {
  return total > 0 ? Math.round((plays / total) * 100) : 0;
}

function buildFacts(scan: ScanResult, t: T): { tag: string; big: string; text: string; tone: string }[] {
  const prefs = scan.preferences;
  const topArtist = prefs?.artists?.[0];
  const topRepeated = scan.topRepeated?.[0];
  const hours = scan.hours ?? Array.from({ length: 24 }, () => 0);
  const total = scan.playsTotal || 1;
  const night =
    hours.slice(22).reduce((sum, value) => sum + value, 0) + hours.slice(0, 6).reduce((sum, value) => sum + value, 0);
  const peakHour = hours.indexOf(Math.max(...hours));
  const byHour = new Map<number, number[]>();
  for (const play of scan.playLog ?? []) {
    if (!play.at) continue;
    const hour = new Date(play.at).getHours();
    const list = byHour.get(hour) ?? [];
    list.push(play.acc);
    byHour.set(hour, list);
  }
  const bestHour = [...byHour.entries()]
    .filter(([, accs]) => accs.length >= 5)
    .map(([hour, accs]) => ({ hour, acc: accs.reduce((a, b) => a + b, 0) / accs.length, n: accs.length }))
    .sort((a, b) => b.acc - a.acc)[0];
  const hoursPlayed = (scan.playSeconds || 0) / 3600;
  const unplayed = (scan.maps ?? []).filter((map) => map.plays === 0);
  const example = unplayed[Math.floor(unplayed.length / 3)] ?? unplayed[0];
  const best = scan.bestPlay;
  const uniqueArtists = scan.uniqueArtists || prefs?.artists?.length || 0;
  const nightShare = Math.round((night / total) * 100);

  const facts: { tag: string; big: string; text: string; tone: string }[] = [];

  if (topArtist) {
    facts.push({
      tag: t('музыка'),
      big: `${fmtInt(topArtist.plays)}`,
      text: t('плеев на {artist}. Это {share}% твоих плеев. {tail}', {
        artist: topArtist.name,
        share: shareOf(topArtist.plays, total),
        tail:
          shareOf(topArtist.plays, total) >= 15
            ? t('Часто возвращаешься к этому артисту.')
            : t('Но вкус не зациклен на одном.'),
      }),
      tone: 'var(--pink)',
    });
  }

  facts.push({
    tag: t('вкус'),
    big: `${fmtInt(uniqueArtists)}`,
    text: t('разных артистов на {plays} плеев. {tail}', {
      plays: fmtInt(scan.playsTotal),
      tail:
        uniqueArtists > 100
          ? t('Плейлист длиннее, чем сессия.')
          : uniqueArtists > 40
            ? t('И новое пробуешь, и старое не бросаешь.')
            : t('Круг узкий: играешь в основном одних артистов.'),
    }),
    tone: 'var(--violet)',
  });

  if (topRepeated) {
    facts.push({
      tag: t('заезжено'),
      big: `${fmtInt(topRepeated.plays)}`,
      text: t('раз сыграна «{title}».', { title: topRepeated.title }),
      tone: 'var(--amber)',
    });
  }

  facts.push({
    tag: t('ночь'),
    big: `${fmtInt(night)}`,
    text: t('плеев после 22:00 ({share}%).', { share: nightShare }),
    tone: 'var(--violet)',
  });

  facts.push({
    tag: t('час пик'),
    big: hourLabel(peakHour, t),
    text: t('чаще всего садишься играть.'),
    tone: 'var(--mint)',
  });

  if (bestHour && bestHour.acc - scan.medianAcc >= 0.5) {
    facts.push({
      tag: t('лучшее время'),
      big: hourLabel(bestHour.hour, t),
      text: t('медиана {acc}% по {n} заходам — на {diff} п.п. выше обычной. Если можешь, садись в это время.', {
        acc: fmtNum(bestHour.acc, 1),
        n: bestHour.n,
        diff: fmtNum(bestHour.acc - scan.medianAcc, 1),
      }),
      tone: 'var(--mint)',
    });
  }

  facts.push({
    tag: t('в картах'),
    big: t('{n} ч', { n: fmtNum(hoursPlayed, 1) }),
    text: t('чистого времени. Это {days} {dayWord}. Можно было выучить язык, но зато стримы.', {
      days: fmtNum(hoursPlayed / 24, 1),
      dayWord: plural(Math.round(hoursPlayed / 24), 'день', 'дня', 'дней'),
    }),
    tone: 'var(--pink)',
  });

  if (best && best.title && best.title !== '—') {
    facts.push({
      tag: t('рекорд'),
      big: `${fmtNum(best.acc, 1)}%`,
      text: best.artist
        ? t('«{title}» от {artist}. Лучшая точность среди всех плеев.', {
            title: best.title,
            artist: best.artist,
          })
        : t('«{title}». Лучшая точность среди всех плеев.', { title: best.title }),
      tone: 'var(--mint)',
    });
  }

  if (unplayed.length) {
    facts.push({
      tag: t('жемчужины'),
      big: `${fmtInt(unplayed.length)}`,
      text: t('карт лежат в библиотеке и ни разу не открывались. Например, «{title}».', {
        title: example?.title ?? t('одна из них'),
      }),
      tone: 'var(--amber)',
    });
  }

  if (scan.busiestDay) {
    facts.push({
      tag: t('марафон'),
      big: `${fmtInt(scan.busiestDay.plays)}`,
      text: t('плеев за день {day}. Личный рекорд по числу плеев.', {
        day: dayLabel(scan.busiestDay.day),
      }),
      tone: 'var(--blue)',
    });
  }

  return facts;
}

function MusicPortrait({ scan, settings }: { scan: ScanResult; settings: Settings }) {
  const t = useT();
  const artists = (scan.preferences?.artists ?? []).slice(0, 5);
  const tracks = (scan.topRepeated ?? []).slice(0, 3).map((item) => `«${item.title}»`);
  const total = scan.playsTotal || 1;
  const topThree = artists.slice(0, 3);
  const topThreePlays = topThree.reduce((sum, item) => sum + item.plays, 0);
  const max = Math.max(1, artists[0]?.plays ?? 1);

  const conclusion = topThree.length
    ? `${t('Чаще всего играешь {artists}. На них {share}% всех плеев. {tail}', {
        artists: topThree.map((item) => item.name).join(', '),
        share: shareOf(topThreePlays, total),
        tail:
          topThreePlays / total >= 0.35
            ? t('Круг узкий: ты возвращаешься к одним и тем же артистам.')
            : t('Круг широкий: тебе заходит почти всё, что попадает в руки.'),
      })}${tracks.length ? ` ${t('Из отдельных карт чаще всего возвращаешься к {tracks}.', { tracks: tracks.join(', ') })}` : ''}${
        settings.music ? ` ${t('Сам ты говоришь, что слушаешь: {music}.', { music: settings.music })}` : ''
      }`
    : t('Пока мало данных для музыкального портрета. Сыграй ещё несколько карт и обнови сканирование.');

  return (
    <div className="card music-card">
      <div className="music-head">
        <div className="card-title">{t('музыкальный портрет')}</div>
        <span className="music-note">{t('по числу плеев на разных картах, без ИИ')}</span>
      </div>

      <div className="music-body">
        <div className="music-bars">
          {artists.length ? (
            artists.map((artist, index) => (
              <div className="music-bar-row" key={artist.name}>
                <span className="music-rank">{index + 1}</span>
                <div className="music-bar-main">
                  <div className="music-bar-label">
                    <b>{artist.name}</b>
                    <span>{artist.plays}</span>
                  </div>
                  <div className="music-bar-track">
                    <i style={{ width: `${(artist.plays / max) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">{t('Артисты появятся после сканирования.')}</div>
          )}
        </div>

        <div className="music-conclusion">
          <IconSpark size={15} />
          <p>{conclusion}</p>
        </div>
      </div>
    </div>
  );
}

function GoalCard({ boot }: { boot: Bootstrap }) {
  const t = useT();
  const scan = boot.scan;
  const goal = boot.settings.goal;
  const skills = scan?.skills;

  if (!scan?.ok || !skills) {
    return (
      <div className="card profile-goal">
        <div className="card-title">{t('цель')}</div>
        <p className="note">{t('Сначала просканируй osu!, чтобы я мог показать прогресс к цели.')}</p>
      </div>
    );
  }

  let current = 0;
  let target = 0;
  let text = '';
  let unit = '%';

  if (goal === 'accuracy') {
    current = scan.medianAcc;
    target = 95;
    text = t('медиана точности по всем плеям');
  } else if (goal === 'consistency') {
    current = Math.max(0, 10 - skills.gap);
    target = 6;
    text = t('разрыв лучший/медиана {gap} п.п.', { gap: fmtNum(skills.gap, 1) });
    unit = '';
  } else if (goal === 'speed') {
    current = skills.speed ?? 0;
    target = 90;
    text = t('медиана на быстрых картах');
  } else if (goal === 'pp') {
    const pp = boot.api.profile?.pp ?? 0;
    current = pp;
    target = Math.ceil((pp + 1) / 100) * 100;
    text = t('{pp} pp сейчас', { pp: fmtInt(pp) });
    unit = ' pp';
  }

  if (goal === 'fun' || target <= 0) {
    return (
      <div className="card profile-goal">
        <div className="card-title">{t('цель')}</div>
        <p className="goal-title">{t('играть в кайф')}</p>
        <p className="note">{t('Без цифры. Просто следи, чтобы точность не падала ниже 90% на комфорте.')}</p>
      </div>
    );
  }

  const progress = Math.max(0, Math.min(1, current / target));

  return (
    <div className="card profile-goal">
      <div className="card-title">{t('цель')}</div>
      <div className="goal-line">
        <b>
          {fmtNum(current, 1)}
          {unit}
        </b>
        <span>{t('из {value}', { value: `${fmtNum(target, 0)}${unit}` })}</span>
      </div>
      <div className="goal-track">
        <i style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="note">{text}</p>
    </div>
  );
}

export function ProfileView({ boot, onScan }: Props) {
  const t = useT();
  const scan = boot.scan;
  const api = boot.api.profile;
  const name = boot.settings.user || scan?.player || api?.username || t('игрок');
  const facts = scan?.ok ? buildFacts(scan, t) : [];

  return (
    <div className="profile fade-in">
      <div className="card profile-hero">
        <div className="profile-avatar">
          {api?.avatar ? <img src={api.avatar} alt="" /> : (name[0] || 'o').toUpperCase()}
        </div>
        <div className="profile-who">
          <b>{name}</b>
          <span>
            {t(DEVICE_LABEL[boot.settings.device])} · {t(TAP_LABEL[boot.settings.tapping])} · {t('цель:')}{' '}
            {t(GOAL_LABEL[boot.settings.goal])}
          </span>
        </div>
        <div className="profile-hero-facts">
          {api && (
            <>
              <div>
                <span>pp</span>
                <b>{fmtInt(api.pp)}</b>
              </div>
              <div>
                <span>{t('ранг')}</span>
                <b>#{fmtInt(api.rank)}</b>
              </div>
              <div>
                <span>{t('часов')}</span>
                <b>{fmtInt(Math.round(api.playTime / 3600))}</b>
              </div>
            </>
          )}
        </div>
      </div>

      {scan?.ok ? (
        <>
          <MusicPortrait scan={scan} settings={boot.settings} />

          <Card className="profile-facts-card">
            <div className="facts-head">
              <div className="card-title">{t('интересные факты')}</div>
              <span className="facts-note">{t('всё считается по твоим скорам')}</span>
            </div>
            {facts[0] && (
              <div className="fact-hero">
                <span className="fact-tag" style={{ color: facts[0].tone }}>
                  {facts[0].tag}
                </span>
                <b className="fact-hero-big" style={{ color: facts[0].tone }}>
                  {facts[0].big}
                </b>
                <p>{facts[0].text}</p>
              </div>
            )}
            <div className="fact-list">
              {facts.slice(1).map((fact) => (
                <div className="fact-row" key={fact.tag + fact.big}>
                  <span className="fact-row-tag" style={{ color: fact.tone }}>
                    {fact.tag}
                  </span>
                  <b className="fact-row-big">{fact.big}</b>
                  <p>{fact.text}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="profile-grid">
            <GoalCard boot={boot} />
            <div className="card profile-actions">
              <div className="card-title">{t('как это считается')}</div>
              <p className="note">
                {t('Всё, что видно на этой странице, считается по твоим локальным скорам и сохраняется в')}{' '}
                <b>profile.json</b>
                {t('. Никакой ИИ и облака: только твои цифры и немного здравого смысла.')}
              </p>
              <div className="actions" style={{ justifyContent: 'flex-start' }}>
                <button className="btn ghost" onClick={onScan}>
                  <IconRefresh /> {t('пересканировать')}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card profile-facts-card">
          <div className="empty">{t('Локальные данные не прочитаны. Проверь папку osu! и запусти сканирование.')}</div>
        </div>
      )}
    </div>
  );
}
