# Mercenaries: your answers of 4 December and the free fix round (branch merc-build)

Nothing is merged. The branch is pushed (merc-build, head 451ebbb) so you can look first. The pictures are listed in NOTES.md in this folder.

## The picture redo is on hold

You said: "Hold every unit and mercenary picture redo until I've seen this test." So the redo waits for your Tripo 3D test.

- The game still uses the Contract Riflemen and Contract Air Defence pictures of 3 December. Nothing in the game changed for these two units.
- Your hold came after the two sets were already made. They are kept, but **not used in the game**, in `assets/art-src/hold-4dec/`, with their checks and the prompt changes. Picture 01 shows them next to the ones in the game.
  - Riflemen: one contractor standing beside an original small buggy, in clean 3D.
  - Air Defence: one contractor with the launcher beside an original 4x4. To keep the 4x4 original it has:
    - a chisel-shaped nose with a centre crease and no grille
    - light strips, not round headlights
    - six-sided wheel arches and sides that lean in
    - no doors, and an X-braced roll cage
    - The prompt names the well-known makers and forbids their look.
- No other unit or mercenary picture was made or redone.

## Gemini spend

| | |
|---|---|
| About (my estimate) | $0.35 |
| At most (your cap) | $0.66 |
| **Actual** | **$0.27** (14 log rows, 6 pictures and their checks, in 2 batches) |

The log was added to line by line. This job's rows point to the on-hold folder.

## Flagged pictures (the on-hold sets; nothing was redone)

1. Both side views faced the wrong way (lower left). I mirrored them at no cost.
2. Riflemen side view: the man stands by the rear wheel, not the front.
3. Both card scenes: PASS.
4. Riflemen top-down: the stowage is rearranged, and the headlights differ.
5. Air Defence top-down: the rear cage struts are missing, and the stowage differs.
6. Three-way check, Riflemen: FLAG (top-down stowage and steering side).
7. Three-way check, Air Defence: FLAG (the scene shows a door with a handle and no X-brace; the top-down stowage).

## One-figure check of every other mercenary picture (report only)

Picture 07 shows each one with its verdict.

| Picture | Verdict |
|---|---|
| Contract Guards, side view | Pass. One vehicle. Clean 3D. |
| **Contract Guards, card scene** | **Needs a redo.** Two guards stand by the vehicle (the plan asked for two). Clean 3D. |
| Contract Guards, top-down | Pass |
| Contract Drone Team, side view, card scene, top-down | Pass. One van, no people. Clean 3D. Side note: its front looks a bit like an older European van. |
| Mercenary Outpost I, II, III (source pictures, map cut-outs, build cards) | Pass. Buildings, no people. |
| Counter icons on the map | Drawn in code, no picture. |
| Contract Riflemen and Air Defence, in the game now | Still fail. Riflemen: three men, inked style. Air Defence: two men and a 4x4 that looks like a real British one. These are the redo on hold. |

## Question 16 (a): the new pass marks, and the numbers

The marks in the merc-wars check and in docs/MERCENARIES.md now read:
- "mercenaries at most 15% of a nation's army at the time of hiring"
- "no more than one money-out spell a game while holding an outpost" (a spell is 2 or more days in a row with no money, counted for each nation)

I ran 3 games of 90 days each with wars forced (seeds 12345, 7 and 99):

| Mark | Result |
|---|---|
| Outposts only in nations at war | **Pass.** 60 outposts. |
| Mercenaries at most 15% when hiring | **Pass.** 198 hires. The highest share was 10.0% (Egypt, 3 of 30 units). |
| Provinces changing hands within 15% | **Pass.** 2,513 against 2,516 (-0.1%). |
| At most one money-out spell a game while holding an outpost | **Fail.** 7 spells in 5 nations. Norway had 2 in one game and Bolivia had 2 in another; Greece, Yemen and Ethiopia had 1 each. |
| No errors | **Pass** |

For comparison, under the old reading, 3 nations went over 15% at some point after losing most of their army (Brazil 23.5%, Italy 21.1%, Egypt 18.8%). Under the new reading, none did when hiring.

## Question 17

All four of the computer's extra hiring limits are marked approved in docs/MERCENARIES.md. Nothing changed in the game.

## The free fix round (no Gemini)

1. **Manpower breakdown.** It used to read "Upkeep -16k/day (Mercenary Outpost 10k, mercenaries 6.5k)". It now reads "-16.5k/day (Mercenary Outpost 10k, mercenaries 6.5k)", so the parts add up. A check confirms this on desktop and phone. Picture 03.
2. **Pale rim on the outpost.** I added hand marks to the cut-out tool and cut the three outpost pictures again. The rim inside the walls and around the vehicles is gone. A little pale grey stays under the level III shelter and between the level II containers. Pictures 04 and 05.
3. **Hire list wording.** It said "New units stay in the city". It now says "New units appear at the outpost, in Mecklenburg-Vorpommern" (the outpost's province). The rally point messages also name the province. Cities still say "in the city". Picture 02.

## Checks

- **Golden: GOLDEN same.** It matches the branch's tools/golden-12345.txt.
- **merc-page: passes on desktop and phone.** This includes the new checks that the parts add up and the hire list wording.
- **tools/checks.sh**, run once:
  - These passed on the first run: lint, mkpage, golden, headless, uic, pinpoint, pinpoint-guard, rebels2, d10, dealings, patrol-loop, natold, balance, natbal, eco, duel, merc, merc-page and build.
  - **controls** failed under load and passed on a rerun.
  - **waypoints** failed under load twice and passed on the third run. It is on the known flaky list.
  - **anchor** failed on the known (G) and on a one-off frame jump. On a rerun only the known (G) was left.
  - **merc-wars still fails** on the money mark, as in the table above.
- What still fails: **anchor (G)**, which is known, and **merc-wars (the money mark)**.

## Open questions (my suggestion in brackets)

1. **The money mark still fails** (7 spells; 2 nations had 2 in one game).
   - (a) Accept it as it is.
   - (b) Make the computer keep more money after a hire (raise its cushion from $100M to $200M), then rerun.
   - (c) Loosen the mark to "at most 2 spells a game".
   - [(b): it costs nothing and is easy to undo. If it still fails, then (a).]
2. **The Contract Guards card scene has two guards.** Redo it as one guard when the picture redo resumes? [Yes, together with the Riflemen and Air Defence, after your Tripo 3D test.]
3. **The two on-hold sets** in `assets/art-src/hold-4dec/`: use them, drop them, or wait for the Tripo 3D test? [Wait for the test. If Gemini stays the way, they are ready to use as they are (they cost $0.27), apart from the flags above.]
4. **Merge merc-build** once you have looked at this? The pictures for the two units stay as they are until the redo. [Yes, after question 1.]
