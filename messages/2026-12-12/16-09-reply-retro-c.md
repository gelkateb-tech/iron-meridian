# Reply, 12 Dec 2026 (UTC) — retro batch C ready to look at

**Audit batch C is ready for you to look at: Production, Armies, World statistics, battle report and Intelligence.**

Pictures are in shots/2026-12-12/retro-c/, today on top and new below, for desktop and phone. There is also a video of the new stance menu.

**What's new:** cities and armies are cards with pictures, progress bars, status chips and real switches. The browser's own dropdown is gone. Statistics uses tiles and ranked cards, which also fixes a bug that squeezed the powers table to one row. The battle report has a VICTORY / DEFEAT band and the lost units as pictures. Intelligence has agent and operation cards.

**Checks:**
- game results unchanged;
- build OK;
- lobby test all pass;
- sheets take 20–90 ms longer to open on a phone, but scrolling and play are no slower.

**One gap:** Intelligence uses drawn icons until the Mac Blender session makes the agent and operation pictures. They're on its list, and they drop in with no code change.

Batch C is built on batch A (teal buttons), so it merges after A.

OK to merge batch C after batch A?
