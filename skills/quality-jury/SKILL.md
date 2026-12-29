---
name: quality-jury
description: Check stills, a sample or a finished video before the owner sees it. Holds the builder's own checks, two tests with a reader who knows nothing, and the prompt and scoring for a strict jury in a fresh chat. Use after the script, after the look frames, after the sample, and before every delivery.
---

# Quality checks and the jury

One job: find what is wrong before the owner does. A clean list does not prove that a video is good. If the numbers pass and the picture is weak, the picture wins.

## Part 1. Your own checks

First run [the check](../../tools/check/README.md) on the video and, with `--page`, on the page (required whenever the video is built from a page), and paste its output into the delivery notes. It finds only mechanical faults.

Look at real output, not at your code. Make these first:

- a **contact sheet** with 2 frames per second, each 360 px wide (the size on a phone);
- full-size stills of frame 0, the last frame, the middle and the end of every beat.

Write PASS, FAIL or NOT CHECKED, with a time, for each line:

1. **First second.** Frame 0 is a full picture, with the hook readable.
2. **Silent story.** The contact sheet tells the topic without captions.
3. **Proof.** At 360 px you can read each passage while the voice speaks about it.
4. **Clean frame.** No text is cut, covered, doubled or outside its zone. No single empty or half-drawn frame at a cut.
5. **Words.** Every text on screen matches the script or the fact table, letter by letter. No broken characters such as "â€", "Ã" or empty boxes.
6. **Numbers.** Each one has a fact ID, a unit, and appears large only once.
7. **Pace.** The lists in [motion-with-a-job](../motion-with-a-job/SKILL.md) and [beat-table-storyboard](../beat-table-storyboard/SKILL.md) are done on the finished frames.
8. **Light.** The desk is light in every still.
9. **Presenter's place** is free in every frame.
10. **Leftovers.** No file names, beat numbers, test labels or guide lines.
11. **File.** The technical list in [code-video-render](../code-video-render/SKILL.md).

Then name the worst three seconds yourself. If you cannot find any, look again.

## Part 2. Two tests with a fresh reader

Use a new chat that knows nothing about the work, or a friend of the owner. The owner has to open that chat, so give them the text to paste. If nobody can do it, go on and write "not tested with a fresh reader".

**Explain-back, after the script.** Paste only the script and this:

> You know nothing about this topic. After reading it once, answer from the text alone: 1. What is it? 2. How does it work, step by step? 3. Why does it matter to me, and what is the catch? 4. Which word or jump did you not understand? Then explain the whole idea in three lines.

Use the list of gaps, not a score. Repair what blocks understanding, then stop.

**Blind look, after the look frames and before the full video.** Give up to 12 stills, 360 px wide, without script or captions, and this:

> For each picture, say what the object is, what is happening, and what you look at first. Do not guess kindly. If you are not sure, say so.

What the reader cannot name is changed or removed. Explaining it does not count.

## Part 3. The jury

Always a fresh chat that did not build the video. Give it the video, or the contact sheet and stills if it cannot open video, together with the fact table and the empty [jury report](../../templates/jury-report.md). Give it the script last. Then paste:

> You are a strict senior reviewer of short vertical videos for Indian viewers. You did not make this one and you owe its maker nothing. Most first versions deserve 5 to 7.
>
> First watch it once, before you read the script, and write: who is it for; what is promised and when; what is it; how does it work; what is the catch. Leave blank what the video did not tell you.
>
> Then look at frames, not at intentions. Give a time in seconds for every finding. Say what you see, why it hurts, and exactly what to change, with sizes and times. Do not praise. Do not invent findings to fill the list. If you could not check something, write "not checked".
>
> Score the eight dimensions, list the critical faults, give at most ten fixes in order of effect, and end with VERDICT: SHOW or VERDICT: FIX FIRST. Fill in the report form.

**The eight dimensions**, 1 to 10 (5 a competent student, 6 a decent template, 7 solid professional work, 8 a very good studio, 9 worth an award):

1. **Fidelity**: each thing said is shown as itself, at that moment.
2. **Hook and promise**: the first five seconds name the viewer's situation and what they will get.
3. **Motion**: movement follows words, objects act, reading is not disturbed.
4. **Layout and type**: one clear main picture, right zones, readable on a phone.
5. **Finish**: real paper, light and shadow; nothing generic.
6. **Sound and captions**: right words, right frame. Without hearing: "not heard", no score.
7. **Technical**: no glitch, wrong size, empty frame or cut text.
8. **Understanding**: someone new can explain it back, with the catch.

**Critical faults.** One is enough for FIX FIRST:

- an invented or unsupported fact, number or quote; a drawing that pretends to be real;
- the viewer's situation or the promise missing from the first five seconds;
- an empty, black or broken picture for 0.5 s or longer;
- a proof line that is cut, covered or unreadable at phone size;
- a dark background; a logo or somebody else's material that was added;
- text or an object in the presenter's place;
- three or more things arriving within one second, or most lines shown only as cards.

**SHOW** needs no critical fault and at least 7 in every scored dimension.

## Part 4. After the jury

1. Open the frame for each finding. Mark it true, not true, or a matter of taste.
2. Repair the true ones in order of effect, not in order of ease.
3. Show before and after at the same second.
4. Check the neighbours of each repair: the beat before, the beat after, the sound cue.
5. Do not argue with the score, and do not promise the owner that a high score means they will like it. The score finds faults; only the owner decides on taste.
