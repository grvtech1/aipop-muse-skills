# The check

Run it before you send a video. It finds mechanical faults, prints one line for each (time, what, the text, how to fix it), then `PASS` or `FAIL`. The exit code is 0 or 1. Paste all of its output into the delivery notes.

```
node tools/check/check.mjs video.mp4
node tools/check/check.mjs --page path/to/index.html
node tools/check/check.mjs video.mp4 --page path/to/index.html
```

**If the video is built from a page, the `--page` check is required.** The video check cannot see cut cards or cut text.

**Motion comes from objects doing what the words say, and from camera moves that go to what is being said, never from drifting or shaking the whole frame.** The motion number is only a warning: swaying, zooming and loose flying objects raise it and make the video worse. Captions, source labels and the presenter never move.

It needs Node 20 or newer, and `ffmpeg` and `ffprobe` on the PATH. `--page` also needs what the example's `render.mjs` needs (`npm i playwright`, `npx playwright install chromium`), installed in the folder you run it from or above `tools/check`. `CHROME_PATH` works as it does there.

## What it checks

| Video | Page (every 0.25 s of `window.seek`) |
|---|---|
| 1080x1920, 30 fps, H.264, yuv420p; not labelled bt709 is a warning | text cut by the frame edge, a window or a clip path |
| every frame of its length decodes, without errors | text running out of the box under it |
| with sound: -14 LUFS (+/-0.5), true peak at most -1 dBTP | text outside the zones of [paper-desk-look](../../skills/paper-desk-look/SKILL.md) |
| with sound: at most 0.3 s of silence at the end | text smaller than that skill's minimum |
| little motion is a warning (marks in [code-video-render](../../skills/code-video-render/SKILL.md)) | two texts overlapping; characters the font cannot draw; emoji (warning) |
| writes `<name>-contact.png`, one frame per second | no readable text at all; words it cannot read (shadow root, iframe, CSS content); errors that `seek` catches itself |

A page needs the seek contract.

- Captions are recognised by `caption` in the id or class of the text or of a parent.
- Give a highlight stroke behind words `marker` in its id or class, or it may be taken for the box of the text.
- Text is judged where it stands still. It is also judged while it moves for longer than the longest camera move (0.9 s), and if it is wrong at every sample.

## What it cannot catch

A `PASS` does not mean the video is good. Look at it.

- Words drawn on a canvas, inside a picture or screenshot, or as shapes.
- Wrong words, spelling, facts, broken encoding such as `â€`, reading time, pace.
- A shape or object that covers **part** of a text. Order in the file is taken as order on screen (`z-index` is ignored).
- Anything that shows for less than 0.25 s, a fast shake between two samples, and overlaps while a text moves.
- A box that is not a rectangle, or narrower than half of its line; a paragraph that falls wholly below its SVG sheet; `clip-path` written in CSS shapes, and masks.
- Pictures or cards cut by the frame edge (only text is checked), pictures in the presenter's place, dark backgrounds, empty frames, whether a movement means anything.
- The page check reads the page, not the MP4: render again after every change.
- Sound above -50 dB (room noise too) counts as sound. Voice quality and sync are for your ears.

## Tests

```
node --test tools/check/test/*.test.mjs
```

Small synthetic videos and pages, no network. The page tests are skipped when playwright is not installed.
