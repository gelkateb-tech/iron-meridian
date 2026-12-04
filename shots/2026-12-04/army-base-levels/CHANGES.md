# Army Base levels 2-5 redo (4 December)

Branch art-army-base-test, commit df6ddb5 (pushed). Nothing merged.

## What was done
- First I measured the vehicles on the map: each tank's length times the scale the game draws that level at, compared with the level 1 tank.
  - Before: level 2 was 1.03, level 3 was 1.04, level 4 was 0.75, level 5 was 0.67 of the level 1 tank.
  - So on the map, only levels 4 and 5 had shrunk. Levels 2 and 3 already matched level 1. The shrinking you saw was in the full-size source pictures, which are not drawn at the same scale in the game.
- Level 1: unchanged.
- Levels 2 and 3: not redone. Their vehicles are already level 1's size on the map. Level 3 keeps its four storeys and three tanks.
- Level 4: the same design; the three tanks and the troop carrier made bigger. Now 1.05 and 0.99 of the level 1 tank. It took three small edits: the first grew only the two front tanks, the third grew the middle tank, which now stands at the entrance with its gun under the canopy.
- Level 5: made from the new level 4, same footprint: no extra wings. Low concrete barriers close along the walls (no tall rows in front), a large plain flag on a taller pole, a radar dome and a roof helipad. Vehicles the same as level 4.
- Map size: level 5's size factor 1.03 -> 0.99, so its tanks stay level 1 size. The building still grows at every level: widths 1.00, 1.05, 1.12, 1.20, 1.29 of level 1 (before: 1.19 and 1.27 for levels 4 and 5). Levels 1-4 factors unchanged.
- Cut-outs: bn-fac-4 and bn-fac-5 cut again. The old level 5's hand marks were removed. New marks: the radar dome is kept solid, and the flag's lone shadow at the picture's edge is faded out. BNMETA, bn-meta.json and BNFOOT changed for bn-fac-4 and bn-fac-5 only.

## Gemini spend
About $0.20, at most $0.30. Actual: $0.145 (4 half-price pictures with their checks).

## Flagged pictures (the check only flags; nothing was redone because of it)
- Level 4 first edit (4b): PASS. Not used: only the front tanks grew.
- Level 4 second edit (4c): FLAG, "the middle tank and carrier unchanged". That is wrong: they grew 1.16 and 1.14 times, still too small. Not used.
- Level 4 final (4d, in the game): FLAG, "the middle tank's gun overlaps the entrance canopy". True, it is parked under the canopy. At map size it reads as a tank at the door.
- Level 5 (5b, in the game): FLAG, "a flag on the roof". The plain flag is what you asked for.

## Checks
- Golden check: GOLDEN same.
- Lint: OK.
- bld-zoom: passes. bld-land: passes (2563 pictures of 714 cities on land, 349 Naval Yards on water).
- bldangled: fails, the same way on the old commit (e696947): HQ, Naval Yard and Recruiting Office points and some ports. No failure is about the Army Base, so it is not from this change.

## Open questions
1. Levels 2 and 3 were not redrawn, because on the map their vehicles already match level 1. OK to keep them? Suggested: yes. If you want them redrawn so the full-size source pictures also show bigger tanks, that is about $0.06 more.
2. Level 5's low barriers are along the sides and corners. The front is taken by the tanks and sandbags. Is that close enough to "low and close around the building"? Suggested: yes. A fuller ring along the front would be one more edit, about $0.05.
3. Level 4's middle tank is parked at the entrance with its gun under the canopy. Keep it? Suggested: keep (it is hard to see at map size).
4. The level 5 flag is now large and tall. Is it the right size? Suggested: keep. If you want it a bit smaller, that is one edit, about $0.05.
5. OK to merge the Army Base levels into the game? Suggested: yes, after your OK of these sheets.
