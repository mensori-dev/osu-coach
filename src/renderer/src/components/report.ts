import type { Bootstrap } from '../types';
import { t } from '../i18n';

const REPO = 'https://github.com/mensori-dev/osu-coach';

function line(label: string, value: string | number | null | undefined): string | null {
  if (value == null || value === '') return null;
  return `- ${label}: ${value}`;
}

/**
 * A GitHub issue with a filled body. It is only a link: nothing is sent until
 * the person presses «Submit» on GitHub. Nickname, paths and API keys stay out.
 */
export function reportUrl(boot: Bootstrap): string {
  const scan = boot.scan;
  const settings = boot.settings;
  const electron = /Electron\/[\d.]+/.exec(navigator.userAgent)?.[0] ?? 'Electron';
  const screen = `${window.screen.width}×${window.screen.height}`;
  const tosu = boot.tosu.connected || boot.live.tosu.connected;

  const summary = [
    line(t('версия'), boot.version),
    line(t('платформа'), `${navigator.platform || 'unknown'} · ${electron}`),
    line(t('экран'), screen),
    line(t('тема'), t(settings.theme)),
    line(t('язык'), settings.language),
    line('tosu', tosu ? t('подключён') : t('выключен')),
    line(t('ключи osu! API'), settings.apiClientId.length > 0 ? t('заданы') : t('нет')),
    scan
      ? line(
          t('база'),
          t('{maps} карт · {plays} скоров · {unique} уникальных · комфорт {comfort}★', {
            maps: scan.mapsTotal,
            plays: scan.playsTotal,
            unique: scan.uniqueMaps,
            comfort: scan.comfortStar == null ? '—' : scan.comfortStar.toFixed(1),
          }),
        )
      : t('- база: ещё не прочитана'),
    line(t('ошибка скана'), scan?.error),
    line(t('ошибка osu! API'), boot.api.status.error),
  ]
    .filter(Boolean)
    .join('\n');

  const body = [
    t('### Что случилось'),
    '',
    t('<!-- пара предложений: что делал, что ожидал и что получилось -->'),
    '',
    t('### Шаги'),
    '',
    '1. ',
    '2. ',
    '',
    t('### Сводка приложения'),
    '',
    summary,
    '',
    t('### Скриншот или запись'),
    '',
    t('<!-- можно перетащить сюда картинку; профиль и секреты прикладывать не нужно -->'),
    '',
    t('_Сводка собрана приложением. Ник, пути и ключи в неё не попадают._'),
  ].join('\n');

  const title = `osu! coach ${boot.version}: `;
  return `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
