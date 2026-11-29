import { useEffect, useState } from 'react';
import type { Bootstrap, Settings, UpdateState } from '../types';
import { bridge } from '../hooks';
import { fmtInt } from '../utils';
import { THEMES } from '../theme';
import { IconDownload, IconExternal, IconRefresh } from './Icons';
import { reportUrl } from './report';
import { setLang, useT } from '../i18n';

interface Props {
  boot: Bootstrap;
  onPatch: (patch: Partial<Settings>) => Promise<void>;
  onScan: () => void;
  onRefresh: () => void;
  accent?: { source: string; a?: string; b?: string };
}

const GOAL_LABEL: Record<Settings['goal'], string> = {
  accuracy: 'точность',
  pp: 'pp',
  consistency: 'стабильность',
  speed: 'скорость',
  fun: 'в кайф',
};

const STYLE_LABEL: Record<Settings['style'], string> = {
  jumps: 'джампы',
  streams: 'стримы',
  tech: 'техно',
  mixed: 'всё подряд',
  unknown: '—',
};

const MOD_LABEL: Record<Settings['modPref'], string> = {
  nm: 'без модов',
  hr: 'HR',
  dt: 'DT',
  hd: 'HD',
  other: 'другое',
  unknown: '—',
};

const TAP_LABEL: Record<Settings['tapping'], string> = {
  single: 'одним пальцем',
  alternate: 'чередую',
  two: 'двумя руками',
  depends: 'по-разному',
  unknown: '—',
};

const DEVICE_LABEL: Record<Settings['device'], string> = {
  mouse: 'мышь',
  tablet: 'планшет',
  touchpad: 'тачпад',
  unknown: '—',
};

const UPDATE_TEXT: Record<UpdateState['status'], string> = {
  idle: 'ещё не проверял',
  dev: 'в дев-режиме обновления не проверяются',
  checking: 'проверяю…',
  current: 'у тебя последняя версия',
  available: 'есть новая версия',
  downloading: 'качаю…',
  ready: 'скачано, жду перезапуска',
  error: 'проверить не вышло',
};

function UpdateRow() {
  const t = useT();
  const [state, setState] = useState<UpdateState | null>(null);

  useEffect(() => {
    let alive = true;
    bridge.updates
      .state()
      .then((value) => {
        if (alive) setState(value);
      })
      .catch(() => {});
    const off = bridge.updates.onState((value) => {
      if (alive) setState(value);
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  const status = state?.status ?? 'idle';
  const busy = status === 'checking' || status === 'downloading';

  return (
    <>
      <p className="set-desc">
        {t(
          'Обновления берутся с GitHub, откуда ты скачал приложение. Ничего не качается само: жмёшь «обновить» — и версия ставится поверх, настройки и данные остаются.',
        )}
      </p>
      <p className="note">
        {t(UPDATE_TEXT[status])}
        {state?.version && status === 'available' ? ` · ${state.version}` : ''}
        {status === 'downloading' ? ` · ${state?.percent ?? 0}%` : ''}
      </p>
      <div className="actions" style={{ justifyContent: 'flex-start' }}>
        <button className="btn ghost" onClick={() => void bridge.updates.check()} disabled={busy}>
          <IconRefresh /> {t('проверить')}
        </button>
        {status === 'available' && (
          <button className="btn" onClick={() => void bridge.updates.download()}>
            <IconDownload /> {t('скачать {version}', { version: state?.version ?? '' })}
          </button>
        )}
        {status === 'ready' && (
          <button className="btn" onClick={() => void bridge.updates.install()}>
            {t('перезапустить')}
          </button>
        )}
      </div>
    </>
  );
}

export function SettingsView({ boot, onPatch, onScan, onRefresh, accent }: Props) {
  const t = useT();
  const [user, setUser] = useState(boot.settings.user);
  const [port, setPort] = useState(String(boot.settings.tosuPort));
  const [osuDir, setOsuDir] = useState(boot.settings.osuDir);
  const [clientId, setClientId] = useState(boot.settings.apiClientId);
  const [clientSecret, setClientSecret] = useState('');
  const [dataNote, setDataNote] = useState('');

  const tosuOk = boot.live.tosu.connected || boot.tosu.connected;
  const apiOk = boot.api.status.configured && !boot.api.status.error;
  const scan = boot.scan;

  return (
    <div className="settings fade-in">
      <div className="set-group">{t('связь')}</div>
      <div className="card set-card">
        <div className="set-title">
          {t('Живые данные')}
          <span className={'badge ' + (tosuOk ? 'ok' : 'warn')}>{tosuOk ? t('на связи') : t('нет связи')}</span>
        </div>
        <p className="set-desc">
          {t(
            'tosu читает состояние osu! и отдаёт его сюда. Запусти tosu, потом osu!. Если osu! запущен от админа — tosu тоже от админа.',
          )}
        </p>

        <div className="field">
          <label>{t('порт')}</label>
          <input
            className="input"
            value={port}
            onChange={(e) => setPort(e.target.value.replace(/\D/g, '').slice(0, 5))}
            onBlur={() => {
              const value = Number(port) || 24050;
              if (value !== boot.settings.tosuPort) onPatch({ tosuPort: value });
            }}
          />
        </div>

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn" onClick={() => bridge.openExternal('https://github.com/tosuapp/tosu/releases')}>
            <IconDownload /> {t('скачать tosu')}
          </button>
          <button className="btn ghost" onClick={() => bridge.openExternal('https://tosu.app')}>
            <IconExternal /> {t('документация')}
          </button>
        </div>
      </div>

      <div className="card set-card">
        <div className="set-title">
          {t('Демо-режим')}
          <span className={'badge ' + (boot.settings.demo ? 'warn' : '')}>
            {boot.settings.demo ? t('включён') : t('выключен')}
          </span>
        </div>
        <p className="set-desc">
          {t('Показывает интерфейс без игры. Удобно, чтобы посмотреть, что получится, или показать друзьям.')}
        </p>
        <div className="switch-row">
          <p>
            <b>{t('Демо')}</b>
            {t('Синтетическая игра, ничего не отправляется')}
          </p>
          <button
            className={'switch ' + (boot.settings.demo ? 'on' : '')}
            onClick={() => onPatch({ demo: !boot.settings.demo })}
            aria-label={t('Демо-режим')}
          />
        </div>
      </div>

      <div className="set-group">{t('аккаунт')}</div>
      <div className="card set-card">
        <div className="set-title">
          {t('Аккаунт osu!')}
          <span className={'badge ' + (apiOk ? 'ok' : 'warn')}>{apiOk ? t('подключён') : t('нет данных')}</span>
        </div>
        <p className="set-desc">
          {t('Ник нужен, чтобы тянуть профиль, топ-плеи и статистику. Ключи можно вставить здесь или положить в')}{' '}
          <b>.env</b>{' '}
          {t(
            'рядом с прогой. Без ключей всё равно работают лайв, кривая навыка и подбор карт — только по локальным данным.',
          )}
        </p>

        <div className="field">
          <label>{t('ник')}</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              style={{ flex: 1 }}
              value={user}
              onChange={(e) => setUser(e.target.value.trim())}
            />
            <button
              className="btn"
              onClick={() => {
                if (user && user !== boot.settings.user) onPatch({ user });
                else onRefresh();
              }}
            >
              {t('сохранить')}
            </button>
          </div>
        </div>

        <div className="field">
          <label>client id</label>
          <input
            className="input"
            value={clientId}
            placeholder={boot.api.status.configured ? t('ключи уже заданы') : t('число из osu! OAuth')}
            onChange={(event) => setClientId(event.target.value.trim())}
            spellCheck={false}
          />
        </div>

        <div className="field">
          <label>client secret</label>
          <input
            className="input"
            type="password"
            value={clientSecret}
            placeholder={
              boot.api.status.configured ? t('•••••••• — оставь пустым, чтобы не менять') : t('секрет из osu! OAuth')
            }
            onChange={(event) => setClientSecret(event.target.value.trim())}
            spellCheck={false}
            autoComplete="off"
          />
          <span className="field-hint">
            {t(
              'хранятся только на этом компьютере, в settings.json. Создай приложение по ссылке ниже: Callback URL можно оставить пустым, если форма требует — http://localhost. Скопируй ID и секрет сюда. Наружу уходят лишь запросы к osu! API',
            )}
          </span>
        </div>

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button
            className="btn"
            onClick={async () => {
              const patch: Partial<Settings> = {};
              if (clientId.trim() && clientId.trim() !== boot.settings.apiClientId) patch.apiClientId = clientId.trim();
              if (clientSecret.trim()) patch.apiClientSecret = clientSecret.trim();
              if (Object.keys(patch).length) await onPatch(patch);
              setClientSecret('');
              onRefresh();
            }}
          >
            {t('сохранить ключи')}
          </button>
          <button
            className="btn ghost"
            onClick={() => bridge.openExternal('https://osu.ppy.sh/home/account/edit#new-oauth-application')}
          >
            <IconExternal /> {t('где взять ключи')}
          </button>
        </div>

        <div>
          <div className="kv">
            <span>{t('статус')}</span>
            <b>{boot.api.status.error ? boot.api.status.error : apiOk ? t('ок') : t('не настроено')}</b>
          </div>
          <div className="kv">
            <span>{t('последнее обновление')}</span>
            <b>
              {boot.api.status.fetchedAt
                ? new Date(boot.api.status.fetchedAt).toLocaleTimeString('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </b>
          </div>
          <div className="kv">
            <span>{t('топ-плеев')}</span>
            <b>{fmtInt(boot.api.best.length)}</b>
          </div>
        </div>

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn ghost" onClick={onRefresh}>
            <IconRefresh /> {t('обновить API')}
          </button>
        </div>
      </div>

      <div className="set-group">{t('данные')}</div>
      <div className="card set-card">
        <div className="set-title">
          {t('Локальные данные')}
          <span className={'badge ' + (scan?.ok ? 'ok' : 'warn')}>{scan?.ok ? t('прочитано') : t('ошибка')}</span>
        </div>
        <p className="set-desc">
          {t('Карты и все локальные скоры берутся прямо из папки osu!, без интернета. Это база для кривой навыка.')}
        </p>

        <div>
          <div className="kv">
            <span>{t('карт в базе')}</span>
            <b>{fmtInt(scan?.mapsTotal)}</b>
          </div>
          <div className="kv">
            <span>{t('сыграно скоров')}</span>
            <b>{fmtInt(scan?.playsTotal)}</b>
          </div>
          <div className="kv">
            <span>{t('уникальных карт')}</span>
            <b>{fmtInt(scan?.uniqueMaps)}</b>
          </div>
        </div>

        <div className="field">
          <label>{t('папка osu!')}</label>
          <input
            className="input"
            value={osuDir}
            placeholder={boot.paths.osuDir}
            onChange={(event) => setOsuDir(event.target.value)}
            onBlur={async () => {
              if (osuDir.trim() !== boot.settings.osuDir) {
                await onPatch({ osuDir: osuDir.trim() });
                onScan();
              }
            }}
          />
          <span className="field-hint">
            {t('пусто = автоопределение. Меняй, только если osu! установлен в нестандартное место')}
          </span>
        </div>
        <div className="field">
          <label>{t('данные проги')}</label>
          <div className="path">{boot.paths.dataDir}</div>
        </div>

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn" onClick={onScan}>
            <IconRefresh /> {t('пересканировать')}
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              setDataNote('');
              void bridge.exportProfile().then((result) => {
                if (result.ok) setDataNote(t('Профиль и диагностика сохранены: {path}', { path: result.path ?? '' }));
                else if (!result.cancelled)
                  setDataNote(t('Экспорт не вышло: {error}.', { error: result.error || t('ошибка') }));
              });
            }}
          >
            {t('экспорт профиля')}
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              setDataNote('');
              void bridge.importProfile().then((result) => {
                if (result.ok) setDataNote(t('Профиль загружен. Секрет osu! API остался твоим.'));
                else if (!result.cancelled)
                  setDataNote(t('Импорт не вышло: {error}.', { error: result.error || t('ошибка') }));
              });
            }}
          >
            {t('импорт профиля')}
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              void bridge.openExternal(reportUrl(boot));
              setDataNote(t('Открыл GitHub. Проверь текст и нажми «Submit» уже там: сама прога ничего не отправляет.'));
            }}
          >
            {t('сообщить о проблеме')}
          </button>
        </div>
        {dataNote && <p className="note">{dataNote}</p>}
        <p className="note">
          {t(
            'Файл содержит настройки, сканы и забеги. Ничего не отправляется само: это ручной бэкап и диагностика для баг-репорта. Кнопка «сообщить о проблеме» кладёт в issue только версию, платформу, счётчики базы, тему и язык; ника, путей и ключей там нет.',
          )}
        </p>
        {scan?.error && <p className="note">{t('Ошибка: {error}', { error: scan.error })}</p>}
      </div>

      <div className="set-group">{t('вид')}</div>
      <div className="card set-card">
        <div className="set-title">{t('Язык')}</div>
        <p className="set-desc">
          {t('Интерфейс переключается сразу, выбор сохраняется. Названия карт, ники и пути не переводятся.')}
        </p>
        <div className="choice-row">
          {(
            [
              ['ru', 'Русский'],
              ['en', 'English'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={'choice' + (boot.settings.language === value ? ' on' : '')}
              onClick={() => {
                setLang(value);
                void onPatch({ language: value, languageChosen: true });
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card set-card">
        <div className="set-title">
          {t('Оформление')}
          <span className="badge">
            {t(THEMES.find((item) => item.key === boot.settings.theme)?.label ?? 'обложка')}
          </span>
        </div>
        <p className="set-desc">
          {t('Акцентный цвет интерфейса.')} <b>{t('Обложка')}</b>{' '}
          {t(
            'подстраивается под текущую карту в лайве, остальные держат выбранную пару цветов постоянно. Тема применяется мгновенно, по всей проге.',
          )}
        </p>
        <div className="theme-grid">
          {THEMES.map((item) => {
            const on = boot.settings.theme === item.key;
            return (
              <button
                key={item.key}
                className={'theme-pick' + (on ? ' on' : '')}
                onClick={() => onPatch({ theme: item.key })}
                title={t(item.hint)}
              >
                <span
                  className="theme-swatch"
                  style={{ background: `linear-gradient(135deg, ${item.pink}, ${item.violet})` }}
                />
                <b>{t(item.label)}</b>
                <span className="theme-hint">{t(item.hint)}</span>
              </button>
            );
          })}
        </div>
        {accent && (
          <p className="note set-accent-note">
            {accent.source}
            {accent.a && (
              <>
                {' · '}
                <i className="set-accent-dot" style={{ background: accent.a }} />
                {accent.a}
              </>
            )}
            {accent.b && (
              <>
                {' · '}
                <i className="set-accent-dot" style={{ background: accent.b }} />
                {accent.b}
              </>
            )}
          </p>
        )}
      </div>

      <div className="card set-card">
        <div className="set-title">
          {t('Оверлей поверх osu!')}
          <span className={'badge ' + (boot.settings.overlay ? 'ok' : '')}>
            {boot.settings.overlay ? t('включён') : t('выключен')}
          </span>
        </div>
        <p className="set-desc">
          {t(
            'Маленькая панель с точностью, комбо, pp и прогрессом поверх игры. Один монитор — не проблема: панель висит в углу того же экрана. Важен только режим osu!:',
          )}{' '}
          <b>borderless</b>{' '}
          {t(
            'или оконный. Эксклюзивный фуллскрин Windows перекрывает всё, и обойти это без вмешательства в игру нельзя.',
          )}
        </p>

        <div className="switch-row">
          <p>
            <b>{t('Показывать оверлей')}</b>
            {t('Отдельное прозрачное окно, клики проходят сквозь него')}
          </p>
          <button
            className={'switch ' + (boot.settings.overlay ? 'on' : '')}
            onClick={() => onPatch({ overlay: !boot.settings.overlay })}
            aria-label={t('Оверлей')}
          />
        </div>

        <div className="field">
          <label>{t('положение')}</label>
          <div className="choice-row">
            {(
              [
                ['tl', 'слева сверху'],
                ['tr', 'справа сверху'],
                ['bl', 'слева снизу'],
                ['br', 'справа снизу'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                className={'choice' + (boot.settings.overlayPos === value ? ' on' : '')}
                onClick={() => onPatch({ overlayPos: value })}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <div className="borderless-help">
          <b>{t('как включить borderless в osu!')}</b>
          <ol>
            <li>Options → Graphics → Display mode</li>
            <li>{t('выбери Borderless')}</li>
            <li>{t('разрешение поставь как у монитора')}</li>
          </ol>
          <p>{t('После этого панель будет видна поверх игры. Эксклюзивный фуллскрин она не пробьёт.')}</p>
        </div>
      </div>

      <div className="card set-card">
        <div className="set-title">{t('Настройка под себя')}</div>
        <p className="set-desc">
          {t(
            'Эти ответы задаются один раз при первом запуске и влияют на план, подсказки и подбор карт. Меняются вручную, если что-то поменялось в жизни.',
          )}
        </p>
        <div className="kv">
          <span>{t('устройство')}</span>
          <b>{t(DEVICE_LABEL[boot.settings.device])}</b>
        </div>
        <div className="kv">
          <span>{t('техника')}</span>
          <b>{t(TAP_LABEL[boot.settings.tapping])}</b>
        </div>
        <div className="kv">
          <span>{t('цель')}</span>
          <b>{t(GOAL_LABEL[boot.settings.goal])}</b>
        </div>
        <div className="kv">
          <span>{t('стиль')}</span>
          <b>{t(STYLE_LABEL[boot.settings.style])}</b>
        </div>
        <div className="kv">
          <span>{t('моды')}</span>
          <b>{t(MOD_LABEL[boot.settings.modPref])}</b>
        </div>
        <div className="kv">
          <span>{t('в день')}</span>
          <b>{t('{n} мин', { n: boot.settings.dailyMinutes })}</b>
        </div>
        {boot.settings.music && (
          <div className="kv">
            <span>{t('музыка')}</span>
            <b>{boot.settings.music}</b>
          </div>
        )}
      </div>

      <div className="set-group">{t('программа')}</div>
      <div className="card set-card">
        <div className="set-title">{t('обновления')}</div>
        <UpdateRow />
      </div>

      <div className="card set-card">
        <div className="set-title">{t('О проге')}</div>
        <p className="set-desc">
          {t(
            'osu! coach {version}. Локальные данные читаются из osu!.db и scores.db, живые — из tosu, профиль — из osu! API v2. Ничего не пишет в игру и не отправляет на сервер, кроме запросов к официальному API.',
            { version: boot.version },
          )}
        </p>
        <p className="note">
          {t('Совет: играй в borderless, если хочешь держать окно рядом. Эксклюзивный фуллскрин перекрывает всё.')}
        </p>
      </div>
    </div>
  );
}
