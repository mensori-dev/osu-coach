/**
 * Builds the vertical promo (1080×1920, ~20 s) from docs/assets/demo.mp4.
 * Run from the repo root: node scripts/make-promo.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const input = path.join(root, 'docs', 'assets', 'demo.mp4');
const output = path.join(root, 'docs', 'assets', 'demo-20.mp4');
const poster = path.join(root, 'docs', 'assets', 'demo-20-poster.jpg');
const font = "'C\\:/Windows/Fonts/arialbd.ttf'";

if (!existsSync(input)) {
  console.error('docs/assets/demo.mp4 not found');
  process.exit(1);
}

const W = 1080;
const H = 1920;
const BOX_Y = 600;
const BOX_H = 608;

function caption(title, sub) {
  return [
    `drawtext=fontfile=${font}:text='${title}':fontcolor=0xf7f3fb:fontsize=64:x=(w-text_w)/2:y=190`,
    `drawtext=fontfile=${font}:text='${sub}':fontcolor=0xc2bbd2:fontsize=34:x=(w-text_w)/2:y=290`,
  ].join(',');
}

function frame(index, title, sub) {
  return (
    `[${index}:v]scale=${W}:${BOX_H}:force_original_aspect_ratio=decrease:flags=lanczos,` +
    `pad=${W}:${BOX_H}:(ow-iw)/2:(oh-ih)/2:color=0x07060b,setsar=1,fps=30,` +
    `pad=${W}:${H}:0:${BOX_Y}:color=0x07060b,` +
    `drawbox=x=0:y=${BOX_Y - 1}:w=${W}:h=1:color=0xffffff@0.14:t=fill,` +
    `${caption(title, sub)},` +
    `drawtext=fontfile=${font}:text='osu! coach':fontcolor=0xf7f3fb:fontsize=54:x=(w-text_w)/2:y=1400,` +
    `drawtext=fontfile=${font}:text='stable + tosu · free, MIT':fontcolor=0x9d95b2:fontsize=30:x=(w-text_w)/2:y=1480,` +
    `drawtext=fontfile=${font}:text='github.com/mensori-dev/osu-coach':fontcolor=0x9d95b2:fontsize=26:x=(w-text_w)/2:y=1540` +
    `[v${index}]`
  );
}

const endCard =
  `[4:v]fps=30,` +
  `drawtext=fontfile=${font}:text='osu! coach':fontcolor=0xf7f3fb:fontsize=118:x=(w-text_w)/2:y=780,` +
  `drawtext=fontfile=${font}:text='stable + tosu · free, MIT':fontcolor=0xc2bbd2:fontsize=38:x=(w-text_w)/2:y=940,` +
  `drawtext=fontfile=${font}:text='github.com/mensori-dev/osu-coach':fontcolor=0x9d95b2:fontsize=30:x=(w-text_w)/2:y=1620` +
  `[v4]`;

const filter = [
  frame(0, 'SEE WHERE IT BREAKS', 'live accuracy, combo and pp through tosu'),
  frame(1, 'YOUR LAST 10 PLAYS', 'compared with your own curve'),
  frame(2, 'A SESSION FOR TONIGHT', 'seven maps, targets from your own numbers'),
  frame(3, 'MAPS BY YOUR TASTE', 'genre, language, artists you play'),
  endCard,
  '[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[out]',
].join(';');

const args = [
  '-y',
  '-v',
  'error',
  '-ss',
  '2',
  '-t',
  '4',
  '-i',
  input,
  '-ss',
  '9',
  '-t',
  '4',
  '-i',
  input,
  '-ss',
  '16',
  '-t',
  '5',
  '-i',
  input,
  '-ss',
  '25',
  '-t',
  '5',
  '-i',
  input,
  '-f',
  'lavfi',
  '-i',
  `color=c=0x07060b:s=${W}x${H}:d=2:r=30`,
  '-filter_complex',
  filter,
  '-map',
  '[out]',
  '-an',
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-crf',
  '22',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  output,
];

console.log('building', output);
const result = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);

// The same four cuts without captions, for the landing page hero.
const wide = path.join(root, 'docs', 'assets', 'demo-20-wide.mp4');
const wideFilter =
  '[0:v]trim=0:4,setpts=PTS-STARTPTS[a];[1:v]trim=0:4,setpts=PTS-STARTPTS[b];[2:v]trim=0:5,setpts=PTS-STARTPTS[c];[3:v]trim=0:5,setpts=PTS-STARTPTS[d];[a][b][c][d]concat=n=4:v=1:a=0[out]';
console.log('building', wide);
const wideResult = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-ss',
    '2',
    '-t',
    '4',
    '-i',
    input,
    '-ss',
    '9',
    '-t',
    '4',
    '-i',
    input,
    '-ss',
    '16',
    '-t',
    '5',
    '-i',
    input,
    '-ss',
    '25',
    '-t',
    '5',
    '-i',
    input,
    '-filter_complex',
    wideFilter,
    '-map',
    '[out]',
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '22',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    wide,
  ],
  { stdio: 'inherit' },
);
if (wideResult.status !== 0) process.exit(wideResult.status ?? 1);

const posterResult = spawnSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-ss', '1.2', '-i', output, '-frames:v', '1', '-q:v', '3', poster],
  { stdio: 'inherit' },
);

const widePoster = path.join(root, 'docs', 'assets', 'demo-20-wide-poster.jpg');
spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', '1.2', '-i', wide, '-frames:v', '1', '-q:v', '3', widePoster], {
  stdio: 'inherit',
});
process.exit(posterResult.status ?? 0);
