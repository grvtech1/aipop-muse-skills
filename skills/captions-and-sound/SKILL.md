---
name: captions-and-sound
description: Write, break, time and draw Hinglish captions, and choose, place and level sound effects under a voice that the owner records later. Use when adding captions, when captions feel late or crowded, when making the effects track, and when preparing files for the final sound mix.
---

# Captions and sound

One job: the words can be followed without sound, and the sound makes the picture feel real without covering the voice.

## 1. Captions: the words

- Exactly the spoken words, in Roman letters, in the same order. Do not correct, shorten or translate.
- One spelling for each word through the whole video. Keep a small list ("nahi", "mein", "hai").
- Numbers may be written as digits if the digits are what is said.
- One caption holds one thought: 2 to 7 words, at most two lines, at most about 21 characters for each second it is on screen.
- Break lines where a speaker would pause. Never leave one word alone on the second line. Keep a name, or a number and its unit, together.

## 2. Captions: time and look

- The caption appears with its first word, at most 0.15 s early, and stays until the next one or up to 0.4 s after its last word. It never lags behind the voice.
- No caption shorter than 0.7 s: join it to its neighbour.
- Only one caption at a time. No old line still leaving under a new one.
- Place: the caption zone in [paper-desk-look](../paper-desk-look/SKILL.md). It stays there while the camera moves; it is not lying on the desk.
- Form: ink on off-white paper strips, one strip for each line, bold, 60 to 68 px, left aligned. No dark plate.
- One key word per caption may be in the accent colour and italic serif. Choose the word that carries the sentence, not a small word.
- The whole line is there at once. No bouncing words, no typing effect. If the spoken word is highlighted, change only its colour, and keep it within 0.25 s of the voice.
- At frame 0 the first caption is already complete.
- If a paper strip already shows the same words large, the caption may be hidden for that moment. Do not show the sentence twice.

Keep the captions as data (text, start, end) in the timing table, apart from the drawing, with one switch that turns them off. You deliver both versions.

## 3. Voice and music

- The owner records the voice. Do not put an AI voice into a delivery. If the owner asks for a rough guide voice to test the timing, label the file "guide voice, not for posting".
- Never ask for the voice to be sped up or pitched to fit the picture. The picture fits the voice.
- Do not add music unless the owner asks. If you make some, make it yourself in code, calm, without a tune that competes with speech, and deliver it as a separate file.
- For the final mix, suggest a start: music about 17 dB below the voice, and another 9 dB lower while words are spoken. The owner's ear decides.

## 4. Sound effects: which

Effects come from things on the desk: paper sliding, a sheet landing, tape pulled, a marker stroke, a stamp, a switch, a tap on glass, a page turning. They tell the ear what the hand has just done.

- One effect for every two or three visual events at most. Silence is good, above all before an important word.
- Only for contact and for real actions. A camera move makes no sound, except a soft paper brush on a whip.
- Not the same file twice in a row. Make three or four variants of each.
- No whoosh, riser, boom, ding or cartoon pop, unless the owner asks.
- Make them in code from filtered noise, short clicks and low tones, or use sounds with a CC0 licence and list them in the notes.

## 5. Sound effects: how

| Property | Value |
|---|---|
| Position | on the exact frame of contact, at most 33 ms away |
| Length | 80 to 450 ms |
| Level in the effects file | peaks around -24 to -20 dBFS |
| Tone | little energy between 300 Hz and 4 kHz, where speech lives: thuds below, paper and ticks above |
| Edges | 5 ms fade at both ends, so nothing clicks |
| Free time | nothing in the first 0.3 s or the last 0.5 s, nothing on the key word of a sentence |
| File | WAV, 48 kHz, stereo, exactly as long as the video, silent between effects |

With the file goes a cue list: `time_s, frame, sound, level_db, what happens in the picture`. If you move a picture, move its sound.

## 6. The final loudness

The finished video with voice is set to **-14 LUFS, plus or minus 0.5, with a true peak of at most -1 dBTP**, measured in two passes. This belongs to the final mix, after the voice is in. Do not raise an effects-only file to -14: it would drown the voice. Write in the notes that the loudness was not set.

If the owner sends a finished mix, use it unchanged, then measure and report the two numbers. The command is in [code-video-render](../code-video-render/SKILL.md).

## Check

- [ ] Read all captions in order against the script: no missing, added or changed word.
- [ ] Every caption: characters divided by seconds is 21 or less.
- [ ] No orphan word, no split name, no caption outside its zone.
- [ ] Watch without sound: the story can be followed.
- [ ] Each cue has a visible cause in its frame. Remove those that do not.
- [ ] You cannot hear? Then write "not heard". A correct number does not mean that it sounds good.
