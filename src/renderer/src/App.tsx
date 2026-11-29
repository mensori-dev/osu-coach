import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { Bootstrap, CampaignState, FreshPlay, Settings } from './types';
import { bridge, useLive } from './hooks';
import { TitleBar, type Tab } from './components/TitleBar';
import { LiveView } from './components/LiveView';
import { Dashboard } from './components/Dashboard';
import { SettingsView } from './components/SettingsView';
import { MapFinder } from './components/MapFinder';
import { ProfileView } from './components/ProfileView';
import { PlaysView } from './components/PlaysView';
import { PlanView } from './components/PlanView';
import { Onboarding } from './components/Onboarding';
import { Splash } from './components/Splash';
import { Greeting } from './components/Greeting';
import { Tutorial } from './components/Tutorial';
import { UpdateBar } from './components/UpdateBar';
import { RecordToast } from './components/RecordToast';
import { Finale } from './components/Finale';
import { THEMES, accentStyle, themeCover, themeStyle } from './theme';
import { useCoverAccent } from './components/accent';
import { setLang, useLang, useT } from './i18n';
// Live data arrives 20 times a second. Pages that do not depend on it should
// not re-render that often, so they are memoised and receive stable callbacks.
const MemoPlays = memo(PlaysView);
const MemoPlan = memo(PlanView);
const MemoDashboard = memo(Dashboard);
const MemoMapFinder = memo(MapFinder);
const MemoProfile = memo(ProfileView);
const MemoSettings = memo(SettingsView);

export default function App() {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useState<Tab>('live');
  // Which play the «разборы» tab should open on, set by «открыть разбор».
  const [focusPlay, setFocusPlay] = useState<{ id: number; at: number } | null>(null);
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [minElapsed, setMinElapsed] = useState(false);
  const [tour, setTour] = useState(false);
  const [greet, setGreet] = useState(true);
  const [maxed, setMaxed] = useState(false);
  const live = useLive();

  const load = useCallback(() => {
    bridge
      .bootstrap()
      .then(setBoot)
      .catch((err) => setBootError(String(err instanceof Error ? err.message : err)));
  }, []);

  useEffect(() => {
    load();
    // A splash that vanishes in 80 ms reads as a glitch, not as loading.
    const id = window.setTimeout(() => setMinElapsed(true), 900);
    return () => window.clearTimeout(id);
  }, [load]);

  // The main process watches scores.db and pushes a fresh bootstrap whenever a
  // play lands, so every tab moves on its own.
  useEffect(() => bridge.onData(setBoot), []);

  // Rounded corners belong to a floating window; a maximized or fullscreen one
  // fills the screen and should be square.
  useEffect(() => window.api?.win.onFrame?.((state) => setMaxed(state.maximized || state.fullscreen)), []);

  // F11 toggles a true fullscreen (covers the taskbar), like the titlebar button.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'F11') {
        event.preventDefault();
        window.api?.win.full();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const patch = useCallback(async (next: Partial<Settings>) => {
    setBoot((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...next } } : prev));
    const saved = await bridge.setSettings(next);
    setBoot((prev) => (prev ? { ...prev, settings: saved } : prev));
  }, []);

  // The main process has already resolved the first launch from the system
  // language and saved it, so the renderer only mirrors the stored value.
  const savedLang = boot?.settings.language;
  useEffect(() => {
    if (savedLang) setLang(savedLang);
  }, [savedLang]);

  // Assistive tech and spellcheckers read the document language.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const goMaps = useCallback(() => setTab('maps'), []);
  const goPlays = useCallback((mapId?: number) => {
    setFocusPlay(mapId ? { id: mapId, at: Date.now() } : null);
    setTab('plays');
  }, []);
  const setDemo = useCallback(
    (on: boolean) => {
      void patch({ demo: on });
    },
    [patch],
  );
  const openHelp = useCallback(() => {
    setGreet(false);
    setTour(true);
  }, []);

  const rescan = useCallback(async () => {
    await bridge.scan();
    const fresh = await bridge.bootstrap();
    setBoot(fresh);
  }, []);

  const refreshApi = useCallback(async () => {
    const api = await bridge.refreshApi();
    setBoot((prev) => (prev ? { ...prev, api } : prev));
  }, []);

  // The tour shows itself once, right after onboarding. The «?» in the titlebar
  // brings it back any time. «Seen» is stored the moment it closes.
  const closeTour = useCallback(() => {
    setTour(false);
    setGreet(false);
    if (boot && !boot.settings.tutorialSeen) void patch({ tutorialSeen: true });
  }, [boot, patch]);

  // Stable identity: the greeting must lift on its own even while live data
  // re-renders the tree every second.
  const closeGreet = useCallback(() => setGreet(false), []);

  const autoTour = Boolean(boot?.settings.onboarded && !boot?.settings.tutorialSeen);
  // Order on a fresh device: onboarding → full-screen hello → the UI with the tour.
  // The tour waits for the hello to lift so the two never overlap.
  const tourOpen = tour || (autoTour && !greet && minElapsed);

  // osu! flushes scores.db when it leaves the results screen, not the moment a
  // map ends. Keep the finished run in memory until the db catches up.
  const [fresh, setFresh] = useState<FreshPlay | null>(null);
  const [finaleOpen, setFinaleOpen] = useState(false);
  /** Which run the finale is showing: the live one or an archived snapshot. */
  const [finaleCampaign, setFinaleCampaign] = useState<CampaignState | null>(null);
  const prevState = useRef<string | null>(null);
  const liveRef = useRef(live);
  useEffect(() => {
    liveRef.current = live;
  }, [live]);

  const liveState = live?.state ?? null;
  useEffect(() => {
    const wasResults = prevState.current === 'results';
    prevState.current = liveState;

    if (liveState === 'results') {
      const current = liveRef.current;
      if (!wasResults && current?.beatmap && current?.play) {
        setFresh({
          id: current.beatmap.id,
          title: current.beatmap.title,
          artist: current.beatmap.artist,
          diff: current.beatmap.version,
          mapper: current.beatmap.mapper,
          stars: current.beatmap.stars,
          acc: current.play.accuracy,
          mods: current.play.mods,
          combo: current.play.combo,
          miss: current.play.hits.miss,
          at: Date.now(),
          setId: current.beatmap.setId,
          bpm: current.beatmap.bpm,
          ar: current.beatmap.ar,
          drainTime: Math.round(current.beatmap.lengthMs / 1000),
        });
      }
      // The db is flushed on leaving results, but the exact moment differs per
      // install. Try a few times; the folder watcher is the safety net.
      void rescan();
      const timers = [2500, 7000, 16000].map((ms) => window.setTimeout(() => void rescan(), ms));
      return () => timers.forEach((timer) => window.clearTimeout(timer));
    }

    if (wasResults) void rescan();
  }, [liveState, rescan]);

  const payload = live ?? boot?.live ?? null;
  const demo = Boolean(boot?.settings.demo);
  const theme = boot?.settings.theme ?? 'cover';

  // «обложка» follows the live map, then the run that just ended, then the last
  // one in the database. The middle step keeps the artwork after results close.
  const accentCover = theme === 'cover' ? themeCover(boot, payload, fresh) : null;
  const coverAccent = useCoverAccent(accentCover);
  const appStyle =
    themeStyle(theme) ??
    (coverAccent ? accentStyle(coverAccent.a, coverAccent.b, coverAccent.tint, coverAccent.soft) : undefined);

  // One honest line in Settings: where the accent came from and the two colours
  // actually in use. Memoised so the settings page does not re-render 20 a second.
  const accentInfo = useMemo(() => {
    if (theme !== 'cover') {
      const choice = THEMES.find((item) => item.key === theme) ?? THEMES[0];
      return { source: t('тема «{name}»', { name: t(choice.label) }), a: choice.pink, b: choice.violet };
    }
    const source = !accentCover
      ? t('обложки пока нет')
      : accentCover.startsWith('http://127.0.0.1:')
        ? t('обложка текущей карты (tosu)')
        : t('обложка карты (CDN)');
    return { source, a: coverAccent?.a, b: coverAccent?.b };
  }, [theme, accentCover, coverAccent, t]);

  const campaign = boot?.campaign ?? null;
  const campaignDone = Boolean(
    campaign && campaign.progress.total > 0 && campaign.progress.done === campaign.progress.total,
  );
  const finaleKey = campaign?.createdAt ?? 0;
  const finaleSeen = boot?.settings.finaleSeen ?? 0;

  // The finale shows itself once per run, shortly after the last stage lands,
  // and never again on the next launch unless the run is rebuilt.
  useEffect(() => {
    if (!campaignDone || !finaleKey || finaleSeen === finaleKey) return;
    const timer = window.setTimeout(() => {
      setFinaleCampaign(campaign);
      setFinaleOpen(true);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [campaign, campaignDone, finaleKey, finaleSeen]);

  // No argument means the current run; an archived snapshot opens the same
  // overlay in read-only mode and never touches finaleSeen.
  const showFinale = useCallback(
    (target?: CampaignState) => {
      setFinaleCampaign(target ?? campaign ?? null);
      setFinaleOpen(true);
    },
    [campaign],
  );
  const closeFinale = useCallback(() => {
    setFinaleOpen(false);
    if (finaleCampaign?.createdAt === finaleKey && finaleKey && finaleSeen !== finaleKey) {
      void patch({ finaleSeen: finaleKey });
    }
  }, [finaleCampaign, finaleKey, finaleSeen, patch]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={'app' + (maxed ? ' maxed' : '') + (accentCover ? ' cover' : '')} style={appStyle}>
        {accentCover && (
          <div className="cover-bg" aria-hidden>
            <AnimatePresence initial={false}>
              <motion.div
                key={accentCover}
                className="cover-bg-img"
                style={{ backgroundImage: `url("${accentCover}")` }}
                initial={{ opacity: 0, scale: 1.16 }}
                animate={{ opacity: 0.8, scale: 1.12 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.9, ease: 'easeOut' }, scale: { duration: 6, ease: 'easeOut' } }}
              />
            </AnimatePresence>
            <div className="cover-bg-scrim" />
          </div>
        )}
        <div className="aurora">
          <span className="a1" />
          <span className="a2" />
          <span className="a3" />
        </div>
        <div className="vignette" />

        <TitleBar tab={tab} onTab={setTab} live={payload} demo={demo} onDemo={setDemo} onHelp={openHelp} />

        <div className="content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              className="page"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'live' && (
                <LiveView
                  live={payload}
                  demo={demo}
                  boot={boot}
                  accent={theme === 'cover'}
                  onDemo={setDemo}
                  onOpenPlays={goPlays}
                  onTab={setTab}
                />
              )}

              {tab === 'plays' &&
                (boot ? (
                  <MemoPlays boot={boot} fresh={fresh} focus={focusPlay} onScan={rescan} />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}

              {tab === 'plan' &&
                (boot ? (
                  <MemoPlan boot={boot} onOpenMaps={goMaps} onShowFinale={showFinale} onViewArchive={showFinale} />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}

              {tab === 'dash' &&
                (boot ? (
                  <MemoDashboard boot={boot} live={live} onRefresh={refreshApi} onTab={setTab} />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}

              {tab === 'maps' &&
                (boot ? (
                  <MemoMapFinder
                    boot={boot}
                    onScan={rescan}
                    liveMapId={live?.beatmap?.id ?? 0}
                    onPatchSettings={patch}
                  />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}

              {tab === 'profile' &&
                (boot ? (
                  <MemoProfile boot={boot} onScan={rescan} />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}

              {tab === 'settings' &&
                (boot ? (
                  <MemoSettings
                    boot={boot}
                    onPatch={patch}
                    onScan={rescan}
                    onRefresh={refreshApi}
                    accent={accentInfo}
                  />
                ) : (
                  <div className="empty">{t('Читаю данные…')}</div>
                ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {boot && !boot.settings.onboarded && <Onboarding boot={boot} onPatch={patch} onScan={rescan} />}

        {boot && minElapsed && <UpdateBar />}
        {boot && minElapsed && <RecordToast />}

        <AnimatePresence>
          {boot && greet && minElapsed && boot.settings.onboarded && !tourOpen && (
            <Greeting boot={boot} onClose={closeGreet} />
          )}
        </AnimatePresence>

        <AnimatePresence>{tourOpen && boot && <Tutorial onTab={setTab} onClose={closeTour} />}</AnimatePresence>

        <AnimatePresence>
          {finaleOpen && finaleCampaign && <Finale campaign={finaleCampaign} onClose={closeFinale} />}
        </AnimatePresence>

        <AnimatePresence>
          {!(boot && minElapsed) && (
            <Splash
              error={bootError}
              onRetry={() => {
                setBootError(null);
                load();
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
