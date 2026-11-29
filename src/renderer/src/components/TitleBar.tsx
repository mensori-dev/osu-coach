import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { LivePayload } from '../types';
import { useT } from '../i18n';
import { BrandMark } from './BrandMark';
import { IconClose, IconCompress, IconExpand, IconMinus, IconSquare } from './Icons';

export type Tab = 'live' | 'plays' | 'plan' | 'dash' | 'maps' | 'profile' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'live', label: 'Лайв' },
  { id: 'plays', label: 'Разборы' },
  { id: 'plan', label: 'План' },
  { id: 'dash', label: 'Прогресс' },
  { id: 'maps', label: 'Карты' },
  { id: 'profile', label: 'Профиль' },
  { id: 'settings', label: 'Настройки' },
];

interface Props {
  tab: Tab;
  onTab: (tab: Tab) => void;
  live: LivePayload | null;
  demo: boolean;
  onDemo: (on: boolean) => void;
  onHelp: () => void;
}

export function TitleBar({ tab, onTab, live, demo, onDemo, onHelp }: Props) {
  const t = useT();
  const connected = Boolean(live?.tosu.connected);
  const [winState, setWinState] = useState({ maximized: false, fullscreen: false });

  useEffect(() => {
    let alive = true;
    void window.api?.win.state().then((state) => {
      if (alive && state) setWinState(state);
    });
    const offState = window.api?.win.onState(setWinState);
    const offFrame = window.api?.win.onFrame(setWinState);
    return () => {
      alive = false;
      offState?.();
      offFrame?.();
    };
  }, []);

  const full = winState.fullscreen;
  const maxed = winState.maximized;

  const status = demo
    ? { tone: 'demo', text: 'демо-режим' }
    : connected
      ? { tone: 'live', text: 'tosu на связи' }
      : { tone: 'off', text: 'tosu выключен' };

  return (
    <header className="titlebar">
      <div className="brand">
        <span className="brand-mark">
          <BrandMark size={24} />
        </span>
        <span>
          osu!<em>coach</em>
        </span>
        <small>live</small>
      </div>

      <nav className="tabs">
        {TABS.map((item) => (
          <button key={item.id} className={'tab' + (tab === item.id ? ' active' : '')} onClick={() => onTab(item.id)}>
            {tab === item.id && (
              <motion.span
                layoutId="tab-indicator"
                className="tab-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span style={{ position: 'relative' }}>{t(item.label)}</span>
          </button>
        ))}
      </nav>

      <div className="spacer" />

      <button className="help-btn" onClick={onHelp} title={t('как пользоваться')} aria-label={t('как пользоваться')}>
        ?
      </button>

      <button
        className="status-pill"
        onClick={() => onDemo(!demo)}
        title={demo ? t('Выключить демо-режим') : t('Включить демо-режим')}
      >
        <i className={'dot ' + status.tone} />
        <span className="status-text">{t(status.text)}</span>
      </button>

      <div className="win-controls">
        <button className="win-btn" onClick={() => window.api?.win.min()} aria-label={t('Свернуть')}>
          <IconMinus />
        </button>
        <button
          className="win-btn"
          onClick={() => window.api?.win.full()}
          aria-label={full ? t('Выйти из полного экрана') : t('На весь экран')}
        >
          {full ? <IconCompress /> : <IconExpand />}
        </button>
        <button
          className="win-btn"
          onClick={() => window.api?.win.max()}
          aria-label={maxed ? t('Вернуть окно') : t('Развернуть')}
        >
          <IconSquare />
        </button>
        <button className="win-btn close" onClick={() => window.api?.win.close()} aria-label={t('Закрыть')}>
          <IconClose />
        </button>
      </div>
    </header>
  );
}
