# Worked example: "Low power mode" in 20 seconds

This is an invented mini job, from the topic form to the beat table. It names no product and uses no number as a fact, so every line is "general" knowledge. It shows the **level** of detail we expect. Do not reuse its house, its lamps or its sentences.

`index.html` draws beats 3 and 4. Open it in a browser to watch them.

## 1. Topic form

| Field | Answer |
|---|---|
| Topic | What low power mode does inside a phone |
| Viewer | Somebody whose phone is empty before the evening and who has seen the switch but does not know what it does |
| Promise, one sentence | After 20 seconds you know what the mode switches off, and what you give up for it |
| Kind | Explainer |
| Length | 20 s |
| Must be in it | The catch: some things arrive later |
| Must not be in it | Brand names, percentages, "battery doubles" |
| Real pictures available | None |
| Presenter | Added later, bottom right |

## 2. Facts

| ID | What we want to say | Kind |
|---|---|---|
| F1 | Low power mode makes the battery last longer | general |
| F2 | It reduces what apps do in the background | general |
| F3 | Because of that, new mail can arrive later | general |

**Do not say:** "sab band ho jaata hai" (not everything stops); "battery double" (a number without a source); "har phone mein same" (phones differ).

A video about one named phone would need that maker's help page for F2 and F3.

## 3. Script

50 words, about 20 s.

```
## Low power mode kya karta hai
### Hook
1. Aapki battery shaam tak nahi chalti?            [question]
2. Low power mode ise bachata hai.                 [F1]
### How it works
3. Phone ek ghar hai, har kamre ki light on hai.   [comparison]
4. Ye mode khaali kamron ki light bujhata hai.     [comparison]
5. Yaani peeche ke app kam chalte hain.            [F2]
### Catch and question
6. Isliye mail der se aa sakta hai.                [F3]
7. Aap ise kab on karte ho?                        [question]
```

Why it is built like this: line 1 is the viewer's situation in 6 words. Line 2 gives the promise before 5 s. Lines 3 and 4 use one comparison and do not change it. Line 5 translates it back ("yaani"), so that nobody is left with only a house. Line 6 is the catch, with "sakta hai", because it does not always happen. There is no second hook, because the video is under 30 s.

**Other hooks offered:** "Ye chhota switch battery kaise bachata hai?" (hidden feature; kept by lines 4 and 5). "Phone khaali baitha hai, battery phir bhi ghatti hai?" (situation; 9 words, so one word too long: rejected).

**Cover line:** "Battery kaun kha raha?"

## 4. Beat table

Times are estimated at 2.5 words per second. Desk map: place A (grey-blue mat) for lines 1 and 2, place B (sand mat) for lines 3 to 5, place C (sage mat) for line 6, back to A for line 7.

| # | Time | SAY | JOB | SHOW | ARRIVES, on the word | CAMERA | TEXT, LABEL | SOUND | HOLD |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 to 2.4 | Aapki battery shaam tak nahi chalti? | watch | A paper phone with one large battery on its screen; the yellow filling is already low and sinks until only a thin strip is left | None; the filling reaches the strip on "nahi" | hold, whole phone | none | none | action, 2.4 s |
| 2 | 2.4 to 4.8 | Low power mode ise bachata hai. | watch | A finger of cut paper flips a large switch; the thin strip stops sinking | Finger touches the switch on "mode" | push in to the switch | none | one switch click | action until 4.0 |
| 3 | 4.8 to 8.8 | Phone ek ghar hai, har kamre ki light on hai. | watch | The phone is a house with six rooms; its lamps go on one after another; a person sits in one room | Roof is slapped on at "ghar"; lamps from "har" to "light" | glide to place B, then push in to the rooms on "kamre" | none | paper slap for the roof | action until 7.5, then a rest while the rooms stay lit |
| 4 | 8.8 to 12.0 | Ye mode khaali kamron ki light bujhata hai. | watch | Five empty rooms go dark one by one; the lamp of the person stays on | Strip with the switch slides in on "mode"; lamps go out until "bujhata" | pull back so that house and strip are both seen | "Low power mode" | one soft click, on the last lamp | action, then 0.6 s of rest |
| 5 | 12.0 to 14.8 | Yaani peeche ke app kam chalte hain. | follow | The dark rooms close like shutters and become app tiles that lie still; the lit room becomes the open app | Shutters close on "app" | hold, then a small push in to the open app | none | paper fold | none |
| 6 | 14.8 to 17.6 | Isliye mail der se aa sakta hai. | watch | A paper envelope slides slowly towards the phone and waits in front of it | Envelope sets off on "mail", waits on "der" | follow the envelope to place C | none | paper slide | action, 2.0 s |
| 7 | 17.6 to 20.0 | Aap ise kab on karte ho? | listen | The phone from beat 1, now with the switch in front of it, off; the presenter's place is free | The switch is set down on "kab" | glide back to place A, then hold | the caption is the question | none | question, 1.8 s |

**Picture list for the owner:** none. Everything here is a drawn comparison or an everyday object, so no label is needed.

## 5. The count

- Longest row: 4.0 s (beat 3), with a planned rest at its end so that the lit rooms can be seen.
- New arrivals per row: one or none. In beat 4 the strip arrives; the lamps going out are the action, not a second arrival.
- Most objects on the paper: 3 (house, sheet, strip).
- Text besides captions: one strip, 14 characters. Reading time 1.5 + 14 x 0.067 = 2.4 s; it stays from 9.0 to 12.0 s, which is 3.0 s.
- Closing question: 24 characters, 3.1 s needed, 2.4 s available. **FAIL.** Repair: let the last frame stand 0.8 s longer, so that the video is 20.8 s long.
- Lines shown only as a card: none.
- Numbers on screen: none.

The closing question shows how a count should look: it finds something, says so, and names the repair.

## 6. What the three look frames would be

Frame 0 (the almost empty battery), 11.6 s (one lit room, five dark ones, the strip), and 13.4 s (the shutters half closed, the most difficult shape to understand).

## 7. The code

| Time in `index.html` | Time in the video | What to notice |
|---|---|---|
| 0 to 7.15 s | 4.8 to 11.95 s | The camera makes one move at a time, then holds: back for the roof, in to the rooms, back, towards the switch, towards the room that stays lit, back |
| 0.63 s | 5.43 s | The roof lands 0.17 s before "ghar" |
| 1.6 to 2.65 s | 6.4 to 7.45 s | Lamps go on 0.17 s apart, before "light" |
| 4.23 s | 9.03 s | The strip has landed; then its switch flips |
| 5.83 to 6.45 s | 10.63 to 11.25 s | The lamps go out; the camera is still |

All times stand in one table at the top of the script. Fonts are system fonts, to keep the example small; [code-video-render](../../skills/code-video-render/SKILL.md) says what a real video does instead.
