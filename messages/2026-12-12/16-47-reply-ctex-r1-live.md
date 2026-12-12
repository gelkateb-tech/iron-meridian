# Reply, 12 Dec 2026 (UTC) — city textures round 1 now live

**The round 1 city textures are back in the game and on the Dev Build.**

- Round 2 stays available behind a switch: add `?ctex=r2` to the address. Nothing was deleted.
- Everything else from last night stays: the shorter shore buildings, the sharper construction with no yellow ring, and the hospital lot.

**Why it was taken out earlier:** the lobby test failed twice. The cause was a timing flaw in the test itself, not the textures. It sometimes tapped a button at the moment the lobby redrew it, and master without round 1 failed the same way. I fixed only the test.

**Checks:**
- game results unchanged;
- build OK;
- lobby test passed twice in a row;
- Dev Build updated.

Istanbul before and after, desktop and phone, is in shots/2026-12-12/ctex-r1/.
