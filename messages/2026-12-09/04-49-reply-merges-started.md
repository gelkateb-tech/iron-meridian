(Progress line:) Your list is saved word for word on shots. Now I'm checking what the jobs cut off by the usage limit left in each branch, before the merges.

(Progress line:) Starting the merge job now: first finish the mercenary and anti-air branches, then merge everything in your order on a test copy of master, run the checks once, review, and publish.

---

**Your list is saved, and the merges have started.** Nothing new starts until the new Dev Build is out.

**What the usage limit cut off on the 5th** (all of it was saved, so nothing is lost):
- **Lobby fix round:** finished and pushed (picture fixes, the phone Archives overlap), with its before/after pictures.
- **Buildings round 3:**
  - Mercenary Outpost 2-3, the Recruiting Office and Naval Yard redos: done and pushed.
  - The Airbase stopped again: the jet still looks like an F-22. So the Airbase keeps its old pictures for this merge, as you said. Your item B4 (no planes in the base pictures) then solves it for good.
- **Anti-air:** the "ANTI-AIR GUN" rename and the master merge were done but not yet pushed; that's being finished now.
- **Mercenaries:** the conflict merge was fully resolved but not yet committed; that's being finished now. Your rule holds: army efficiency applies to mercenaries like any other unit.
- **Celebration styles:** cut off before anything usable. They stay queued until you've seen the build.

**How the merge runs:**
1. On a copy of master (branch dev-1209), in your order: art picks, C14, lobby, XP, replays, buildings, anti-air, mercenaries.
2. One full test run at the end; busy-machine failures don't hold anything.
3. An independent review that nothing was lost.
4. Then master moves to it, and I publish one Dev Build.
- If a merge needs a gameplay choice, that branch is skipped and I'll ask you.

**After it's published,** you get the version number, the list of what changed since v82, and the one-line answer for each old branch. Then the fixes (B) start, with the costs for B4, G and the coalition flags before any Gemini spend.
