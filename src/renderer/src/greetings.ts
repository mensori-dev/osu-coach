import type { Bootstrap } from './types';
import { fmtInt, fmtNum } from './utils';
import { t } from './i18n';

export interface Greeting {
  title: string;
  sub: string;
}

/**
 * A line for this launch. Picked at random, but built only from things the app
 * can actually see: the nick, the hour, the local database. Two launches in a
 * row should not sound the same, so the caller re-rolls on every open.
 */
export function buildGreeting(boot: Bootstrap | null, now = new Date()): Greeting {
  const nick = boot?.api.profile?.username || boot?.live?.player?.name || boot?.settings.user || '';
  const who = nick || t('брат');

  const hour = now.getHours();
  const daypart = hour < 5 ? 'ночь' : hour < 12 ? 'утро' : hour < 18 ? 'день' : 'вечер';
  const timeWord = hour < 5 ? 'ночью' : hour < 12 ? 'с утра' : hour < 18 ? 'днём' : 'вечером';

  const scan = boot?.scan;
  const plays = scan?.playsTotal ?? 0;
  const rank = boot?.api.profile?.rank ?? null;
  const pp = boot?.api.profile?.pp ?? 0;
  const acc = scan?.avgAcc ?? null;
  const activeDays = scan?.daily?.filter((point) => point.plays > 0).length ?? 0;

  const intros = [
    t('Привет, {who}', { who }),
    t('О, {who}', { who }),
    t('Здорово, {who}', { who }),
    t('Йо, {who}', { who }),
    t('Снова ты, {who}', { who }),
    t('На связи, {who}', { who }),
    t('Хэй, {who}', { who }),
  ];

  const subs: string[] = [];

  if (activeDays >= 2 && acc != null) {
    subs.push(t('держишь {acc}% за последние дни', { acc: fmtNum(acc, 1) }));
  }
  if (rank) {
    subs.push(t('сейчас #{rank} в мире', { rank: fmtInt(rank) }));
  }
  if (pp > 0) {
    subs.push(t('{pp} pp в кармане', { pp: fmtInt(pp) }));
  }
  if (plays > 0) {
    subs.push(
      t('{plays} {word} уже разобрано', {
        plays: fmtInt(plays),
        word: plays === 1 ? t('плей') : t('плеев'),
      }),
    );
  }
  subs.push(t('сегодня {daypart} — самое время для пары карт', { daypart: t(daypart) }));
  subs.push(t('{timeWord} osu! заходит особенно', { timeWord: t(timeWord) }));

  const title = intros[Math.floor(Math.random() * intros.length)];
  const sub = subs[Math.floor(Math.random() * subs.length)];

  return { title, sub };
}
