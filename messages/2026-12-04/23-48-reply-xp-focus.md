**The blue focus ring is fixed** (xp-build d8a531f). An independent check confirmed it on desktop and phone, for both Victory and Defeat.

**What it was:**
- The ring the browser draws around the control the keyboard is on.
- In my pictures it sat on a small helper button that my picture script had added. But real players had the same problem: whatever button they last touched kept its ring over the end screen.

**The fix:**
- The end screen now takes the focus when it opens, and it shows no ring itself.
- Tab goes to New game, which shows its ring, so keyboard players still see where they are.

**Pictures:** shots/2026-12-04/xp-focus/ (before and after, desktop and phone, Victory and Defeat, plus one picture after pressing Tab).
- The grey square in the top-left corner of those pictures is the helper button itself, not part of the game. Later picture scripts will remove it.

**Checks:**
- The test game is unchanged (GOLDEN same).
- The XP screen test passes, with two new checks for this fix.
- The lobby test passed on its rerun; the first run failed only on timing.

**Small leftover:** Shift+Tab can still reach the map buttons behind the end screen. I'll fold that into the celebration job.

**Merging:** xp-build waits for the lobby merge and for the celebration style you pick, as you asked.
