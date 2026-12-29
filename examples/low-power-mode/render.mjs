// Renders a page that follows the seek contract. MIT licence.
// Needs Node 20 or newer, `npm i playwright`, `npx playwright install chromium`, and ffmpeg on the PATH.
//
//   node render.mjs index.html picture.mp4                 the whole video, without captions
//   node render.mjs index.html captioned.mp4 --captions    the whole video, with captions
//   node render.mjs index.html stills --at 0,2.5,6.8       full-size PNG stills into the folder "stills"
//   node render.mjs index.html --check                     draws four frames twice and compares them
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const [page_, out] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const has = (name) => process.argv.includes(`--${name}`);
if (!page_ || (!out && !has('check'))) throw new Error('Usage: node render.mjs <page.html> <out.mp4 | folder | --check>');
const times = has('at') ? process.argv[process.argv.indexOf('--at') + 1].split(',').map(Number) : null;

// Without this flag the browser redraws only what changed, and edges differ slightly between two runs.
const args = ['--disable-partial-raster'];
const browser = await chromium.launch({ args, executablePath: process.env.CHROME_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => errors.push(`not loaded: ${r.url()}`));
  const captions = has('captions') || times || has('check') ? '' : '&captions=0';
  await page.goto(`${pathToFileURL(path.resolve(page_)).href}?render${captions}`);
  await page.evaluate(() => window.READY);
  const { fps, duration } = await page.evaluate(() => ({ fps: window.FPS, duration: window.DURATION }));
  const shot = async (t) => {
    await page.evaluate((s) => window.seek(s), t);
    return page.screenshot({ type: 'png' });
  };

  if (has('check')) {
    const hash = async (t) => createHash('sha256').update(await shot(t)).digest('hex');
    const at = [0.1, 0.35, 0.6, 0.95].map((p) => Math.round(p * duration * fps) / fps);
    const first = [], second = [];
    for (const t of at) first.push(await hash(t));
    for (const t of [...at].reverse()) second.unshift(await hash(t));
    const same = first.every((h, i) => h === second[i]);
    console.log(same ? 'PASS: the same time gives the same picture' : 'FAIL: a frame depends on something other than t');
    if (!same) process.exitCode = 1;
  } else if (times) {
    await mkdir(out, { recursive: true });
    for (const t of times) await writeFile(path.join(out, `still-${t.toFixed(2)}s.png`), await shot(t));
  } else {
    const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = once(ffmpeg, 'close');
    const frames = Math.round(duration * fps);
    for (let n = 0; n < frames; n += 1) {
      if (!ffmpeg.stdin.write(await shot(n / fps))) await once(ffmpeg.stdin, 'drain');
    }
    ffmpeg.stdin.end();
    const [code] = await closed;
    if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`);
    console.log(`${out}: ${frames} frames at ${fps} fps`);
  }
  if (errors.length) throw new Error(errors.join('\n'));
} finally {
  await browser.close();
}
