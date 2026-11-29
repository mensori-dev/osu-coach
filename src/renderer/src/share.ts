import type { CampaignState } from './types';
import { bridge } from './hooks';
import { fmtNum, fmtSpan, plural } from './utils';
import { locale, t } from './i18n';

/** A PNG card for Discord/Telegram: the seven covers and the honest numbers. */

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image), { once: true });
    image.addEventListener('error', () => resolve(null), { once: true });
    image.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  let value = text;
  while (value.length > 2 && ctx.measureText(value).width > maxWidth) value = value.slice(0, -1);
  return value.length < text.length ? `${value}…` : value;
}

export interface ShareCard {
  image: string;
  text: string;
}

export async function buildShareCard(campaign: CampaignState): Promise<ShareCard> {
  const stages = [...campaign.stages].sort((a, b) => a.index - b.index);
  // The main process fetches covers and hands back data URLs, so the canvas
  // stays same-origin and toDataURL does not throw a security error.
  const covers = await Promise.all(
    stages.map(async (stage) => {
      try {
        const data = await bridge.coverData(`https://assets.ppy.sh/beatmaps/${stage.map.setId}/covers/card.jpg`);
        return data ? loadImage(data) : null;
      } catch {
        return null;
      }
    }),
  );

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');

  const bg = ctx.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#1d1526');
  bg.addColorStop(0.52, '#0c0a13');
  bg.addColorStop(1, '#07060b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  const glow = ctx.createRadialGradient(540, 130, 10, 540, 130, 760);
  glow.addColorStop(0, 'rgba(255,95,162,0.26)');
  glow.addColorStop(1, 'rgba(255,95,162,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 900);

  ctx.font = '600 30px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#ff9cc7';
  ctx.fillText(t('osu! coach · забег'), 72, 96);
  ctx.font = '400 22px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#9d95b2';
  ctx.fillText(t('без ИИ, только твои цифры'), 72, 132);

  const tileW = 216;
  const tileH = 126;
  const gap = 12;
  stages.forEach((stage, index) => {
    const row = index < 4 ? 0 : 1;
    const col = row === 0 ? index : index - 4;
    const count = row === 0 ? Math.min(4, stages.length) : stages.length - countOfFirstRow(stages.length);
    const rowWidth = count * tileW + (count - 1) * gap;
    const x = (1080 - rowWidth) / 2 + col * (tileW + gap);
    const y = 168 + row * (tileH + 30 + gap);

    ctx.save();
    roundRect(ctx, x, y, tileW, tileH, 14);
    ctx.clip();
    const image = covers[index];
    if (image) ctx.drawImage(image, x, y, tileW, tileH);
    else {
      ctx.fillStyle = '#241b30';
      ctx.fillRect(x, y, tileW, tileH);
    }
    const shade = ctx.createLinearGradient(0, y, 0, y + tileH);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, tileW, tileH);
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, y, tileW, tileH, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 16px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = '#f7f3fb';
    ctx.fillText(fit(ctx, stage.map.title, tileW - 8), x + 4, y + tileH + 22);
    ctx.font = '500 15px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = '#9d95b2';
    ctx.fillText(`${fmtNum(stage.map.stars, 1)}★ · ${fmtNum(stage.best?.acc ?? 0, 1)}%`, x + 2, y + tileH + 43);
  });

  const done = stages.filter((stage) => stage.passed).length;
  ctx.textAlign = 'center';
  ctx.font = '800 132px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#f7f3fb';
  ctx.fillText(String(done), 470, 690);
  ctx.fillStyle = '#9d95b2';
  ctx.font = '500 76px Inter, Segoe UI, sans-serif';
  ctx.fillText('/', 552, 680);
  ctx.fillStyle = '#f7f3fb';
  ctx.font = '800 132px Inter, Segoe UI, sans-serif';
  ctx.fillText(String(stages.length), 640, 690);
  ctx.font = '500 22px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#9d95b2';
  ctx.fillText(t('этапов закрыто'), 540, 730);
  ctx.textAlign = 'left';

  const bests = stages
    .map((stage) => stage.best ?? stage.attempts[stage.attempts.length - 1])
    .filter((attempt): attempt is NonNullable<typeof attempt> => Boolean(attempt));
  const avgAcc = bests.length ? bests.reduce((sum, attempt) => sum + attempt.acc, 0) / bests.length : 0;
  const misses = stages.reduce(
    (sum, stage) => sum + stage.attempts.reduce((part, attempt) => part + attempt.miss, 0),
    0,
  );
  const attempts = stages.reduce((sum, stage) => sum + stage.attempts.length, 0);
  const firsts = stages
    .map((stage) => stage.attempts[0])
    .filter((attempt): attempt is NonNullable<typeof attempt> => Boolean(attempt));
  const firstAvg = firsts.length ? firsts.reduce((sum, attempt) => sum + attempt.acc, 0) / firsts.length : 0;
  const delta = firsts.length ? avgAcc - firstAvg : 0;
  const strong = bests.reduce<(typeof bests)[number] | null>(
    (best, attempt) => (!best || attempt.acc > best.acc ? attempt : best),
    null,
  );
  const times = stages.flatMap((stage) => stage.attempts.map((attempt) => attempt.at)).filter((at) => at > 0);
  const first = times.length ? Math.min(...times) : 0;
  const last = times.length ? Math.max(...times) : 0;
  const span = first ? Math.max(0, last - first) : 0;

  const stats: { label: string; value: string }[] = [
    { label: t('средняя точность'), value: `${fmtNum(avgAcc, 2)}%` },
    { label: t('прибавка к первой'), value: `${delta >= 0 ? '+' : ''}${fmtNum(delta, 1)} ${t('п.п.')}` },
    { label: t('сильнейшая карта'), value: strong ? `${fmtNum(strong.acc, 2)}%` : '—' },
    { label: t('промахов за забег'), value: String(misses) },
    { label: t('попыток'), value: String(attempts) },
    { label: t('времени'), value: fmtSpan(span) },
  ];

  stats.forEach((stat, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 72 + col * 476;
    const y = 782 + row * 132;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    roundRect(ctx, x, y, 456, 112, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '500 17px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = '#9d95b2';
    ctx.fillText(stat.label.toUpperCase(), x + 20, y + 32);
    ctx.font = '700 40px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = '#f7f3fb';
    ctx.fillText(fit(ctx, stat.value, 410), x + 20, y + 82);
  });

  ctx.font = '400 20px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#9d95b2';
  ctx.fillText(`${new Date().toLocaleDateString(locale())} · github.com/mensori-dev/osu-coach`, 72, 1300);

  const text = [
    t('osu! coach — забег {done}/{total}', { done, total: stages.length }),
    t('{acc}% средняя точность · {misses} {missWord} · {attempts} {attWord}', {
      acc: fmtNum(avgAcc, 2),
      misses,
      missWord: plural(misses, 'промах', 'промаха', 'промахов'),
      attempts,
      attWord: plural(attempts, 'попытка', 'попытки', 'попыток'),
    }),
    stages.map((stage) => stage.map.title).join(' · '),
  ].join('\n');

  return { image: canvas.toDataURL('image/png'), text };
}

function countOfFirstRow(total: number): number {
  return Math.min(4, total);
}

export async function shareResult(campaign: CampaignState): Promise<{ ok: boolean; error?: string; image?: string }> {
  try {
    const card = await buildShareCard(campaign);
    const copied = await bridge.shareCopy({ what: 'image', image: card.image });
    return { ok: copied.ok, error: copied.error, image: card.image };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
