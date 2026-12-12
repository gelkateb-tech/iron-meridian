I'm still on the army-limit fix and the merge for job 1; the test with the three-seed duel is still running. So far this turn:

- **Your instruction 0 (save every reply) is in place.** My four earlier reports are on the shots branch word for word, copied from this conversation's record:
  - `messages/2026-12-04/05-03-reply-army-limit.md`
  - `05-09-reply-mercenaries.md`
  - `06-12-reply-art-picks.md`
  - `06-43-reply-lobby.md`

  From now on every reply goes there too.
- **Your answers 2 are recorded** word for word in `docs/OWNER-NOTES-2026-12-04.md`, and the queue is updated. Both are pushed to master.
- **Army size limit (answer 3), fix coded on aa-stacks but not yet tested:**
  - Merge at sea no longer puts a frigate into troop convoys. Troops pack into convoys of up to 5 and ships into their own fleets of up to 5, even when the total is under the limit. So 10 troops and 3 frigates make two convoys of 5 plus a fleet of 3.
  - One thing to check: you wrote "the way you suggested", but my earlier suggestion was to keep the frigate in each convoy as an escort. I've followed "fix it" and kept ships out. If you meant keep, it's a one-line change back.
  - When joining takes an army over its limit, the join message now adds the efficiency, for example "…14 units, efficiency 71%".
  - Computer armies at 6 or 7 per province for short spells are accepted, as you agreed.

**Next, in order:**
1. Bring aa-stacks up to date with master.
2. Re-record the golden (you approved the rules change) and run the checks.
3. Merge job 1 into the Dev Build and publish v80.
4. Start jobs 2 and 3, the lobby perks, the mercenary redo and the 3D ground units as slots free up. All five slots are busy now.

The art-picks merge waits for the one phone speed run on a quiet machine, which you agreed to. The machine is busy with the five running jobs, so that run comes when it's quiet.

---
Pictures: none
