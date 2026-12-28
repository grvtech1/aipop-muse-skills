---
name: paper-desk-look
description: The visual style of the videos, a light paper desk with mats, torn sheets, tape, paper strips and stamps, with exact zones, sizes and colours for 1080x1920. Use when designing look frames, building any scene, choosing type or colours, or checking why a frame looks generic or cluttered.
---

# Paper desk look

One job: every frame looks like a real, tidy, sunlit desk seen from above, on which someone is laying out an explanation by hand. If an object could not lie on a desk, it does not belong in the frame.

## 1. The world

- **Desk mat**: a large sheet of coloured paper that fills the frame, with fine paper grain and soft light from the top left. Each chapter has its own mat colour.
- **Sheet**: off-white paper. It may have one torn edge. It holds a passage, a quote or a drawing.
- **Window**: a real screenshot or recording, lying flat like a printed picture. Straight edges, no tape on its content.
- **Paper strip**: a narrow, coloured strip with a claim of 2 to 5 words. It lies slightly turned.
- **Tape**: short, half-transparent, only where something is really being held.
- **Stamp**: one word or number that must stay in the mind. At most one or two in a video.
- **Marker**: a yellow stroke behind the words being spoken; a hand-drawn ring around one small thing.
- **Cut-out object**: a drawn thing with a thin white paper edge, such as a phone, a lamp or a key.

All shadows fall the same way, down and to the right. A thing lying flat has a small, tight shadow. A thing that is lifted has a larger, softer one. That difference is what makes paper look like paper.

## 2. Zones (1080x1920)

| Area | y | Rule |
|---|---|---|
| Top bar | 0 to 240 | Desk only. The platform covers it. |
| Captions | 250 to 410 | Captions only. No title here. |
| **Main area** | 430 to 1270 | Everything that must be read or understood. Text between x 72 and 1008. |
| Lower area | 1270 to 1480 | A picture may continue here. Nothing that must be read. |
| Platform buttons | 1480 to 1920 | Desk and the lower end of pictures only. |
| Right rail | below about 1000 | Keep text left of x 930. |
| **Presenter's place** | x 600 to 1080, y 1280 to 1920 | Only desk, or the quiet end of a picture. The owner's presenter will cover it. |

These zones hold on the finished frame, after the camera has moved, not only in the layout.

## 3. Composition

- One main object, at least half of the main area. One smaller thing may lie below or behind it for depth.
- Fill the main area: no large empty middle, no small lonely card. Empty desk around the edges is good.
- Things overlap like paper does, but nothing covers the word or object being talked about.
- Leave at least 30 px between two things that do not overlap on purpose.
- Turn loose paper by 1 to 3 degrees. Keep windows, long text and phones straight.
- Nothing readable is cut by the frame edge.

## 4. Type

- One strong sans-serif for almost everything, bold for claims. One italic serif for a single key word in a caption or strip. One plain monospace for small source labels. No more.
- **No text below 44 px.** This includes labels, tags and text inside a screenshot that the viewer should read: crop closer until it reaches 44 px.
- Strips 60 to 90 px. A stamp or hero number 160 px or more.
- Dark ink on light paper. Aim for a contrast of 4.5 to 1 or more, also for text on coloured strips.
- Sentence case. No small capital headings with wide spacing, no chapter counters, no progress bars, no "01/05". They look like a slide deck.

Choose fonts with an open licence, and check the characters you need, such as the rupee sign. How to load them is in [code-video-render](../code-video-render/SKILL.md).

## 5. Colour

| Use | Colours to begin with |
|---|---|
| Mats, one per chapter | sand `#EAD9B8`, grey-blue `#D3DEE8`, blush `#EBD5C8`, mauve `#E3D6DE`, sage `#D5DACB` |
| Paper | `#FFFDF7` |
| Ink | `#15131A` |
| Main accent: strips, key word | tomato `#E8553C` |
| Marker | warm yellow `#F4CF4B`, behind text |
| Yes, on, solved | green `#2F7D4F` |
| A second thing in a comparison | blue `#2C6FBB` |

White text on tomato passes only when it is large and bold (60 px or more); use dark ink on it for anything smaller. One accent leads each shot. A colour keeps its meaning through the whole video.

## 6. How to draw it in code

- Paper grain: one still texture, made once with seeded noise, very weak. It does not flicker.
- Light: one large, soft gradient over the whole desk, brighter at the top left. It stays still while the camera moves.
- Torn edge: a polygon with small uneven steps from a seeded list. Tear one side, or two; four torn sides look like a sticker.
- Object edge: draw the shape, then a white outline of 8 to 12 px under it, then the shadow under both.
- Tape: a rectangle at about 70% opacity with slightly ragged short ends.
- Draw objects as filled shapes with two or three tones. Thin outline icons look like an app menu.

## 7. What makes it look cheap

- Rounded white cards with a soft shadow, in a grid. That is a web page.
- Gradients in purple and blue, glass panels, glowing edges.
- Emoji or icon-set symbols used as the main picture.
- Every object the same size, centred, at the same angle.
- Tape and stamps on everything.
- A whole app screen, shrunk until nothing can be read. Show one row, large.
- Text under or behind the presenter's place.

## Check a frame

- [ ] Shrink it to 360 px wide. Can you read the text and name the main object in one second?
- [ ] Cover the text. Is there still a picture that means something?
- [ ] Draw the zones over it. Is anything important outside the main area?
- [ ] Is the background light in all four corners **and** in the middle? Look at the rendered pixels, not at the code.
- [ ] Would the frame still make sense on somebody else's channel, about another topic? If yes, it is generic: make the object more specific.
