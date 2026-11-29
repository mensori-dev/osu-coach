import { useState } from 'react';
import { bridge } from '../hooks';
import { useT } from '../i18n';
import { IconCheck, IconExternal, IconRefresh } from './Icons';

const OAUTH_URL = 'https://osu.ppy.sh/home/account/edit#new-oauth-application';

/** Three concrete steps to get personal osu! API keys, without sharing ours. */
export function ApiGuide({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function check() {
    setBusy(true);
    setNote('');
    try {
      const result = await bridge.refreshApi();
      setNote(
        result.status.configured
          ? result.status.error
            ? t('Ключи есть, но osu! не ответил: {error}', { error: result.status.error })
            : t('Подключено. Новые карты появятся через пару секунд.')
          : t('Ключи пока не найдены. Проверь, что сохранил их в Настройках.'),
      );
    } catch (err) {
      setNote(t('Проверка не вышла: {error}', { error: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={'api-guide' + (compact ? ' compact' : '')}>
      <div className="api-guide-head">
        <IconCheck size={14} />
        <b>{t('Новые карты заработают после трёх шагов')}</b>
      </div>
      <ol>
        <li>
          {t('Открой')}{' '}
          <button className="link-btn" onClick={() => void bridge.openExternal(OAUTH_URL)}>
            {t('страницу OAuth-приложений osu!')} <IconExternal size={11} />
          </button>
          .
        </li>
        <li>
          {t('Создай приложение, имя любое. Callback URL можно оставить пустым, а если форма требует значение —')}{' '}
          <code>http://localhost</code>. {t('Вход через аккаунт не нужен.')}
        </li>
        <li>
          {t('Скопируй')} <b>Client ID</b> {t('и')} <b>Client Secret</b>{' '}
          {t('в Настройки, нажми «сохранить ключи» и проверь здесь.')}
        </li>
      </ol>
      <div className="api-guide-actions">
        <button className="btn ghost" onClick={() => void bridge.openExternal(OAUTH_URL)}>
          <IconExternal size={13} /> {t('открыть страницу ключей')}
        </button>
        <button className="btn" onClick={() => void check()} disabled={busy}>
          <IconRefresh size={13} /> {busy ? t('проверяю…') : t('проверить подключение')}
        </button>
      </div>
      {note && <p className="api-guide-note">{note}</p>}
      <p className="note">
        {t(
          'Секрет остаётся в твоём `settings.json` и никуда не уходит, кроме запросов к официальному API. Не жми «обновить» двадцать раз подряд: osu! просит не больше 60 запросов в минуту.',
        )}
      </p>
    </div>
  );
}
