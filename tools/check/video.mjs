// Checks on the finished file, with ffprobe and ffmpeg. MIT licence.
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { finding, hidePaths } from './report.mjs';

const run = promisify(execFile);
const tool = (name, args) => run(name, args, { maxBuffer: 64 * 1024 * 1024 });

const SIZE = { width: 1080, height: 1920 };
const FPS = 30;
const AUDIO = { lufs: -14, range: 0.5, peakMax: -1, tailMax: 0.3, silenceDb: -50 };
// The loudness numbers of captions-and-sound. Tests keep these and the next ones equal to the pack.
// The pass marks of code-video-render, "Motion measure".
const MOTION = { meanMin: 4, windowSamples: 20, windowMin: 1 };
const MOTION_FILTER = 'fps=10,scale=90:160,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-';

const rate = (text) => { const [n, d = 1] = String(text).split('/').map(Number); return n / d; };

function judgeFormat(v) {
  const found = [];
  if (v.width !== SIZE.width || v.height !== SIZE.height) found.push(finding('FAIL', 'frame-size', `${v.width}x${v.height}`, `render at ${SIZE.width}x${SIZE.height}`));
  const rates = [rate(v.r_frame_rate), rate(v.avg_frame_rate)];
  if (rates.some((r) => !(Math.abs(r - FPS) < 0.02))) found.push(finding('FAIL', 'frame-rate', `${+rates[1].toFixed(2)} fps`, `render every frame at exactly ${FPS} fps`));
  if (v.codec_name !== 'h264') found.push(finding('FAIL', 'codec', v.codec_name, 'encode with -c:v libx264'));
  if (v.pix_fmt !== 'yuv420p') found.push(finding('FAIL', 'pixel-format', v.pix_fmt, 'add format=yuv420p to the video filter'));
  if ([v.color_space, v.color_primaries, v.color_transfer].some((c) => c !== 'bt709')) {
    found.push(finding('WARN', 'colour', 'not labelled bt709', 'convert and label it as code-video-render, "Rendering", shows'));
  }
  return found;
}

export function judgeAudio({ lufs, peak, tail }) {
  const found = [];
  if (!(Math.abs(lufs - AUDIO.lufs) <= AUDIO.range + 1e-9)) {
    found.push(finding('FAIL', 'loudness', `${lufs} LUFS`, `set ${AUDIO.lufs} LUFS (+/-${AUDIO.range}) in two passes (code-video-render, "setting loudness")`));
  }
  if (peak > AUDIO.peakMax) found.push(finding('FAIL', 'true-peak', `${peak} dBTP`, `keep the true peak at or under ${AUDIO.peakMax} dBTP`));
  if (tail > AUDIO.tailMax + 1e-3) {
    found.push(finding('FAIL', 'silent-end', `${tail.toFixed(2)} s of silence at the end`, `end the video at most ${AUDIO.tailMax} s after the last sound`));
  }
  return found;
}

// A cut or damaged file still shows its full length in the header: decode all of it.
export function judgeDecode({ frames, expected, error }) {
  const found = [];
  if (error) found.push(finding('FAIL', 'decode', `ffmpeg: ${error}`, 'render and encode the file again'));
  if (Math.abs(frames - expected) > Math.max(2, expected * 0.01)) {
    found.push(finding('FAIL', 'frames', `${frames} frames decode, ${expected} fit its length`, 'render every frame again: the file is cut or damaged'));
  }
  return found;
}

// samples: { time, value }, ten for each second.
export function judgeMotion(samples) {
  if (!samples.length) return { findings: [finding('FAIL', 'motion', 'too short to measure', 'render the whole video')] };
  const average = (list) => list.reduce((sum, s) => sum + s.value, 0) / list.length;
  const size = Math.min(MOTION.windowSamples, samples.length);
  const windows = samples.slice(0, samples.length - size + 1).map((s, i) => ({ from: s.time - 0.1, mean: average(samples.slice(i, i + size)) }));
  const lowest = windows.reduce((a, b) => (b.mean < a.mean ? b : a));
  const mean = average(samples);
  const from = Math.max(0, Math.round(lowest.from * 10) / 10);
  const findings = [];
  if (mean < MOTION.meanMin) {
    findings.push(finding('WARN', 'motion', `average change ${mean.toFixed(2)}, usual is ${MOTION.meanMin} or more`, 'look for a sentence whose object does nothing; never add zoom, drift or loose objects to raise the number'));
  }
  if (lowest.mean < MOTION.windowMin) {
    findings.push({ ...finding('WARN', 'still', `2 s with average change ${lowest.mean.toFixed(2)}`, 'give these seconds an action, or write the hold in the beat table', from), until: from + size / 10 });
  }
  return { findings, mean, low: lowest.mean, lowAt: from };
}

async function probe(file) {
  const { stdout } = await tool('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file]);
  const { streams, format } = JSON.parse(stdout);
  const video = streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!video) throw new Error('no video stream');
  return { video, audio: streams.find((s) => s.codec_type === 'audio'), duration: Number(video.duration ?? format.duration) };
}

async function measureAudio(file, audio, duration) {
  const filter = `silencedetect=noise=${AUDIO.silenceDb}dB:d=0.1,loudnorm=I=${AUDIO.lufs}:TP=-1.5:LRA=11:print_format=json`;
  const { stderr } = await tool('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', filter, '-f', 'null', '-']);
  const loud = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1));
  const number = (text) => (text === '-inf' ? -Infinity : Number(text));
  const length = Number(audio.duration ?? duration);
  const marks = (name) => [...stderr.matchAll(new RegExp(`silence_${name}: (-?[\\d.]+)`, 'g'))].map((m) => Number(m[1]));
  const starts = marks('start'), ends = marks('end');
  const open = starts.length > ends.length || ends.at(-1) >= length - 0.05;
  const lastSound = starts.length && open ? Math.max(0, starts.at(-1)) : length;
  return { lufs: number(loud.input_i), peak: number(loud.input_tp), tail: Math.max(0, duration - lastSound) };
}

async function decode(file, video, duration) {
  const args = ['-hide_banner', '-v', 'error', '-nostats', '-i', file, '-map', '0:v:0', '-map', '0:a?', '-f', 'null', '-progress', 'pipe:1', '-'];
  // A damaged file may end ffmpeg with an error code: what it wrote is still the answer.
  const { stdout = '', stderr = '' } = await tool('ffmpeg', args).catch((error) => error);
  const line = stderr.trim().split('\n')[0].replace(/^\[[^\]]*\]\s*/, '').replaceAll(file, path.basename(file));
  const frames = Number([...stdout.matchAll(/^frame=\s*(\d+)/gm)].at(-1)?.[1] ?? 0);
  return { frames, expected: Math.round(duration * (rate(video.avg_frame_rate) || rate(video.r_frame_rate))), error: hidePaths(line) };
}

async function measureMotion(file) {
  const { stdout } = await tool('ffmpeg', ['-hide_banner', '-v', 'error', '-i', file, '-an', '-vf', MOTION_FILTER, '-f', 'null', '-']);
  const times = [...stdout.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
  const values = [...stdout.matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
  return values.map((value, i) => ({ time: times[i], value }));
}

async function contactSheet(file, duration) {
  const { dir, name } = path.parse(file);
  const sheet = path.join(dir, `${name}-contact.png`);
  const rows = Math.max(1, Math.ceil(Math.ceil(duration - 0.001) / 5));
  await tool('ffmpeg', ['-y', '-v', 'error', '-i', file, '-an', '-vf', `fps=1:round=up,scale=360:-2,tile=5x${rows}:padding=6:color=white`, '-frames:v', '1', '-update', '1', sheet]);
  return path.basename(sheet);
}

export async function checkVideo(input) {
  const file = path.resolve(input);
  try {
    const { video, audio, duration } = await probe(file);
    const whole = judgeDecode(await decode(file, video, duration));
    const sound = audio ? await measureAudio(file, audio, duration) : null;
    const motion = judgeMotion(await measureMotion(file));
    const sheet = await contactSheet(file, duration);
    const findings = [...judgeFormat(video), ...whole, ...(sound ? judgeAudio(sound) : []), ...motion.findings];
    const info = [
      `motion: mean ${motion.mean?.toFixed(2)}, lowest 2 s ${motion.low?.toFixed(2)} at ${motion.lowAt} s`,
      sound ? `sound: ${sound.lufs} LUFS, true peak ${sound.peak} dBTP, silence at the end ${sound.tail.toFixed(2)} s` : 'sound: the file has none, loudness not checked',
      `contact sheet: ${sheet}`,
    ];
    return { findings, info };
  } catch (error) {
    const reason = hidePaths(String(error.stderr || error.message).trim().split('\n').at(-1).replaceAll(file, path.basename(file)));
    return { findings: [finding('FAIL', 'file', `${path.basename(file)}: ${reason}`, 'give a video file that ffmpeg can read')], info: [] };
  }
}
