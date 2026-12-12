The v83 Dev Build isn't published yet. The publish was refused because the build now has 627 files and the Dev Build can hold at most 511. The game itself is fine: the merges added about 175 pictures at once.

**The merges:** all 8 are in master, in your order, with none skipped and no gameplay choices needed. The full checks found nothing new: 35 of 37 pass, and the 2 failures are the known anchor and patrol-loop. An independent review found one test that broke after the lobby merge (the game was fine) and it's fixed.

**The file fix now running:**
- Pack the 103 small research-screen icons into a few sheets, the way the unit pictures already are.
- Leave out of the build what nothing uses yet: the painted insignia that are switched off, the old resource icons, and pictures for buildings not in the game.
- Add a guard to the build so it warns before ever hitting the limit again. The public build will need the same fix anyway.

One helper is doing it on Sonnet at high effort. It must show the research screen looks exactly the same, by a pixel comparison before and after. I expect about an hour, then I publish and send you the version number and the change list.

While I was at it, I recorded in the spending guard the $10 Gemini top-up you made on 4 December. The estimated balance is about $16.3–16.7.

This message and the progress notes are saved on the shots branch.
