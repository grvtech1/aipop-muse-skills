// Page rules: pure functions on measured text boxes. MIT licence.
// box: { cx, cy, w, h, angle }. quad: four corners on the finished frame.
import { readFileSync } from 'node:fs';
import { finding } from './report.mjs';

const FRAME = { width: 1080, height: 1920 };
// The "Zones" table of skills/paper-desk-look/SKILL.md. A test keeps the two equal.
export const ZONES = {
  captions: [250, 410],
  main: [430, 1270],
  x: [72, 1008],
  rail: { below: 1000, right: 930 },
  presenter: { x: 600, y: 1280 },
};
const TOP_BAR = 240;
const EDGE = 3;       // px of slack at a zone line
const MOVE = 8;       // px in 0.1 s before a text counts as moving
const CROSS = 4;      // px of shared depth before two texts overlap
// The longest camera move of motion-with-a-job, in seconds. A test keeps the two equal.
export const LONGEST_MOVE = 0.9;
const SKILL = new URL('../../skills/paper-desk-look/SKILL.md', import.meta.url);
// Symbols that are pictographs by Unicode but are drawn as plain text.
const PLAIN = /[©®‼⁉™ℹ↔-↪]/u;
const PICTOGRAPH = /\p{Extended_Pictographic}/u;

export function readMinSize() {
  const match = readFileSync(SKILL, 'utf8').match(/No text below (\d+) px/);
  if (!match) throw new Error('paper-desk-look no longer says "No text below N px"');
  return Number(match[1]);
}

const turn = ([x, y], angle) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];

export const corners = ({ cx, cy, w, h, angle = 0 }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
  const [dx, dy] = turn([(sx * w) / 2, (sy * h) / 2], angle);
  return [cx + dx, cy + dy];
});

// Joins the neighbouring pieces of one line (plain words, italic key word) into one box.
export function toLines(boxes) {
  return boxes.reduce((lines, box) => {
    const [u, v] = turn([box.cx, box.cy], -box.angle);
    const at = lines.findIndex((l) => {
      const [lu, lv] = turn([l.cx, l.cy], -l.angle);
      const height = Math.min(l.h, box.h), gap = Math.abs(lu - u) - (l.w + box.w) / 2;
      return Math.abs(l.angle - box.angle) < 0.01 && Math.abs(lv - v) < height / 2 && gap <= height;
    });
    if (at < 0) return [...lines, box];
    const [lu, lv] = turn([lines[at].cx, lines[at].cy], -box.angle);
    const left = Math.min(lu - lines[at].w / 2, u - box.w / 2), right = Math.max(lu + lines[at].w / 2, u + box.w / 2);
    const top = Math.min(lv - lines[at].h / 2, v - box.h / 2), bottom = Math.max(lv + lines[at].h / 2, v + box.h / 2);
    const [cx, cy] = turn([(left + right) / 2, (top + bottom) / 2], box.angle);
    return lines.with(at, { cx, cy, w: right - left, h: bottom - top, angle: box.angle });
  }, []);
}

const quadsOf = (text) => toLines(text.boxes).map(corners);

const span = (quad, [ax, ay]) => {
  const along = quad.map(([x, y]) => x * ax + y * ay);
  return [Math.min(...along), Math.max(...along)];
};
const axes = (quad) => [0, 1].map((i) => {
  const [dx, dy] = [quad[i + 1][0] - quad[i][0], quad[i + 1][1] - quad[i][1]];
  const length = Math.hypot(dx, dy) || 1;
  return [-dy / length, dx / length];
});

export function overlapDepth(a, b) {
  const shared = [...axes(a), ...axes(b)].map((axis) => {
    const [a0, a1] = span(a, axis), [b0, b1] = span(b, axis);
    return Math.min(a1, b1) - Math.max(a0, b0);
  });
  return Math.max(0, Math.min(...shared));
}

function holds(quad, [x, y], slack = 0) {
  const sides = quad.map(([px, py], i) => {
    const [qx, qy] = quad[(i + 1) % 4];
    return ((qx - px) * (y - py) - (qy - py) * (x - px)) / (Math.hypot(qx - px, qy - py) || 1);
  });
  return sides.every((s) => s >= -slack) || sides.every((s) => s <= slack);
}
const holdsAll = (quad, points, slack) => points.every((p) => holds(quad, p, slack));

const bounds = (quads) => {
  const xs = quads.flat().map((p) => p[0]), ys = quads.flat().map((p) => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
};

export const samePlace = (a, b) => a.boxes.length === b.boxes.length && a.boxes.every((box, i) => {
  const other = corners(b.boxes[i]);
  return corners(box).every(([x, y], j) => Math.hypot(x - other[j][0], y - other[j][1]) <= MOVE);
});

// "gone": nothing of it is on screen. "covered": a later solid shape lies over all of it.
export function visibility(text, surfaces) {
  const quads = quadsOf(text), box = bounds(quads);
  if (box.right <= 0 || box.left >= FRAME.width || box.bottom <= 0 || box.top >= FRAME.height) return 'gone';
  if (text.clips.some((clip) => quads.every((quad) => !overlapDepth(clip, quad)))) return 'gone';
  const above = surfaces.filter((s) => s.opaque && s.boxy !== false && s.order > (text.end ?? text.order));
  return quads.every((quad) => above.some((s) => holdsAll(s.quad, quad, 1))) ? 'covered' : 'shown';
}

// The paper a line stands on: the topmost earlier rectangle-like shape under its start or
// centre, at least as high as the line and half as wide (a marker behind one word is not it).
function paperUnder(line, text, surfaces) {
  const along = turn([1, 0], line.angle), down = turn([0, 1], line.angle);
  const inset = Math.min(line.h / 2, line.w / 4);
  const shift = { middle: 0, end: line.w / 2 - inset }[text.align] ?? inset - line.w / 2;
  const anchors = [[line.cx + along[0] * shift, line.cy + along[1] * shift], [line.cx, line.cy]];
  const [from, to] = span(corners(line), along);
  return surfaces.filter((s) => {
    if (s.order > text.order || s.marker || s.boxy === false || !anchors.some((anchor) => holds(s.quad, anchor))) return false;
    const [left, right] = span(s.quad, along), [top, bottom] = span(s.quad, down);
    return bottom - top >= line.h * 0.9 && Math.min(to, right) - Math.max(from, left) >= line.w / 2;
  }).reduce((highest, s) => (!highest || s.order > highest.order ? s : highest), null);
}

const quote = (content) => `"${content.length > 40 ? `${content.slice(0, 37)}...` : content}"`;

function zoneFault(text, { left, right, top, bottom }) {
  const [captionTop, captionEnd] = ZONES.captions, [mainTop, mainEnd] = ZONES.main, [minX, maxX] = ZONES.x;
  const { rail, presenter } = ZONES;
  if (top < TOP_BAR - EDGE) return ['is in the top bar (y 0-240), the platform covers it', `move it down into y ${mainTop}-${mainEnd}`];
  if (text.caption && (top < captionTop - EDGE || bottom > captionEnd + EDGE)) return ['is a caption outside the caption zone', `keep captions in y ${captionTop}-${captionEnd}`];
  if (!text.caption && top < mainTop - EDGE) {
    const where = top < captionEnd ? 'is in the caption zone, only captions belong there' : 'is above the main area';
    return [where, `move it into y ${mainTop}-${mainEnd}; a caption needs id or class "caption"`];
  }
  if (bottom > mainEnd + EDGE && right > presenter.x && bottom > presenter.y) return ["is in the presenter's place", `move it up into y ${mainTop}-${mainEnd}`];
  if (bottom > mainEnd + EDGE) return ['is below the main area', `move it up into y ${mainTop}-${mainEnd}`];
  if (left < minX - EDGE || right > maxX + EDGE) return [`is outside x ${minX}-${maxX}`, `keep text between x ${minX} and ${maxX}`];
  if (bottom > rail.below && right > rail.right + EDGE) return [`is in the right rail (below y ${rail.below})`, `keep it left of x ${rail.right}`];
  return null;
}

// Faults of position, for a text that stands still.
export function judgePlace(text, surfaces) {
  const lines = toLines(text.boxes), quads = lines.map(corners), box = bounds(quads);
  const name = quote(text.content);
  if (box.left < -1 || box.top < -1 || box.right > FRAME.width + 1 || box.bottom > FRAME.height + 1) {
    return [finding('FAIL', 'off-screen', `${name} is cut by the frame edge`, 'move it or make it narrower, so that all of it is inside 1080x1920')];
  }
  const found = [];
  if (text.clips.some((clip) => quads.some((quad) => !holdsAll(clip, quad, EDGE)))) {
    found.push(finding('FAIL', 'clipped', `${name} is cut by its window or mask`, 'make the window larger or the words shorter'));
  }
  const spills = lines.some((line, i) => {
    const slack = Math.max(EDGE + 1, line.h * 0.08), paper = paperUnder(line, text, surfaces);
    // An HTML text also belongs to the card around it, even for lines that left it wholly.
    return [paper?.quad, text.card].some((quad) => quad && !holdsAll(quad, quads[i], slack));
  });
  if (spills) found.push(finding('FAIL', 'out-of-box', `${name} runs out of the box under it`, 'measure the words first, then draw the box to fit; a highlight stroke needs class "marker"'));
  const zone = zoneFault(text, box);
  if (zone) found.push(finding('FAIL', 'zone', `${name} ${zone[0]}`, zone[1]));
  return found;
}

// Faults of the words themselves. A size is judged only at rest: a thing may grow while it lands.
export function judgeText(text, { atRest = true, minSize = readMinSize() } = {}) {
  const name = quote(text.content), found = [];
  if (atRest && text.size < minSize - 0.5) {
    found.push(finding('FAIL', 'text-size', `${name} is ${Math.round(text.size)} px`, `use ${minSize} px or more on the finished frame, or crop closer`));
  }
  if (text.missing.length) {
    found.push(finding('FAIL', 'glyph', `${name}: the font cannot draw ${text.missing.join(', ')}`, 'load a font that has it, or write it another way'));
  }
  if ([...text.content].some((c) => PICTOGRAPH.test(c) && !PLAIN.test(c))) {
    found.push(finding('WARN', 'emoji', `${name} uses an emoji`, 'draw the object in paper instead of using an emoji as an icon'));
  }
  return found;
}

export function judgeOverlaps(texts) {
  const quads = texts.map(quadsOf);
  return texts.flatMap((a, i) => texts.slice(i + 1).flatMap((b, j) => {
    const crossed = quads[i].some((q) => quads[i + 1 + j].some((r) => overlapDepth(q, r) > CROSS));
    return crossed ? [finding('FAIL', 'overlap', `${quote(a.content)} and ${quote(b.content)} overlap`, 'move one, or let the first leave before the second arrives')] : [];
  }));
}

// History of one text: a sample for each time it was seen, with its sample number.
const runsOf = (history, wanted) => history.filter(wanted).reduce((runs, sample) => {
  const last = runs.at(-1);
  return last && sample.index === last.at(-1).index + 1 ? runs.with(-1, [...last, sample]) : [...runs, [sample]];
}, []);
const lasts = (run) => run.at(-1).t - run[0].t;

// The samples where a small size is a fault: at rest, always, or for half a second or more.
// A thing that lands from small is over sooner.
export function smallSamples(history) {
  if (history.every((s) => s.small)) return history;
  return runsOf(history, (s) => s.small).filter((run) => lasts(run) >= 0.5 || run.some((s) => s.atRest)).flat();
}

// The samples where the position counts: at rest; while it moves for longer than any camera
// move, which is a drift; and all of them, if it never rests and is wrong in every one.
export function placedSamples(history) {
  const drifting = new Set(runsOf(history, (s) => !s.atRest).filter((run) => lasts(run) > LONGEST_MOVE).flat());
  const alwaysWrong = history.every((s) => !s.atRest && s.place.length);
  return history.filter((s) => s.atRest || alwaysWrong || drifting.has(s));
}
