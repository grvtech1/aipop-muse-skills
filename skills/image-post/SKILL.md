---
name: image-post
description: Make a single picture, a swipe carousel, a six-slide guide or a video cover in the paper-desk look, with caption and alt text. Use when the owner asks for a post picture, slides, a guide or a cover, or wants a finished video turned into slides.
---

# Image posts and covers

One job: a picture that is understood in one second and is worth saving. Facts, words and look follow the same files as a video: [facts-and-sources](../facts-and-sources/SKILL.md), [hinglish-script](../hinglish-script/SKILL.md), [paper-desk-look](../paper-desk-look/SKILL.md). This file holds only what is different.

## 1. Choose the shape

| The content is | Make | Size |
|---|---|---|
| one idea, one number, one comparison | single picture | 1080x1350 |
| a story or steps | carousel, 4 to 9 slides | 1080x1350 each |
| "how do I choose or do this" | guide, exactly 6 slides | 1080x1350 each |
| the front of a video | cover | 1080x1920 |

If the content fits on one picture, do not stretch it into slides.

## 2. Zones for 1080x1350

Keep everything important between x 72 and 1008 and y 90 and 1260. The profile grid may cut the edges, so nothing important stands there. The video zones for captions, platform buttons and presenter do not apply.

## 3. Slide by slide

**Slide 1** does the work of a hook: the viewer's situation or the visible result, 3 to 7 words at 96 px or more, and one large object. No "swipe" arrow, no logo row, no list of contents.

**Every other slide** has one idea: a headline of up to 8 words, one picture that shows it, and up to 25 more words if needed. If a slide needs a second paragraph, it is two slides.

**The last slide** asks one question or gives one clear next step ("Save karo, setup ke time kaam aayega").

The six-slide **guide**:

1. Cover: the question.
2. The first thing to know or ask.
3. The examples or options, as a short list.
4. How to choose: a small comparison, same criteria for each option.
5. The catch or the limit. Never leave this slide out.
6. The one-line summary and the next step.

A news post or guide also names its sources: "Source: publisher" on each slide that uses a fact, and the links in the post caption.

## 4. Continuity

All slides lie on one desk. Let one thing cross from slide to slide: the same object in a new state, a strip that runs over the edge, or one mat colour for each part. Do not repeat one layout on all slides; change the size and place of the main object.

## 5. Type and contrast

- Headline 72 px or more, other text 44 px or more, source tags 30 px or more. Source tags on slides are the only exception to the 44 px rule, because a slide can be held and enlarged.
- A phone shows the slide at about one third of its size. Shrink it to 360 px wide and read all of it.
- Judge the contrast on the exported picture, not in the code.

## 6. The cover of a video

- Take the strongest moment of the video as a picture and draw it for the cover. Do not take a random frame.
- 3 to 5 words, 120 px or larger, on paper strips. The words add to the title and do not repeat it.
- Keep words and object in the middle 1080x1350, because the grid cuts off the top and the bottom.
- If there is a number, it must be the sourced one, with its unit.
- If the owner wants a face on the cover, leave a marked free place. Do not generate a face.
- Offer three versions with different ideas, not three colours of one idea.

## 7. From video to slides

Do not cut out frames. Take the script and ask what the reader needs without voice and motion. The hook becomes slide 1, each step becomes one slide, the catch stays, the closing question becomes the last slide. A moving action becomes "before and after" on one slide.

## 8. How to make it

Draw slides in code (HTML or SVG to PNG), so that the text is exact. If you use an image generator, use it only for an object without text, look at hands, letters and duplicates, label it as H10 says, and set all words in code on top.

Deliver:

- `slide-1.png`, `slide-2.png` and so on, in sRGB, at the exact size;
- `caption.txt`: opens with the question or the benefit, then the details, then the sources, then the hashtags;
- `alt.txt`: one or two plain sentences for each slide, up to 420 characters, saying what is seen and what it means;
- the fact table and the editable source.

## Check

- [ ] Slide 1 alone tells what the post is about.
- [ ] Only the headlines, read in order, still make sense.
- [ ] Every number has a fact ID, and its slide shows the source.
- [ ] Nothing is cut in the grid preview (the middle square, and the middle 3:4 part).
- [ ] No two slides next to each other have the same layout.
- [ ] A guide has six slides, and slide 5 is the catch.
- [ ] You opened every exported file and looked at it.
