/**
 * Records a tab through CDP screencast: Chrome pushes frames with real
 * timestamps, so slow compositing never stretches the video.
 *
 * node scripts/record-tour.mjs <out.mp4> [seconds]
 *
 * Expects a Chrome tab with the renderer open (mock bridge) on port 9222.
 */
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';

const PORT = Number(process.env.CDP_PORT || 9222);
const OUT = resolve(process.argv[2] || 'docs/assets/demo-en.mp4');
const SECONDS = Number(process.argv[3] || 34);
const W = Number(process.env.WIDTH || 1440);
const H = Number(process.env.HEIGHT || 810);
const FPS = 15;
// DPR=2 снимает вдвое крупнее: кадр потом можно резать и он останется резким.
const DPR = Number(process.env.DPR || 1);
const FORMAT = process.env.FORMAT === 'png' ? 'png' : 'jpeg';
const QUALITY = Number(process.env.QUALITY || 92);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function findTab() {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
  const list = await res.json();
  return list.find((t) => t.type === 'page' && t.url.includes('localhost:5173'));
}

class Client {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.onEvent = () => {};
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { ok, fail } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
      } else if (msg.method) {
        this.onEvent(msg.method, msg.params);
      }
    });
  }

  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((ok, fail) => {
      ws.addEventListener('open', ok, { once: true });
      ws.addEventListener('error', fail, { once: true });
    });
    return new Client(ws);
  }

  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, fail) => this.pending.set(id, { ok, fail }));
  }

  async eval(expression) {
    return this.send('Runtime.evaluate', { expression, awaitPromise: true, userGesture: true });
  }
}

const tab = await findTab();
if (!tab) {
  console.error('no localhost:5173 tab in Chrome on 9222');
  process.exit(1);
}

const client = await Client.connect(tab.webSocketDebuggerUrl);
await client.send('Page.enable');
await client.send('Runtime.enable');
await client.send('Page.bringToFront');
await client.send('Emulation.setDeviceMetricsOverride', {
  width: W,
  height: H,
  deviceScaleFactor: DPR,
  mobile: false,
});

const frames = [];
let started = 0;

client.onEvent = async (method, params) => {
  if (method === 'Page.screencastFrame') {
    if (!started) started = params.metadata.timestamp;
    frames.push({ data: params.data, at: params.metadata.timestamp });
    await client.send('Page.screencastFrameAck', { sessionId: params.sessionId });
  }
};

await client.send('Page.startScreencast', {
  format: FORMAT,
  ...(FORMAT === 'jpeg' ? { quality: QUALITY } : {}),
  maxWidth: W * DPR,
  maxHeight: H * DPR,
  everyNthFrame: 1,
});

const actions = [
  { at: 7000, js: "Array.from(document.querySelectorAll('.tab')).find(b=>/^(Plays|Разборы)$/.test(b.textContent.trim()))?.click()" },
  { at: 10700, js: "Array.from(document.querySelectorAll('.tab')).find(b=>/^(Progress|Прогресс)$/.test(b.textContent.trim()))?.click()" },
  { at: 15000, js: "Array.from(document.querySelectorAll('.tab')).find(b=>/^(Maps|Карты)$/.test(b.textContent.trim()))?.click()" },
  { at: 19000, js: "Array.from(document.querySelectorAll('.tab')).find(b=>/^(Live|LIVE)$/.test(b.textContent.trim()))?.click()" },
];

const timers = actions.map((action) =>
  setTimeout(() => {
    client.eval(action.js).catch((err) => console.error('action failed:', err.message));
  }, action.at),
);

await sleep(SECONDS * 1000 + 600);
timers.forEach(clearTimeout);
await client.send('Page.stopScreencast');
client.ws.close();

if (frames.length < 10) {
  console.error('too few frames:', frames.length);
  process.exit(1);
}

const dir = join(dirname(OUT), '_frames');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const list = [];
const ext = FORMAT === 'png' ? 'png' : 'jpg';
frames.forEach((frame, index) => {
  const name = `f${String(index).padStart(5, '0')}.${ext}`;
  writeFileSync(join(dir, name), Buffer.from(frame.data, 'base64'));
  const next = frames[index + 1]?.at ?? frame.at + 1 / FPS;
  const duration = Math.min(1, Math.max(1 / 60, next - frame.at));
  list.push(`file '${name}'`, `duration ${duration.toFixed(4)}`);
});
list.push(`file 'f${String(frames.length - 1).padStart(5, '0')}.${ext}'`);
writeFileSync(join(dir, 'list.txt'), list.join('\n'));

console.log(`frames: ${frames.length}, span: ${(frames.at(-1).at - frames[0].at).toFixed(1)} s`);

mkdirSync(dirname(OUT), { recursive: true });
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    join(dir, 'list.txt'),
    '-fps_mode',
    'vfr',
    '-vf',
    'pad=ceil(iw/2)*2:ceil(ih/2)*2',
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
    OUT,
  ],
  { stdio: 'inherit' },
);
rmSync(dir, { recursive: true, force: true });
console.log('video: ' + OUT);
