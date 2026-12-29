# The check

Run it before you send a video. It finds mechanical faults, prints one line for each (time, what, the text, how to fix it), then `PASS` or `FAIL`. The exit code is 0 or 1. Paste all of its output into the delivery notes.

```
node tools/check/check.mjs video.mp4
node tools/check/check.mjs --page path/to/index.html
node tools/check/check.mjs video.mp4 --page path/to/index.html
```

It needs Node 20 or newer, and `ffmpeg` and `ffprobe` on the PATH. `--page` also needs what the example's `render.mjs` needs (`npm i playwright`, `npx playwright install chromium`), installed in the folder you run it from or above `tools/check`. `CHROME_PATH` works as it does there.

## What it checks

| Video | Page (every 0.5 s of `window.seek`) |
|---|---|
| 1080x1920, 30 fps, H.264, yuv420p | text cut by the frame edge, a window or a clip path |
| with sound: -14 LUFS (+/-1), true peak at most -1 dBTP | text running out of the paper under it |
| with sound: at most 0.3 s of silence at the end | text outside the zones of [paper-desk-look](../../skills/paper-desk-look/SKILL.md) |
| motion (marks in [code-video-render](../../skills/code-video-render/SKILL.md)) | text smaller than that skill's minimum |
| writes `<name>-contact.png`, one frame per second | two texts overlapping; characters the font cannot draw; emoji (warning) |

A page needs the seek contract. Captions are recognised by `caption` in the id or class of the text or of a parent.

## What it cannot catch

A `PASS` does not mean the video is good. Look at it.

- Words drawn on a canvas, inside a picture or screenshot, or as shapes.
- Wrong words, spelling, facts, broken encoding such as `â€`, reading time, pace.
- A shape or object that covers **part** of a text. Order in the file is taken as order on screen (`z-index` is ignored).
- Anything that shows for less than 0.5 s, and faults that exist only while a text moves.
- A box that is not a rectangle, or narrower than half of its line; a paragraph that falls wholly below its SVG sheet; `clip-path` written in CSS shapes, and masks.
- Pictures in the presenter's place, dark backgrounds, empty frames, whether a movement means anything.
- The page check reads the page, not the MP4: render again after every change.
- Sound above -50 dB (room noise too) counts as sound. Voice quality and sync are for your ears.

## Tests

```
node --test tools/check/test/*.test.mjs
```

Small synthetic videos and pages, no network. The page tests are skipped when playwright is not installed.
