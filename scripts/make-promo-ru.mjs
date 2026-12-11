/**
 * Builds the Russian vertical promo with a voiceover (1080×1920, ~19 s) for TikTok/Reels/Shorts.
 *
 * Source footage: docs/assets/demo-hd.mp4 — запись интерфейса 1920 px по ширине (не JPEG-скринкаст),
 * поэтому кадр при обрезке остаётся резким.
 * Voiceover:      docs/assets/voice-ru-dmitry.mp3 (Microsoft neural voice, ru-RU-Dmitry).
 * Caption timings follow the pauses detected in the voiceover, so the text lands on the phrase.
 *
 * Run from the repo root: node scripts/make-promo-ru.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const input = path.join(root, 'docs', 'assets', 'demo-hd.mp4');
const voice = path.join(root, 'docs', 'assets', 'voice-ru-dmitry.mp3');
const output = path.join(root, 'docs', 'assets', 'demo-ru.mp4');
const poster = path.join(root, 'docs', 'assets', 'demo-ru-poster.jpg');
const font = "'C\\:/Windows/Fonts/arialbd.ttf'";

for (const file of [input, voice]) {
  if (!existsSync(file)) {
    console.error('не найден', file);
    process.exit(1);
  }
}

const W = 1080;
const H = 1920;
const BOX_Y = 620;
const BOX_H = 608;
const TOTAL = 18.888;

/**
 * len — длина куска по паузам в озвучке;
 * src — с какой секунды брать запись;
 * cw/ch — размер окна вырезки, cx/cy — где оно стоит в кадре 1920×1008.
 */
const cuts = [
  { len: 3.91, src: 1.2, cw: 760, ch: 454, cx: 580, cy: 193, title: 'ПОЧЕМУ НЕ РАСТЁШЬ?', sub: 'если не видно, где ты падаешь' },
  { len: 3.66, src: 4.2, cw: 760, ch: 454, cx: 580, cy: 193, title: 'ВИДНО, ГДЕ СЫПЛЕШЬСЯ', sub: 'живая точность, комбо и pp' },
  { len: 3.65, src: 8.4, cw: 900, ch: 537, cx: 440, cy: 46, title: 'СТРИМЫ · ДЖАМПЫ · СЕКУНДЫ', sub: 'разбор последних десяти плеев' },
  { len: 4.19, src: 11.6, cw: 1100, ch: 656, cx: 0, cy: 150, title: 'ПРОГРЕСС И ПЛАН', sub: 'карты и цели из твоей же базы' },
];

function caption(title, sub) {
  // Заголовок выезжает снизу за 0.35 с, подпись проявляется чуть позже.
  return [
    `drawtext=fontfile=${font}:text='${title}':fontcolor=0xf7f3fb:fontsize=62:` +
      `x=(w-text_w)/2:y='170+38*(1-min(t/0.35,1))'`,
    `drawtext=fontfile=${font}:text='${sub}':fontcolor=0xc2bbd2:fontsize=32:` +
      `x=(w-text_w)/2:y=268:alpha='min(1,max(0,(t-0.18)/0.35))'`,
  ].join(',');
}

const parts = cuts.map((c, i) => {
  return (
    `[${i}:v]setpts=PTS-STARTPTS,` +
    // Лёгкий дрейф окна вместо статичного кадра: запись «живёт», текст остаётся резким.
    `crop=${c.cw}:${c.ch}:x='${c.cx}+7*sin(t/2.4)':y='${c.cy}+5*sin(t/3.3)',` +
    `scale=${W}:${BOX_H}:flags=lanczos,setsar=1,fps=30,` +
    `pad=${W}:${H}:0:${BOX_Y}:color=0x07060b,` +
    `drawbox=x=0:y=${BOX_Y - 1}:w=${W}:h=1:color=0xffffff@0.14:t=fill,` +
    `${caption(c.title, c.sub)},` +
    `drawtext=fontfile=${font}:text='ссылка в описании · github.com/mensori-dev/osu-coach':` +
    `fontcolor=0x9d95b2:fontsize=26:x=(w-text_w)/2:y=1410` +
    `[v${i}]`
  );
});

const tail = TOTAL - 15.41;
const endCard =
  `[4:v]fps=30,` +
  `drawtext=fontfile=${font}:text='osu! coach':fontcolor=0xf7f3fb:fontsize=112:x=(w-text_w)/2:y=760:alpha='min(1,t/0.4)',` +
  `drawtext=fontfile=${font}:text='бесплатно · Windows · MIT':fontcolor=0xc2bbd2:fontsize=36:x=(w-text_w)/2:y=920:alpha='min(1,max(0,(t-0.2)/0.4))',` +
  `drawtext=fontfile=${font}:text='ссылка в описании':fontcolor=0x9d95b2:fontsize=32:x=(w-text_w)/2:y=1000:alpha='min(1,max(0,(t-0.4)/0.4))'` +
  `[v4]`;

const filter = [
  ...parts,
  endCard,
  `[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[cat]`,
  `[cat]vignette=PI/5[out]`,
].join(';');

const args = ['-y', '-v', 'error'];
for (const c of cuts) args.push('-ss', String(c.src), '-t', c.len.toFixed(3), '-i', input);
args.push('-f', 'lavfi', '-i', `color=c=0x07060b:s=${W}x${H}:d=${tail.toFixed(3)}:r=30`);
args.push('-i', voice);
args.push(
  '-filter_complex',
  filter,
  '-map',
  '[out]',
  '-map',
  '5:a',
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-crf',
  '19',
  '-pix_fmt',
  'yuv420p',
  '-c:a',
  'aac',
  '-b:a',
  '160k',
  '-af',
  'loudnorm=I=-14:TP=-1.5:LRA=9',
  '-shortest',
  '-movflags',
  '+faststart',
  output,
);

console.log('building', output);
const result = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);

// Кадр-обложка для превью в Телеграме и на лендинге.
const posterResult = spawnSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-ss', '1.5', '-i', output, '-frames:v', '1', '-q:v', '3', poster],
  { stdio: 'inherit' },
);
process.exit(posterResult.status ?? 0);
