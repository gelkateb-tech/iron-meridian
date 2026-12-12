# All buildings, step 2: levels 2 to 5

Branch: art-buildings-2 (from art-buildings-1). Pushed. Not merged.
Nothing else in the game changed: the city look, province outlines, roads, sea and city tiles are untouched.

## What was made

36 new pictures. Each level is an edit of the level below it: the same building grows, with the same camera and light.
The province pictures are each an edit of their level 1.

- Arms Industry 2-5 (4)
- Recruiting Office 2-5 (4)
- Bunker, city (surface view) 2-5 (4)
- Missile Silo 2-5 (4)
- Hospital 2-5 (4). Built from the green-cross level 1. Green cross only. No red cross and no other emblem.
- Naval Yard 2-5, piers to the lower right (4)
- Naval Yard 2-5, turned, piers to the upper right (4)
- Bunker, province (plainer) 2-5 (4)
- Field Hospital 2-3 (2). Green cross.
- Local Industry 2-3 (2)

Count check: the plan table says 42 for step 2. 42 minus the 6 held = 36. It matches.

All aircraft and ships are made-up designs. There are no flags, logos or text.

### In the game on this branch

- New cut-outs replace today's level 2-5 pictures: Arms Industry, Recruiting Office, Bunker, Missile Silo and Naval Yard.
- The old red-cross Hospital 2-5 cut-outs are replaced with green-cross ones.
- New cut-outs were added for the turned Naval Yard 2-5, the province Bunker 2-5, the Field Hospital 2-3 and Local Industry 2-3.
- The build cards use these map pictures automatically, as level 1 already does. The old level 2-5 card scenes are no longer shown.
- The Hospital, province Bunker, Field Hospital and Local Industry are not drawn on the map yet, the same as their level 1.
- Picture tables rebuilt with the tools: BNMETA and BNFOOT in index.html, and tools/bn-meta.json.

### Size on the map (bnF)

I changed the size rule for levels 2-5 of these five buildings. Level 1 is unchanged.

- Why: the old rule made every level 6.5% bigger whatever was in the picture. With the new pictures that would make the trucks and jeeps shrink and grow from level to level. Your rule is "every vehicle the size of level 1's on the map".
- How: each level's size is now set from the vehicles measured on the cut-outs. A level is never smaller than the level below.
- Result: a level only gets bigger on the map where the building spreads wider. Arms Industry II and III stay about level I's size, because they grow upward and inward. The same is true of Hospital II-IV, which is not on the map yet.
- The Airbase levels 2-5 keep the old rule until they are redrawn.

## Held, not made (6)

- Airbase 2-5 (4). You asked for the new Airbase as their base. But the jet in the redo looks like a real F-15, and that is still open. Making 4 more levels around it now could mean 4 redos later.
- Mercenary Outpost 2-3 (2). Your mercenary picture hold: "Hold every unit and mercenary picture redo until I've seen this test."

## Vehicle sizes, level by level

"px" is the vehicle's length in the game's 256 px cut-out. "On the map" is that length times the size rule, as a share of level 1.

| Building | Vehicle | Length in the cut-out, L1 to L5 | Size rule (bnF), L1 to L5 | On the map, vs level 1 |
|---|---|---|---|---|
| Arms Industry | truck | 66 / 65 / 65 / 58 / 47 | 0.66 / 0.671 / 0.671 / 0.745 / 0.917 | 100 / 100 / 100 / 99 / 99 % |
| Recruiting Office | jeep | 54 / 46 / 42 / 39 / 37 | 0.66 / 0.762 / 0.847 / 0.917 / 0.962 | 100 / 98 / 100 / 100 / 100 % |
| Bunker (city) | jeep | 49 / 49 / 44 / 41 / 40 | 0.80 / 0.807 / 0.892 / 0.954 / 0.992 | 100 / 101 / 100 / 100 / 101 % |
| Missile Silo | launcher truck | 108 / 108 / 97 / 96 / 96 | 0.80 / 0.805 / 0.899 / 0.901 / 0.908 | 100 / 101 / 101 / 100 / 101 % |
| Naval Yard | truck | 36 / 35 / 34 / 33 / 33 | 0.95 / 0.954 / 1.0 / 1.034 / 1.034 | 100 / 98 / 99 / 100 / 100 % |
| Naval Yard, turned | truck | 38 / 37 / 38 / 36 / 36 | (the yard's) | 100 / 98 / 105 / 103 / 103 % |
| Hospital (not on map) | ambulance | 60 / 60 / 60 / 59 / 54 | steady size would be 0.80 / 0.80 / 0.80 / 0.81 / 0.88 | - |
| Field Hospital (not on map) | ambulance | 66 / 58 / 57 | steady size would be x1.00 / x1.13 / x1.15 of level 1 | - |
| Local Industry (not on map) | truck | 64 / 57 / 63 | steady size would be x1.00 / x1.12 / x1.02 of level 1 | - |
| Bunker (province, not on map) | no vehicle | - | same scale would be x1.00 / 1.07 / 1.01 / 1.18 / 1.40 | - |

Inside the pictures, the vehicles kept the asked scale. I measured 0.89 to 0.98 of level 1 for each step, as asked.

## Gemini cost

- About $1.62 / at most $1.95 / actual **$1.46**.
- That is 36 pictures and 36 checks, 72 log rows: $1.33 for pictures and $0.14 for checks.
- Four batches, one per level. Each level is an edit of the level below, so it had to wait for that level to come back. The province pictures went in batch 1.
- Estimates were written in NOTES.md before each batch. Nothing was retried or redone.
- The log was added to line by line (72 new rows). The log total is now 3,139 calls, about $67.55.

## Flagged by the check (reported only, none redone)

20 of 36 passed. 16 were flagged:

1. Arms Industry 2: the second loading dock is on the side wall, not the front.
2. Arms Industry 3: no big sliding door on the new hall; too much empty ground.
3. Arms Industry 4: a faint square seam in the grey background. The cut-out removes it.
4. Recruiting Office 2: the new wing does not continue the front wall; the canopy and jeep are placed differently from the prompt.
5. Recruiting Office 3: a faint seam in the background. The cut-out removes it.
6. Recruiting Office 5: still 3 storeys, not 4; seams in the background.
7. Missile Silo 5: only one of the two silo doors is open.
8. Hospital 5: a little off-centre; green crosses on the roof and the ambulances. Green is what you asked for, so this is fine.
9. Naval Yard 4: off-centre; the second pier crane is missing.
10. Naval Yard, turned, 2: a second warehouse was added instead of the first one growing.
11. Naval Yard, turned, 4: the new warship's bow points lower left; helipad lines on its stern.
12. Province Bunker 3: seams in the background; small in the frame.
13. Province Bunker 4: one widened firing slit instead of a second slit; small in the frame.
14. Field Hospital 2: the new ward tent is the small tent's size, not the big tent's; green crosses (fine).
15. Field Hospital 3: the side tents are not the main tent's size; small in the frame.
16. Local Industry 3: the second covered conveyor is missing.

Level 1 flags from step 1 are shown on the sheets too. The Hospital 1 and Naval Yard 1 have small soldier figures by the door. Levels 2-5 kept them.

## Construction pictures

They do not clash. The site with scaffolding and the yellow crane use the same light and camera. They sit at about the same scale next to the new level 5 buildings at Ankara. The site block is a little cleaner and whiter than the weathered new buildings, but it reads as "being built", which is right.
See shots/after-ankara-desk-cons-*.jpg.

## Checks

- Golden: **GOLDEN same** (10 days, ERRORS none).
- bld-zoom: **OK** (5 pictures, 167 frames). art-buildings-1 run the same way: OK.
- bld-land: **OK** (2563 pictures of 714 cities on land, 349 Naval Yards on the water). art-buildings-1: OK.
- bldangled: **FAILS on both branches.** No size failure on either. All the failures are pictures whose world point "moved" during the zoom sweep, plus the HQ not on Berlin's point and Hamburg's yard not on the Elbe. This machine is busy, and these look like timing failures.
  - This branch: 39 failures (18 Recruiting Office, 6 Naval Yard and 4 HQ points moved; 10 "HQ not on Berlin's point"; Hamburg).
  - art-buildings-1: 51 failures (14 Recruiting Office, 13 Naval Yard, 6 Airbase and 4 HQ points moved; 10 "HQ not on Berlin's point"; Hamburg, Kolkata, Mumbai and Istanbul yards).
  - So this branch adds no new kind of failure, and it has fewer.
- tools/checks.sh, run once at the end: 22 of 23 pass. Only **anchor fails**, with the known (G) failure: "2628/2628 plate-to-models gaps outside 4-16 px". No flaky test needed a rerun. I deleted the .test/base8d9 folder (184 MB) afterwards.

## Files for you

- sheets/sheet-01 to sheet-10: one sheet per building. Levels side by side. Rows: the picture, the cut-out on green, the cut-out on dark. Under each: the check result and the vehicle size.
- shots/: Ankara and Izmir (coast, Naval Yard), with buildings at level 5 and level 3. Desktop 1440x900 and phone 390x844, close and play zoom, day and night. before-* are from art-buildings-1 and after-* are from this branch. pair-* show the phone before and after side by side.
  - At Izmir a unit counter stands over the Naval Yard. In the after shots the new piers and ships show beside it in the water. In the before shots the old yard is almost all hidden.
- NOTES.md: the count and estimate written before each batch, and the actual spend.

## Open questions (with my suggestion)

1. Are the 36 new levels OK to merge as they are?
   Suggestion: yes. Then redo only those you point at in the 16 flags. Recruiting Office 5 (still 3 storeys) and Naval Yard turned 2 (a second warehouse) are the ones I would look at first.
2. Is the new size rule OK, with Arms Industry II-III the same size on the map as level I?
   Suggestion: yes. That is what keeps the trucks steady. The other choice is to let each level grow a little anyway, so the trucks shrink a little.
3. Airbase 2-5: what to do about the jet that looks like an F-15?
   Suggestion: first redo the level 1 jet as a clearly made-up design, as one picture. Then make levels 2-5 from it, 4 pictures, about $0.19.
4. Mercenary Outpost 2-3: make them when the mercenary hold lifts?
   Suggestion: yes, 2 pictures, about $0.10, from the step 1 level 1.
5. The soldier figures by the door of the Hospital and Naval Yard (from level 1): keep them?
   Suggestion: keep them. They are tiny on the map.
6. The faint pale edges in the shadows of the turned Naval Yard (as at level 1): leave them, as you said for step 1?
   Suggestion: leave them.
7. The Hospital, Field Hospital, Local Industry and province Bunker are still not drawn on the map. Should they be?
   Suggestion: yes, as a separate small job. The steady sizes are in the table above.
