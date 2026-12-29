import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { corners, LONGEST_MOVE, judgeOverlaps, judgePlace, judgeText, overlapDepth, readMinSize, samePlace, smallSamples, toLines, visibility, ZONES } from '../rules.mjs';

const skill = readFileSync(new URL('../../../skills/paper-desk-look/SKILL.md', import.meta.url), 'utf8');
const box = (x, y, w, h, angle = 0) => ({ cx: x + w / 2, cy: y + h / 2, w, h, angle });
const text = (x, y, w, h, more = {}) => ({
  content: 'Some words', order: 10, caption: false, align: 'start', size: 60, boxes: [box(x, y, w, h)], clips: [], missing: [], ...more,
});
const whats = (findings) => findings.map((f) => f.what);
const place = (t, surfaces = []) => whats(judgePlace(t, surfaces));

describe('the pack is the source of the numbers', () => {
  test('zones are those of the paper-desk-look table', () => {
    const row = (label) => skill.split('\n').find((line) => line.startsWith(`| ${label}`) || line.startsWith(`| **${label}`));
    assert.ok(row('Captions').includes(`${ZONES.captions[0]} to ${ZONES.captions[1]}`));
    assert.ok(row('Main area').includes(`${ZONES.main[0]} to ${ZONES.main[1]}`));
    assert.ok(row('Main area').includes(`between x ${ZONES.x[0]} and ${ZONES.x[1]}`));
    assert.ok(row('Right rail').includes(`below about ${ZONES.rail.below}`));
    assert.ok(row('Right rail').includes(`left of x ${ZONES.rail.right}`));
    assert.ok(row("Presenter's place").includes(`x ${ZONES.presenter.x} to 1080, y ${ZONES.presenter.y} to 1920`));
  });
  test('the longest camera move is the one written in motion-with-a-job', () => {
    const motion = readFileSync(new URL('../../../skills/motion-with-a-job/SKILL.md', import.meta.url), 'utf8');
    assert.equal(LONGEST_MOVE, Number(motion.match(/A camera move takes [\d.]+ to ([\d.]+) s/)[1]));
  });
  test('the smallest text size is read from the skill file', () => {
    assert.equal(readMinSize(), Number(skill.match(/No text below (\d+) px/)[1]));
  });
});

describe('geometry', () => {
  test('two boxes that cross have a depth, two apart have none', () => {
    assert.equal(overlapDepth(corners(box(0, 0, 100, 50)), corners(box(60, 40, 100, 50))), 10);
    assert.equal(overlapDepth(corners(box(0, 0, 100, 50)), corners(box(200, 0, 100, 50))), 0);
  });
  test('two close lines on a turned strip do not count as overlapping', () => {
    const angle = 0.035;                                       // 2 degrees
    const line = (v) => ({ cx: 540 - v * Math.sin(angle), cy: 600 + v * Math.cos(angle), w: 800, h: 60, angle });
    assert.equal(overlapDepth(corners(line(0)), corners(line(70))), 0);
  });
  test('pieces of one line are joined, two lines stay two', () => {
    const lines = toLines([box(100, 100, 200, 60), box(300, 104, 100, 52), box(100, 200, 50, 60)]);
    assert.equal(lines.length, 2);
    assert.equal(lines[0].w, 300);
    assert.equal(lines[0].cx, 250);
  });
  test('two labels far apart on one line stay two', () => {
    assert.equal(toLines([box(100, 100, 200, 60), box(700, 100, 200, 60)]).length, 2);
  });
  test('a text that moved is not in the same place', () => {
    assert.ok(samePlace(text(100, 500, 300, 60), text(103, 500, 300, 60)));
    assert.ok(!samePlace(text(100, 500, 300, 60), text(140, 500, 300, 60)));
  });
});

describe('place of one text', () => {
  test('a title in the main area and a caption in its zone are fine', () => {
    assert.deepEqual(place(text(226, 700, 500, 60)), []);
    assert.deepEqual(place(text(90, 262, 500, 60, { caption: true })), []);
  });
  test('each zone of the table', () => {
    for (const [t, words] of [
      [text(100, 100, 300, 60), /top bar/],
      [text(100, 300, 300, 60), /only captions/],
      [text(100, 700, 300, 60, { caption: true }), /caption zone/],
      [text(20, 700, 300, 60), /x 72/],
      [text(700, 1100, 260, 60), /right rail/],
      [text(100, 1300, 300, 60), /below the main area/],
      [text(650, 1350, 300, 60), /presenter/],
    ]) {
      const [found] = judgePlace(t, []);
      assert.equal(found?.what, 'zone', String(words));
      assert.match(found.text, words);
    }
  });
  test('cut by the frame edge', () => {
    assert.deepEqual(place(text(900, 700, 300, 60)), ['off-screen']);
  });
  test('wholly outside the frame, or covered by a later shape, is not shown', () => {
    assert.equal(visibility(text(-900, 700, 300, 60), []), 'gone');
    const sheet = { order: 20, opaque: true, quad: corners(box(0, 600, 1080, 400)) };
    assert.equal(visibility(text(100, 700, 300, 60), [sheet]), 'covered');
    assert.equal(visibility(text(100, 700, 300, 60), [{ ...sheet, order: 5 }]), 'shown');
    assert.equal(visibility(text(100, 700, 300, 60), [{ ...sheet, opaque: false }]), 'shown');
  });
  test('cut by its own window', () => {
    const clips = [corners(box(100, 690, 200, 90))];
    assert.deepEqual(place(text(100, 700, 300, 60, { clips })), ['clipped']);
  });
  test('running out of the paper under it', () => {
    const strip = (w) => [{ order: 5, opaque: true, quad: corners(box(150, 690, w, 80)) }];
    assert.deepEqual(place(text(170, 700, 500, 60), strip(540)), []);
    assert.deepEqual(place(text(170, 700, 500, 60), strip(400)), ['out-of-box']);
  });
  test('a box that starts to the right of its words is out of line', () => {
    const strip = { order: 5, opaque: true, quad: corners(box(260, 690, 500, 80)) };
    assert.deepEqual(place(text(170, 700, 500, 60), [strip]), ['out-of-box']);
  });
  test('a highlight stroke named "marker" is never the box, however long', () => {
    const strip = { order: 5, opaque: true, quad: corners(box(150, 690, 560, 80)) };
    const marker = { order: 6, opaque: true, marker: true, quad: corners(box(170, 700, 280, 62)) };
    assert.deepEqual(place(text(170, 700, 500, 60), [strip, marker]), []);
    assert.deepEqual(place(text(170, 700, 500, 60), [marker]), []);
  });
  test('a marker behind one word is not taken for the box', () => {
    const marker = { order: 6, opaque: true, quad: corners(box(170, 702, 110, 56)) };
    const strip = { order: 5, opaque: true, quad: corners(box(150, 690, 560, 80)) };
    assert.deepEqual(place(text(170, 700, 500, 60), [strip, marker]), []);
  });
});

describe('the words themselves', () => {
  test('a small size counts at rest, at every sample, or for two samples in a row', () => {
    const run = (flags) => smallSamples([...flags].map((c, i) => ({ index: i, t: i / 2, small: c !== '.', atRest: c === 'R' }))).map((s) => s.t);
    assert.deepEqual(run('.R..'), [0.5]);
    assert.deepEqual(run('mmmm'), [0, 0.5, 1, 1.5]);
    assert.deepEqual(run('.mm.'), [0.5, 1]);
    assert.deepEqual(run('m...'), [], 'a thing that lands from small');
  });
  test('smaller than the pack allows', () => {
    assert.deepEqual(whats(judgeText(text(100, 700, 300, 30, { size: 30 }))), ['text-size']);
    assert.deepEqual(judgeText(text(100, 700, 300, 44, { size: 44 })), []);
  });
  test('a character no font can draw fails, an emoji warns', () => {
    const found = judgeText(text(100, 700, 300, 60, { content: 'ok \u{1F600}', missing: ['U+0380'] }));
    assert.deepEqual(found.map((f) => [f.level, f.what]), [['FAIL', 'glyph'], ['WARN', 'emoji']]);
    assert.deepEqual(judgeText(text(100, 700, 300, 60, { content: '(c) © ® ™ ↔ ₹' })), []);
  });
  test('two texts on top of each other', () => {
    const a = text(100, 700, 300, 60, { content: 'first' }), b = text(200, 730, 300, 60, { content: 'second' });
    assert.deepEqual(whats(judgeOverlaps([a, b])), ['overlap']);
    assert.deepEqual(judgeOverlaps([a, text(100, 770, 300, 60)]), []);
  });
});
