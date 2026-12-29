// Page mode: seek the page at sample times and judge what stands on each frame. MIT licence.
// It uses the same browser as examples/*/render.mjs: playwright, with CHROME_PATH if set.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collect } from './in-page.mjs';
import { finding, hidePaths } from './report.mjs';
import { judgeOverlaps, judgePlace, judgeText, placedSamples, readMinSize, samePlace, smallSamples, visibility } from './rules.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STEP = 0.25;         // s between sample times
const NEIGHBOUR = 0.1;     // s before and after, to see whether a text stands still
const READY_LIMIT = 60000; // ms

export function findBrowser() {
  for (const base of [HERE, process.cwd()]) {
    try {
      return createRequire(path.join(base, 'resolve.js'))('playwright').chromium;
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  return null;
}

// Texts with the same words are told apart by their turn: "hai#0", "hai#1".
const keyed = (texts) => texts.map((text, i) => ({ ...text, key: `${text.content}#${texts.slice(0, i).filter((t) => t.content === text.content).length}` }));

// What one sample frame shows. Position and size are judged later, over all samples.
function judgeFrame(now, neighbours) {
  const texts = keyed(now.texts).map((text) => {
    const others = neighbours.flatMap((frame) => frame.filter((t) => t.key === text.key));
    return { ...text, seen: visibility(text, now.surfaces), atRest: !others.length || others.some((o) => samePlace(text, o)) };
  }).filter((text) => text.seen !== 'gone')
    .map((text) => ({ ...text, place: text.seen === 'shown' ? judgePlace(text, now.surfaces) : [] }));
  const found = texts.flatMap((text) => {
    const list = text.seen === 'shown' ? judgeText(text, { atRest: false })
      : [finding('WARN', 'covered', `"${text.content}" is hidden behind a shape`, 'check that it is meant to be hidden')].filter(() => text.atRest);
    return list.map((f) => ({ ...f, content: text.content }));
  });
  const overlaps = judgeOverlaps(texts.filter((t) => t.seen === 'shown' && t.atRest));
  return { texts, found: [...found, ...overlaps] };
}

// Position and size faults of each text, from its samples over the whole video.
function judgeHistories(frames, minSize) {
  const histories = frames.reduce((map, frame, index) => frame.texts.filter((t) => t.seen === 'shown').reduce(
    (all, text) => all.set(text.key, [...(all.get(text.key) ?? []), { ...text, index, t: frame.t, small: text.size < minSize - 0.5 }]), map), new Map());
  return [...histories.values()].flatMap((history) => {
    const place = placedSamples(history).flatMap((s) => s.place.map((f) => ({ ...f, at: s.t, content: s.content })));
    const size = smallSamples(history).flatMap((s) => judgeText(s, { minSize })
      .filter((f) => f.what === 'text-size').map((f) => ({ ...f, at: s.t, content: s.content })));
    return [...place, ...size];
  });
}

// One line for each fault: its first and last sample time.
function merge(timed) {
  const lines = timed.toSorted((a, b) => a.at - b.at).reduce((map, f) => {
    const key = `${f.what}|${['text-size', 'off-screen'].includes(f.what) ? f.content : f.text}`;
    return map.set(key, map.has(key) ? { ...map.get(key), until: f.at } : f);
  }, new Map());
  return [...lines.values()];
}

// Seeks the page like the renderer does, and notes errors that seek throws and catches itself.
async function seeker(page) {
  const caught = new Set();
  const debug = await page.context().newCDPSession(page);
  debug.on('Debugger.paused', ({ data }) => {
    caught.add(String(data?.description ?? data?.value).split('\n')[0]);
    debug.send('Debugger.resume').catch(() => {}); // the browser may be closing
  });
  await debug.send('Debugger.enable');
  const watch = (state) => debug.send('Debugger.setPauseOnExceptions', { state });
  const shot = async (t) => {
    await watch('all');
    await page.evaluate((s) => window.seek(s), t);
    await watch('none');
    return page.evaluate(collect);
  };
  return { shot, caught };
}

async function sample(page) {
  const { fps, duration } = await page.evaluate(() => ({ fps: window.FPS || 30, duration: window.DURATION }));
  const onFrame = (t) => Math.round(t * fps) / fps;
  const last = onFrame(duration - 1 / fps);
  const times = [...new Set([...Array.from({ length: Math.ceil(duration / STEP) }, (_, i) => onFrame(i * STEP)).filter((t) => t < last), last])];
  const { shot, caught } = await seeker(page);
  const frames = [];
  for (const t of times) {
    const neighbours = [];
    for (const near of [onFrame(t - NEIGHBOUR), onFrame(t + NEIGHBOUR)]) {
      if (near >= 0 && near <= last && near !== t) neighbours.push(keyed((await shot(near)).texts));
    }
    const now = await shot(t);
    frames.push({ t, canvas: now.canvas, unread: now.unread, ...judgeFrame(now, neighbours) });
  }
  return { frames, caught: [...caught] };
}

function summariseFrames({ frames, caught }) {
  const minSize = readMinSize();
  const timed = frames.flatMap((frame) => frame.found.map((f) => ({ ...f, at: frame.t })));
  const texts = frames.flatMap((frame) => frame.texts);
  const rested = new Set(texts.filter((t) => t.atRest).map((t) => t.content));
  const all = new Set(texts.map((t) => t.content));
  const thrown = caught.map((message) => finding('FAIL', 'seek-error', `window.seek threw "${hidePaths(message)}" and caught it`, 'repair it; let errors reach the check, no try/catch inside seek'));
  const unread = [...new Set(frames.flatMap((f) => f.unread))]
    .map((where) => finding('FAIL', 'unread', `words drawn through ${where} cannot be read by the check`, 'put the words in ordinary HTML or SVG text'));
  const unjudged = [...all].filter((content) => !rested.has(content))
    .map((content) => finding('WARN', 'moving', `"${content}" never stood still at a sample time`, 'look at the frames where it moves'));
  const canvas = frames.some((f) => f.canvas)
    ? [finding('WARN', 'canvas', 'the page draws on a canvas', 'words drawn there cannot be checked: look at the frames')]
    : [];
  const none = all.size ? [] : [finding('FAIL', 'no-text', 'no text was found on the page', 'draw the words as HTML or SVG text, so that they can be checked')];
  return {
    findings: [...thrown, ...unread, ...merge([...timed, ...judgeHistories(frames, minSize)]), ...unjudged, ...canvas, ...none],
    info: [`page: ${frames.length} sample times, ${all.size} different texts`],
  };
}

export async function checkPage(input) {
  const file = path.resolve(input);
  const folder = path.dirname(file) + path.sep;
  // The output is pasted into notes: it must not carry local folder names.
  const local = (text) => hidePaths(String(text).split('\n')[0].replaceAll(pathToFileURL(folder).href, '').replaceAll(folder, '')).trim();
  const failed = (reason, fix = 'give a page that follows the seek contract of code-video-render') =>
    ({ findings: [finding('FAIL', 'page', local(reason), fix)], info: [] });
  if (!existsSync(file)) return failed(`${path.basename(file)} not found`);
  const chromium = findBrowser();
  if (!chromium) return failed('playwright is not installed', 'npm i playwright && npx playwright install chromium');

  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const problems = [];
    page.on('pageerror', (e) => problems.push(finding('FAIL', 'page-error', local(e.message), 'repair the script of the page')));
    page.on('requestfailed', (r) => problems.push(finding('FAIL', 'not-loaded', local(r.url()), 'put the file in the project folder')));
    // A closed shadow root would hide its words from the check.
    await page.addInitScript(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function open(init) { return attach.call(this, { ...init, mode: 'open' }); };
    });
    await page.goto(`${pathToFileURL(file).href}?render`);
    const follows = await page.evaluate(async (limit) => {
      const late = new Promise((_, reject) => setTimeout(() => reject(new Error('window.READY did not resolve')), limit));
      await Promise.race([window.READY, late]);
      return typeof window.seek === 'function' && window.DURATION > 0;
    }, READY_LIMIT);
    if (!follows) return failed('the page has no window.seek or window.DURATION');
    const { findings, info } = summariseFrames(await sample(page));
    return { findings: [...problems, ...findings], info };
  } catch (error) {
    return failed(error.message);
  } finally {
    await browser?.close();
  }
}
