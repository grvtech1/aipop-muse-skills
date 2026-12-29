# Delivery notes

Save as `NOTES-v<number>.md` next to the files. Write only what you measured or saw. Use "not checked" freely; it is a useful answer.

```
TITLE:                                  VERSION: v        DATE:
MADE FROM: script version   , beat table version   , word times: estimated / measured

FILES
| File | What it is | Length | Size in pixels | Sound |
|---|---|---|---|---|

CHANGED SINCE THE LAST VERSION
-

CHECKS
| Check | Result: PASS / FAIL / NOT CHECKED | Number or time |
|---|---|---|
| Size, frame rate, number of frames | | |
| Same time gives the same picture | | |
| First and last frame seen | | |
| Every text against the script and the facts | | |
| Reading times | | |
| Presenter's place free | | |
| Readable at 360 px wide | | |
| No request to the internet | | |
| Loudness and peak | not set: the voice is not in yet | |

CHECK SCRIPT OUTPUT
node tools/check/check.mjs <video.mp4> --page <index.html>
(--page is required when the video is built from a page; paste every line it prints; if you could not run it, write "not run" and why)

THE WORST THREE SECONDS
From   s to   s, because ...

STILL IMPERFECT
-

ONLY THE OWNER CAN JUDGE
- the voice, the feeling, opinion lines, personal statements:

FACTS ON SCREEN
| Text on screen | Time | Fact ID | Link |
|---|---|---|---|

MATERIAL NOT MADE HERE
| What | Who made it | Link | Licence |
|---|---|---|---|
Fonts, models, sounds and pictures from the owner belong here too. Write "none" if there is nothing.

HOW TO RENDER IT AGAIN
Commands, versions, folder:

LABELS THE OWNER SHOULD SET WHEN POSTING
AI-made pictures: yes / no, where:
```
