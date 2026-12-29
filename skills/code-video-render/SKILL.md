---
name: code-video-render
description: Build a video as a web page that draws any moment on demand with window.seek(t), then render it frame by frame to a 1080x1920, 30 fps MP4 and check the file. Use when writing the project code, choosing fonts, rendering, encoding, setting loudness, or when frames flicker, differ between renders or have the wrong size or colour.
---

# Video in code, frame by frame

One job: a project that gives exactly the same video every time, on your machine and on the owner's. A small working project is in [examples/low-power-mode](../../examples/low-power-mode/README.md): [index.html](../../examples/low-power-mode/index.html) draws, [render.mjs](../../examples/low-power-mode/render.mjs) renders.

## 1. The contract

The page offers exactly this:

```js
window.FPS = 30;
window.DURATION = 20;          // seconds
window.READY = Promise;        // resolves when fonts, pictures and models are loaded
window.seek = (t) => { ... };  // draws the complete frame for t seconds
```

`seek(t)` calculates everything from `t` alone. Frame 300 must look the same if frame 299 was never drawn.

Do not use inside the drawing: `Date`, `performance.now()`, `Math.random()`, `setTimeout`, `requestAnimationFrame`, CSS animations or transitions, a playing `<video>`, or `x += speed`. For variety, make one list of seeded random numbers at the start. A preview that plays the page may use a clock, but only outside `seek` and switched off for the render.

A recording from the owner is first split into numbered still frames; `seek` shows the frame that belongs to `t`.

## 2. How to arrange the code

1. **Timing table**, at the top: word times, captions, beats. No other place holds a time.
2. **Helpers**: progress between two times, the curves, seeded random.
3. **One function for each thing**: takes `t`, returns its drawing.
4. **Camera**: one function that returns position and scale for `t`.
5. **seek**: puts the parts together in the order desk, sheets, objects, marks, light, captions.

Tie each movement to a word: `start = WORD.light - 0.17 - duration`. When the real voice arrives, only the table changes.

SVG or HTML is enough for paper. Use a canvas for thousands of parts, and three.js for real 3D.

Use whole numbers for the page size: 1080x1920 CSS pixels at a device scale of 1. The page makes **no request to the internet**: put libraries, fonts and pictures in the project folder.

## 3. Fonts

- Put the font files in the project and load them with `@font-face`. A font that is only installed on your machine will look different on the owner's. The small example uses system fonts to stay tiny; a real video must not.
- Use open licences (the SIL Open Font License is common) and put the licence text beside the file.
- Wait for `document.fonts.load('800 62px "Name"')` for each weight, then for `document.fonts.ready`.
- Measure text before you draw the paper under it, so that the strip fits the words.
- Begin the file with `<meta charset="utf-8">`. Search the finished page for "â€" and "Ã".

## 4. Rendering

For each frame `n` from 0 to `DURATION x FPS - 1`: call `seek(n / FPS)`, take a PNG screenshot, and pass it to ffmpeg. With the example's script:

```
node render.mjs index.html stills --at 0,2.5,6.8     look first
node render.mjs index.html --check                   the same time gives the same picture
node render.mjs index.html picture.mp4               without captions
node render.mjs index.html captioned.mp4 --captions  with captions
```

Always look at stills before you render the whole video. Expect one to one and a half seconds for each frame on an ordinary laptop: 10 to 15 minutes for a 20 s video. Large live filters (blur, noise) over the whole frame are the usual brake: draw them once into a small picture and reuse it. If your environment stops long commands, render parts and join them, or hand over the project.

If the check fails, look for a clock or unseeded random first. Then look at the browser: by default Chromium redraws only the parts that changed, which moves edge pixels by a few levels. The flag `--disable-partial-raster` in the script prevents this.

The encoding is H.264, `yuv420p`, BT.709 with limited range. The colours must be converted **and** labelled (newer ffmpeg keeps two of the labels only when the filter sets them, so `setparams` is needed):

```
-vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv" -c:v libx264 -crf 16
-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart
```

## 5. Adding the voice and setting loudness

This step comes after the owner's final mix exists. The target is in [captions-and-sound](../captions-and-sound/SKILL.md). First measure:

```
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -
```

Then put the five measured values into the second pass:

```
ffmpeg -i captioned.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 \
 -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true \
 final-v1.mp4
```

The peak target is 0.5 dB lower than the limit, because AAC can raise peaks. Measure the **finished** file again and report those numbers.

## 6. Checking the file

```
ffprobe -v error -count_frames -select_streams v -show_entries stream=codec_name,pix_fmt,width,height,r_frame_rate,color_space,nb_read_frames -of default=nw=1 file.mp4
```

- [ ] 1080x1920, 30/1, h264, yuv420p, bt709.
- [ ] The number of frames is exactly `DURATION x 30`.
- [ ] The first and last frames are correct. Take them out of the MP4, not from the page.
- [ ] Desk colour in the MP4: compare one empty spot with the colour in the still. A visible shift means that the conversion is wrong.
- [ ] No frame at a cut is empty: look at the frame before, at and after each cut.
- [ ] The file has sound only if you added it. The picture files have no audio track.

**Motion measure**, for finding dead stretches. [The check](../../tools/check/README.md) runs it for you:

```
ffmpeg -i file.mp4 -vf "fps=10,scale=90:160,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=motion.txt" -f null -
```

It writes the average change, 0 to 255, for each tenth of a second. An average under **4** is a warning, not a fault. A 2 s stretch that averages under 1 is a warning: look there for a dead stretch that the beat table does not hold on purpose. Look at the frames before you change anything, and never add movement only to raise the number: a calm video with a low number is better than a busy one with a high number.

Motion must come from objects doing what the words say, and from camera moves that go to what is being said, never from drifting or shaking the whole frame. Captions, source labels and the presenter never move.

## 7. If you cannot render

Deliver the complete project folder, the exact commands above, the frame count that must come out, and the stills you were able to make. Write "not rendered" at the top of the notes. If you could not even open the page, write "written, never run". The owner can render it, but only if they know that it is untested.

## 8. Common faults

| You see | Cause |
|---|---|
| Landscape or 1920 high but 1079 wide | page size or device scale is wrong; ffmpeg needs even numbers |
| First frames in a wrong font | rendered before `READY` |
| Object jumps when frames are rendered in parts | something adds up instead of being calculated from `t` |
| Colours paler or darker than the stills | labelled but not converted, or the other way round |
| Grain flickers | noise is made again for each frame |
| Text blurs during a push-in | the scaled picture was a bitmap; draw it as vector, or larger |
| Sound drifts away from the picture | frame rate is not exactly 30, or parts have different lengths |
