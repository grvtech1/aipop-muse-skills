import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { finding, format, hidePaths, summarise } from '../report.mjs';
import { checkVideo, judgeAudio, judgeDecode, judgeMotion } from '../video.mjs';
import { makeVideo, remove, runCli, tempDir, tone } from './media.mjs';

const names = (findings, level) => findings.filter((f) => !level || f.level === level).map((f) => f.what);
const sizeOf = (file) => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim();
const samples = (values) => values.map((value, i) => ({ time: (i + 1) / 10, value }));

describe('report', () => {
  test('a finding is one line with level, time, what, text and fix', () => {
    const line = format(finding('FAIL', 'size', '"tag" is 30 px', 'use 44 px or more', 4.5));
    assert.equal(line, 'FAIL  4.5s  size  "tag" is 30 px  -> use 44 px or more');
  });
  test('time is "all" for a whole file, and a range when the fault stays', () => {
    assert.match(format(finding('FAIL', 'size', 'x', 'y')), / all /);
    assert.match(format({ ...finding('FAIL', 'size', 'x', 'y', 1), until: 2.5 }), /1\.0-2\.5s/);
  });
  test('local folders are cut from a message, web addresses are kept', () => {
    assert.equal(hidePaths(String.raw`no file at D:\Some Person\My Videos\a.mp4`), 'no file at a.mp4');
    assert.equal(hidePaths('file:///C:/Some/Folder/font.woff2'), 'font.woff2');
    assert.equal(hidePaths('cannot open /home/someone/work/a.png'), 'cannot open a.png');
    assert.equal(hidePaths('https://fonts.example.org/css'), 'https://fonts.example.org/css');
  });
  test('the summary passes with warnings and fails with one fault', () => {
    const warning = finding('WARN', 'a', 'b', 'c');
    assert.deepEqual(summarise([warning]), { ok: true, line: 'PASS: 0 fail(s), 1 warning(s)' });
    assert.deepEqual(summarise([warning, finding('FAIL', 'a', 'b', 'c')]), { ok: false, line: 'FAIL: 1 fail(s), 1 warning(s)' });
  });
});

describe('audio limits', () => {
  const good = { lufs: -14, peak: -1.5, tail: 0.1 };
  test('passes at the edges', () => {
    for (const change of [{}, { lufs: -14.5 }, { lufs: -13.5 }, { peak: -1 }, { tail: 0.3 }]) {
      assert.deepEqual(judgeAudio({ ...good, ...change }), [], JSON.stringify(change));
    }
  });
  test('fails outside them', () => {
    assert.deepEqual(names(judgeAudio({ ...good, lufs: -14.6 })), ['loudness']);
    assert.deepEqual(names(judgeAudio({ ...good, lufs: -13.4 })), ['loudness']);
    assert.deepEqual(names(judgeAudio({ ...good, peak: -0.9 })), ['true-peak']);
    assert.deepEqual(names(judgeAudio({ ...good, tail: 0.4 })), ['silent-end']);
    assert.deepEqual(names(judgeAudio({ lufs: -Infinity, peak: -Infinity, tail: 3 })), ['loudness', 'silent-end']);
  });
});

describe('the numbers of the pack', () => {
  test('loudness and peak are those of captions-and-sound', () => {
    const skill = readFileSync(new URL('../../../skills/captions-and-sound/SKILL.md', import.meta.url), 'utf8');
    const [, lufs, range, peak] = skill.match(/(-\d+) LUFS, plus or minus ([\d.]+), with a true peak of at most (-\d+) dBTP/).map(Number);
    const good = { lufs, peak, tail: 0 };
    assert.deepEqual(judgeAudio({ ...good, lufs: lufs - range }), []);
    assert.deepEqual(names(judgeAudio({ ...good, lufs: lufs - range - 0.1 })), ['loudness']);
    assert.deepEqual(names(judgeAudio({ ...good, peak: peak + 0.1 })), ['true-peak']);
  });
});

describe('a whole file', () => {
  test('every frame of its length must decode, without errors', () => {
    const whole = { frames: 600, expected: 600, error: '' };
    assert.deepEqual(judgeDecode(whole), []);
    assert.deepEqual(judgeDecode({ ...whole, frames: 598 }), []);
    assert.deepEqual(names(judgeDecode({ ...whole, frames: 300 })), ['frames']);
    assert.deepEqual(names(judgeDecode({ ...whole, error: 'partial file' })), ['decode']);
  });
});

describe('motion limits', () => {
  test('the pass marks are the ones written in code-video-render', () => {
    const skill = readFileSync(new URL('../../../skills/code-video-render/SKILL.md', import.meta.url), 'utf8');
    const mean = Number(skill.match(/average under \*\*(\d+)\*\* is a warning/)?.[1]);
    const still = Number(skill.match(/2 s stretch that averages under (\d+) is a warning/)?.[1]);
    assert.deepEqual(names(judgeMotion(samples(Array(40).fill(mean - 0.01))).findings, 'WARN'), ['motion']);
    assert.deepEqual(judgeMotion(samples(Array(40).fill(mean))).findings, []);
    assert.deepEqual(names(judgeMotion(samples([...Array(20).fill(still - 0.01), ...Array(20).fill(20)])).findings), ['still']);
    assert.ok(!skill.includes('Motion measure** (optional'));
  });
  test('a mean under 4 is a warning, never a fail', () => {
    const result = judgeMotion(samples(Array(40).fill(3.9)));
    assert.deepEqual(names(result.findings, 'WARN'), ['motion']);
    assert.deepEqual(names(result.findings, 'FAIL'), []);
    assert.equal(judgeMotion(samples(Array(40).fill(4))).findings.length, 0);
  });
  test('a still window of 2 s is a warning with its start time', () => {
    const result = judgeMotion(samples([...Array(30).fill(10), ...Array(20).fill(0.5), ...Array(30).fill(10)]));
    assert.deepEqual(names(result.findings), ['still']);
    assert.equal(result.findings[0].level, 'WARN');
    assert.equal(result.findings[0].at, 3);
    assert.equal(result.findings[0].until, 5);
  });
  test('a file too short to measure fails', () => {
    assert.deepEqual(names(judgeMotion([]).findings, 'FAIL'), ['motion']);
  });
});

describe('video files', () => {
  let dir;
  before(() => { dir = tempDir(); });
  after(() => remove(dir));

  test('a good video passes and gets a contact sheet, one frame per second', async () => {
    const file = makeVideo(dir, 'good.mp4', { parts: [['moving', 6.5]], audio: tone(6.5) });
    const { findings } = await checkVideo(file);
    assert.deepEqual(findings, []);
    const sheet = path.join(dir, 'good-contact.png');
    assert.ok(existsSync(sheet), 'contact sheet');
    const [width, height] = sizeOf(sheet).split(',').map(Number);
    assert.ok(width > 5 * 360 && width < 5 * 360 + 60, `5 tiles of 360 px across, got ${width}`);
    assert.ok(height > 2 * 640 && height < 2 * 640 + 40, `7 frames make 2 rows, got ${height}`);
  });

  test('wrong size, frame rate, codec and pixel format are each reported', async () => {
    const file = makeVideo(dir, 'wrong.mp4', { size: '720x1280', rate: 25, codec: 'mpeg4', pixFmt: 'yuv420p' });
    assert.deepEqual(names((await checkVideo(file)).findings, 'FAIL').filter((w) => w !== 'motion'), ['frame-size', 'frame-rate', 'codec']);
    const other = makeVideo(dir, 'wrong444.mp4', { pixFmt: 'yuv444p' });
    assert.deepEqual(names((await checkVideo(other)).findings, 'FAIL'), ['pixel-format']);
  });

  test('a loud file with a high peak fails both', async () => {
    const file = makeVideo(dir, 'loud.mp4', { audio: tone(3, 18) });
    assert.deepEqual(names((await checkVideo(file)).findings), ['loudness', 'true-peak']);
  });

  test('silence at the end is found, also when the sound track is short', async () => {
    const padded = makeVideo(dir, 'padded.mp4', { parts: [['moving', 4]], audio: tone(3, 7, 1) });
    assert.deepEqual(names((await checkVideo(padded)).findings), ['silent-end']);
    const short = makeVideo(dir, 'short.mp4', { parts: [['moving', 4]], audio: tone(3) });
    assert.deepEqual(names((await checkVideo(short)).findings), ['silent-end']);
  });

  test('a still video and a still stretch are warnings', async () => {
    const dead = makeVideo(dir, 'dead.mp4', { parts: [['still', 3]] });
    const { findings } = await checkVideo(dead);
    assert.deepEqual(names(findings, 'FAIL'), []);
    assert.deepEqual(names(findings, 'WARN').sort(), ['motion', 'still']);
    const half = makeVideo(dir, 'half.mp4', { parts: [['moving', 5], ['still', 3]] });
    const warnings = (await checkVideo(half)).findings.filter((f) => f.what === 'still');
    assert.equal(warnings.length, 1);
    assert.ok(warnings[0].at >= 4.8 && warnings[0].at <= 6, `starts near 5 s, got ${warnings[0].at}`);
  });

  test('a file that is not a video fails without showing its folder', async () => {
    const file = path.join(dir, 'broken.mp4');
    writeFileSync(file, 'not a video');
    const { findings } = await checkVideo(file);
    assert.deepEqual(names(findings, 'FAIL'), ['file']);
    assert.ok(!findings[0].text.includes(dir), findings[0].text);
  });

  test('a file cut in half fails, although its header still says the full length', async () => {
    const file = makeVideo(dir, 'whole.mp4', { parts: [['moving', 4]], faststart: true });
    const half = path.join(dir, 'half-file.mp4');
    const bytes = readFileSync(file);
    writeFileSync(half, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const found = names((await checkVideo(half)).findings, 'FAIL');
    assert.ok(found.includes('frames'), found.join());
    assert.ok(found.includes('decode'), found.join());
  });

  test('a video that is not labelled bt709 is a warning', async () => {
    const file = makeVideo(dir, 'plain.mp4', { labelled: false });
    const { findings } = await checkVideo(file);
    assert.deepEqual(findings.map((f) => [f.level, f.what]), [['WARN', 'colour']]);
  });

  test('the encoding settings of the pack give a labelled file', async () => {
    const root = new URL('../../../', import.meta.url);
    const skill = readFileSync(new URL('skills/code-video-render/SKILL.md', root), 'utf8');
    const render = readFileSync(new URL('examples/low-power-mode/render.mjs', root), 'utf8');
    const filter = skill.match(/-vf "(scale=[^"]+)"/)[1];
    assert.ok(render.includes(`'${filter}'`), 'render.mjs uses the filter of the skill');
    const labels = skill.match(/-color_primaries \S+ -color_trc \S+ -colorspace \S+ -color_range \S+/)[0].split(' ');
    const file = path.join(dir, 'as-the-pack.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-t', '1', '-i', 'testsrc2=size=1080x1920:rate=30', '-vf', filter, '-c:v', 'libx264', '-preset', 'ultrafast', ...labels, file]);
    assert.ok(!names((await checkVideo(file)).findings).includes('colour'));
  });

  test('command line: an empty argument is wrong use, never a skipped check', () => {
    const file = makeVideo(dir, 'cli-empty.mp4');
    for (const args of [['--page', ''], [file, '--page', ''], [''], ['', '--page', 'x.html']]) {
      const result = runCli(...args);
      assert.equal(result.status, 1, JSON.stringify(args));
      assert.match(result.stderr, /^Usage:/, JSON.stringify(args));
      assert.equal(result.stdout, '');
    }
  });

  test('command line: exit 1 and one line per fault', () => {
    const file = makeVideo(dir, 'cli-bad.mp4', { size: '720x1280' });
    const result = runCli(file);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stdout, /^FAIL {2}all {2}frame-size {2}720x1280 {2}-> /m);
    assert.match(result.stdout, /^FAIL: 1 fail\(s\), 0 warning\(s\)$/m);
    assert.ok(!result.stdout.includes(dir), 'no local folder in the output');
  });

  test('command line: exit 0 on a good file, exit 1 on wrong use', () => {
    const file = makeVideo(dir, 'cli-good.mp4');
    const result = runCli(file);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /^PASS: 0 fail\(s\), 0 warning\(s\)$/m);
    assert.match(result.stdout, /contact sheet: cli-good-contact\.png/);
    assert.equal(runCli().status, 1);
    assert.equal(runCli('--unknown', file).status, 1);
  });
});
