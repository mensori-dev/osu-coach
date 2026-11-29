import { useCampaign, useLive } from '../hooks';
import { useT } from '../i18n';
import { fmtNum, fmtTime } from '../utils';

export function OverlayView() {
  const t = useT();
  const live = useLive();
  const campaign = useCampaign();
  const map = live?.beatmap;
  const play = live?.play;
  const stage = map ? (campaign?.stages.find((item) => item.map.id === map.id) ?? null) : null;
  const active = Boolean(map && play && (live?.state === 'playing' || live?.state === 'paused'));

  if (live?.state === 'results' && map && play) {
    const passed = stage ? play.accuracy >= stage.targetAcc && play.hits.miss <= stage.maxMiss : null;
    return (
      <div className={'ov ov-result' + (passed === false ? ' bad' : '')}>
        <div className="ov-top">
          <div className="ov-map">
            <b>{map.title}</b>
            <span>{passed == null ? t('результат') : passed ? t('этап зачтён') : t('до цели не дотянул')}</span>
          </div>
          <div className="ov-stars">{fmtNum(play.accuracy, 2)}%</div>
        </div>
        <div className="ov-goal-line">
          {stage
            ? t('цель ≥ {acc}% · ≤ {misses} промахов · {got} в этом заходе', {
                acc: fmtNum(stage.targetAcc, 1),
                misses: stage.maxMiss,
                got: play.hits.miss,
              })
            : `${play.hits.miss} ${t(play.hits.miss === 1 ? 'промах' : 'промахов')} · ${play.maxCombo} ${t('комбо')}`}
        </div>
      </div>
    );
  }

  if (!active || !map || !play) {
    return (
      <div className="ov ov-idle">
        <span className="ov-dot" />
        {t('osu! coach · жду игру')}
      </div>
    );
  }

  const progress = Math.max(0, Math.min(1, play.progress));
  const misses = play.hits.miss;

  return (
    <div className="ov">
      <div className="ov-top">
        <div className="ov-map">
          <b>{map.title}</b>
          <span>
            {map.artist} · [{map.version}]
          </span>
        </div>
        <div className="ov-stars">{fmtNum(map.stars, 1)}★</div>
      </div>

      {stage && (
        <div className="ov-goal-line">
          {t('цель ≥ {acc}% · ≤ {misses} промахов', { acc: fmtNum(stage.targetAcc, 1), misses: stage.maxMiss })}
        </div>
      )}

      <div className="ov-mid">
        <div className="ov-acc">
          <b>{fmtNum(play.accuracy, 2)}</b>
          <span>%</span>
        </div>
        <div className="ov-combo">
          {t('комбо')} <b>{play.combo}</b>
          <i>/{map.maxCombo}</i>
        </div>
        <div className="ov-stats">
          <div>
            <span>pp</span>
            <b>{fmtNum(play.pp.current, 0)}</b>
          </div>
          <div>
            <span>FC</span>
            <b>{fmtNum(play.pp.fc, 0)}</b>
          </div>
          <div>
            <span>UR</span>
            <b>{fmtNum(play.ur, 0)}</b>
          </div>
        </div>
      </div>

      <div className="ov-hits">
        <span className="h300">{play.hits['300']}</span>
        <span className="h100">{play.hits['100']}</span>
        <span className="h50">{play.hits['50']}</span>
        <span className={misses ? 'hmiss bad' : 'hmiss'}>{misses}</span>
        <div className="ov-mods">{play.mods.length ? play.mods.join('') : 'NM'}</div>
      </div>

      <div className="ov-foot">
        <span>{fmtTime(play.elapsedMs)}</span>
        <div className="ov-bar">
          <i style={{ width: `${progress * 100}%` }} />
        </div>
        <span>{fmtTime(play.totalMs)}</span>
      </div>
    </div>
  );
}
