// Small synthetic videos, made with ffmpeg lavfi. No network.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check.mjs');

export const tempDir = () => mkdtempSync(path.join(os.tmpdir(), 'check-'));
export const remove = (dir) => rmSync(dir, { recursive: true, force: true });
export const runCli = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

const MOVING = (size, rate) => `testsrc2=size=${size}:rate=${rate},scroll=horizontal=0.02:vertical=0.01`;
const STILL = (size, rate) => `color=c=0xEAD9B8:size=${size}:rate=${rate}`;

// parts: list of [kind, seconds]; audio: an ffmpeg lavfi source with its own length, or null.
export function makeVideo(dir, name, { size = '1080x1920', rate = 30, codec = 'libx264', pixFmt = 'yuv420p', parts = [['moving', 3]], audio = null, labelled = true, faststart = false } = {}) {
  const file = path.join(dir, name);
  const inputs = parts.flatMap(([kind, seconds]) => ['-f', 'lavfi', '-t', String(seconds), '-i', (kind === 'moving' ? MOVING : STILL)(size, rate)]);
  const sound = audio ? ['-f', 'lavfi', '-i', audio] : [];
  const label = labelled ? ',setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv' : '';
  const join = `${parts.map((_, i) => `[${i}:v]`).join('')}concat=n=${parts.length}:v=1:a=0${label}[v]`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, ...sound, '-filter_complex', join, '-map', '[v]',
    ...(audio ? ['-map', `${parts.length}:a`, '-c:a', 'aac', '-b:a', '192k'] : []),
    ...(faststart ? ['-movflags', '+faststart'] : []),
    '-c:v', codec, ...(codec === 'libx264' ? ['-preset', 'ultrafast'] : []), '-pix_fmt', pixFmt, file]);
  return file;
}

// A 1 kHz tone. 7 dB over the lavfi default is close to -14 LUFS.
export const tone = (seconds, gainDb = 7, pad = 0) =>
  `sine=frequency=1000:sample_rate=48000:duration=${seconds},volume=${gainDb}dB${pad ? `,apad=pad_dur=${pad}` : ''}`;
