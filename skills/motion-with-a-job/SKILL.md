---
name: motion-with-a-job
description: Decide what moves, when it arrives, how fast, and when the picture must stay still. Use when filling in the ARRIVES, CAMERA and HOLD columns of a beat table, when animating any scene, and when a video feels like a slideshow, feels restless, or is hard to read.
---

# Motion with a job

One job: every movement is caused by a word. If you cannot name the word, remove the movement.

## 1. Pace: ask what the viewer must do

| The viewer must | The picture does |
|---|---|
| **read** a proof, number or question | The camera arrives, stops and holds for the reading time. Nothing crosses the text. |
| **watch** an action (an object, a hand, a cursor) | The object moves. The camera stays calm until the action is finished. |
| **listen** to a personal or serious line | The picture stays with the presenter, or holds quietly. |
| **follow** the story (none of the above) | A cut, an arrival or a camera move about every 2 to 4 s. |

**Reading time = 1.5 s + 0.067 s for each character.** "Band karo, phir kholo" has 21 characters: 1.5 + 1.4 = 2.9 s. Count from the moment the text has landed until it starts to leave. If there is not enough time, shorten the text. A stamp whose word is also in the caption at that moment may be shorter, but never under 1 s.

A still picture longer than 3 s without a reason in the HOLD column is a fault. So is a hold that lasts more than 1 s longer than its reading time. During a long read, let the marker follow the voice; do not add a zoom to hide the stillness.

## 2. Arrivals

A thing arrives when it is named: it **lands about 0.17 s (5 frames) before** its word, so that eye and ear meet. Let the camera land first, then the thing.

| Arrival | Use it for | Time | How |
|---|---|---|---|
| **Slap** | a claim, a number | 0.2 to 0.3 s | comes from slightly above (scale 1.15 to 1), lands without a bounce, the shadow tightens |
| **Slide in** | the next sheet or page | 0.4 to 0.5 s | from the left, right or bottom; quick start, soft stop. Never from the top: captions are there |
| **Set down** | a phone, a window | 0.4 s | flat and calm, no turn, no bounce |
| **Unfold** | an answer that was hidden | 0.5 s | opens along a fold; only for short text |
| **Draw** | marker, ring, arrow | as long as the spoken words | follows the reading direction, word by word |
| **Stamp** | the one thing to remember | 0.2 s | straight down, with one short sound |

Leaving is quiet and shorter than arriving: slide away or be carried off. Things that arrive as a set follow each other by 0.1 to 0.17 s, never more than 0.3 s apart.

## 3. The thing itself acts

The best motion is the subject doing what the sentence says: a lamp goes out, a file splits in two, a queue moves up, a switch flips. Plan it as cause, action, result, then a short rest of about half a second so that the result can be seen. After a big moment, stay calm for 1 s.

An object that illustrated a line stops, or leaves, when that line ends.

## 4. Camera

| Word | Use it when | Not when |
|---|---|---|
| **Glide** | going to the next place on the desk | three times in a row |
| **Push in** | the voice names a detail | the text would leave the main area; more than about 2 times larger |
| **Pull back** | comparing two things, or showing the whole | nothing new becomes visible |
| **Follow** | an object that is still being talked about moves on | the object is finished |
| **Whip** | the story turns ("lekin...") | more than three times in a video |
| **Hold** | reading, watching | there is nothing to read or watch |

A camera move takes 0.5 to 0.9 s, starts gently and stops gently. One move at a time. Never the same slow zoom on every shot. A cut must change the picture: a new subject, angle or size. Two similar pictures cut together look like a mistake.

Two things move together only if one carries the other: a label with its sheet, tape with its strip.

## 5. Numbers

- **A price never counts up.** A paused frame would show a price that does not exist. Slap it down, complete.
- Other numbers may count up only when growth is the point. Begin near the end value (about 85%), finish within 0.8 s, and end on the exact number.
- Show a number large only once. If it is on a strip, do not put it on a card as well.
- The camera stays still for the first 0.6 s after a number has landed.

## 6. Curves

Use three and no more: a quick start with a soft stop for arrivals (`1 - (1 - p)^3`), a soft start and stop for the camera (`p < 0.5 ? 4p^3 : 1 - (-2p + 2)^3 / 2`), and a straight line for marker strokes. No elastic, no wobble. Paper does not bounce.

Real weight comes from small delays: the shadow settles 2 frames after the paper, a turned sheet finishes its turn slightly after its travel.

## 7. Movement that has no job

Slow zoom on everything. Floating up and down. Pulsing buttons. Letters flying in one by one. Particles, light sweeps, shake. A different transition for every cut. Everything arriving with the same pop. If a movement was added because the frame looked empty, the picture is wrong, not the motion.

## Check

- [ ] For each arrival, name its word and compare the times: from 0.25 s before to 0.1 s after.
- [ ] Look at stills one second apart. Two that look the same need a hold reason.
- [ ] Every text stays for its reading time. Write the calculation down.
- [ ] Nothing moves over text while it is being read.
- [ ] Pause at five random moments: each frame is a clean picture with no half-covered word and no false number.
- [ ] Describe the motion without the topic. If "things slide in, zoom, slide out" is all there is, no object acts yet.

If you can run code, the motion measure in [code-video-render](../code-video-render/SKILL.md) helps to find dead stretches. It never proves that motion is good.
