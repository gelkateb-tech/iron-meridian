# All buildings, step 1: level 1 of every building (branch art-buildings-1)

Waiting for your OK before step 2.

## What was made

- **19 new level 1 pictures**, all in the look of the Army Base level 1 you picked ("B, mirrored"). It is the style anchor and is shown beside them on the contact sheet.
  - **City:** Airbase, Arms Industry, Recruiting Office, Bunker (the map view), Missile Silo, Hospital, Naval Yard (pier to the lower right), and the same Naval Yard turned (pier to the upper right).
  - **HQs for the 7 regions:** western Europe, eastern Europe, Middle East, Africa, South Asia, East Asia, Latin America.
  - **Province (the plainer style):** Bunker, Field Hospital, Local Industry, Mercenary Outpost.
- **One chunky building per picture.** No fences, lawns or ground patch. Each has its own signature detail: hangar and jet, chimney, recruit queue, gun slits, silo lid, red-cross roof, dock crane, and the HQ flagpoles.
- **Cut out and put into the game, on this branch only:**
  - On the map, level 1 of Airbase, Arms Industry, Recruiting Office, Bunker, Missile Silo and Naval Yard now uses the new pictures, and so do all 7 HQs.
  - The build-menu cards for level 1 show the same new pictures.
  - **Bunker exception:** its card still shows the cutaway, as you asked.
  - **Levels 2 to 5** keep today's pictures.
  - **Naval Yard:** on left-hand coasts the game mirrors the picture, as before. On coasts that face up the map, the turned picture is used.
    - When I placed a yard at each of the 67 cities on a coast that faces up the map, 15 used the turned picture. The others keep the normal one, because the turned one did not fit the water better there.
    - Example: before/after-bremen-turnedyard-desk-close-day.jpg.
  - **HQ flags:** each HQ flies its nation's flag on every pole. Three HQs have 10 poles (two rows of 5); the other four have 8.
- **Old card scenes dropped** for level 1 of the Airbase, Arms Industry, Missile Silo and Naval Yard, because the new pictures replace them. The Recruiting Office scene stays, because all its levels fall back to it. The Bunker scenes stay too.
- **Vehicle sizes:** level 1 sizes are set so each picture's truck or jeep looks about as long on the map as the Army Base tank.
  - Airbase 0.95 (was 0.8). Naval Yard 0.95 (was 0.8). Bunker 0.8 (was 0.74). Arms Industry 0.66 (was 0.8).
  - Recruiting Office 0.66 and Missile Silo 0.8 are unchanged. The HQ stays 1.08, still the biggest.
  - **The rule step 2 will use:** a picture's size = 0.175 ÷ (its vehicle's length as a share of the picture's long side). Here 0.175 is the Army Base tank: 0.23 of its picture times its size of 0.76. Sizes are kept between 0.66 and 0.95 so no building gets tiny or outgrows the HQ.
- **Not in the game yet (files only):** the Hospital and the 4 province pictures. These buildings are not on master's map yet.

## Gemini spend

| | |
|---|---|
| Estimate | about $0.86 |
| Cap | at most $1.20 |
| Actual | **$0.78** (19 pictures and 19 checks, one try each, nothing redone) |
| Tool log total | 3,061 calls, about $65.99 |
| Balance before today | about $12.15 (your figure) |
| Balance after this job | about $11.37 |
| Balance after the Army Base redo too (about $0.20) | **about $11.17** |

## Flagged pictures (shown as they are, not redone)

The Gemini check only flags; nothing was redone.

1. **Airbase:** the jet looks too much like a real F-16. The tile is not filled.
2. **Recruiting Office:** 3 recruits in the queue, not 4. The tile is not filled.
3. **Hospital:** extra soldiers and boxes by the door. The tile is not filled.
4. **Naval Yard:** small soldier figures on the quay.
5. **HQ western Europe:** the check says the light comes from the lower left. By eye it matches the others.
6. **HQ Middle East:** the flagpoles stand either side of the door, not in two rows at the lower left.
7. **HQ Africa:** two people at the steps.
8. **The 4 province pictures** (Bunker, Field Hospital, Local Industry, Mercenary Outpost): drawn from the city buildings' corner view, not the flatter city-block camera I asked for. Their tiles are not filled.

Cut-out notes:
- A thin pale edge is left on the Airbase, Local Industry, turned Naval Yard and Field Hospital cut-outs. You only see it on the zoomed-in contact sheet.
- The Hospital, Bunker and Latin America HQ needed hand-drawn keep outlines. They are clean now.

## Do the construction pictures clash?

See construction-sheet.jpg and the after-...-cons-... map pictures.

- **The style does not clash.** Site, scaffolding, frame and crane share the new buildings' camera angle, top-left light and realistic finish.
- **The shapes do clash a little.** The scaffolding and frame are a 4-storey block. The new Bunker, Missile Silo, Naval Yard and Airbase are low and wide, so for those the building going up looks taller than the building that appears.
- The crane behind an upgrade looks fine for all of them.
- This is not a must-fix. A lower, wider frame for the low buildings could come later.

## Check results

- **Golden check:** GOLDEN same.
- **Building size and zoom (bld-zoom):** passed.
- **Buildings on land, yards on water (bld-land):** passed, 349 Naval Yards on the water.
- **HQ move after a capture (hq-hop):** passed.
- **Building placement (bldangled):** fails, but it fails on master too, with the same two kinds of failure.
  - Building points shift between zoom steps, and 4 Naval Yards (Kolkata, Hamburg, Mumbai, Istanbul) miss the water this test wants.
  - Master has 49 failures, this branch has 55.
  - The 6 extra are more "point moved between zooms" lines from the bigger Naval Yard.
  - The size rule (no building bigger than the HQ) passes: the biggest other building is 1.06.
- **HQ flags (hqflags):** I updated it to accept 8 or 10 poles. It still fails on the flag fade at close zoom, and it fails on master too.
  - 40 of 68 HQs pass here; 46 pass on master.
  - The flags are drawn, but slightly faded at the test's zoom.
  - This test is not part of the full checks.
- **Full checks (tools/checks.sh):** 20 of 23 passed on the first run. The other three:
  - **anchor** fails. This is the known failure.
  - **controls** failed once, then passed on a rerun. It is a known flaky check.
  - **patrol-loop** failed on all three runs, each time on different air-patrol timing checks (a loop's size, a jet tap). It is on the known flaky list, and nothing in this job touches aircraft.
  - The old save loads (natold passed).
  - Golden, build, balance and economy all passed.

## Open questions (with my suggested answers)

1. **Province camera.** The 4 province pictures came out in the corner view, like the city buildings, not the flatter city-block camera. Keep or redo? *Suggest: keep them.* They match the city buildings and the Army Base. A redo would cost about $0.20.
2. **Airbase jet.** It looks like a real F-16. *Suggest: redo the Airbase once (about $0.05),* asking for a generic twin-tail jet.
3. **10 flagpoles on three HQs** (western Europe, Africa, East Asia), 8 on the others. *Suggest: keep.* The game flies a flag on every pole either way.
4. **Middle East HQ poles** stand either side of the door. *Suggest: keep.* It reads as a palace forecourt.
5. **Red crosses** on the Hospital and Field Hospital. Our rule says no logos or emblems. *Suggest: allow the red cross for medical buildings only.* It is the clearest sign of what they are.
6. **Bunker card.** The card shows the cutaway, as you asked on 3 Dec, and the map shows the new surface view. *Suggest: keep.*
7. **Army Base on this branch** is still master's level 1 picture. The new one comes with the Army Base redo branch. *Suggest: merge the Army Base redo first.* This branch then only needs its picture table regenerated.
8. **Merge order.** This branch and the Army Base branch both change the embedded picture table in index.html. *Suggest: merge the Army Base branch first, then rebuild this branch's table with the cut-out tool* (a small job, no new pictures).
9. **Levels 2 to 5 for now.** The Airbase and Naval Yard level 1 are now drawn a little bigger than their old level 2 (0.95 against 0.865), and the Arms Industry jumps from 0.66 to 0.865. *Suggest: fine for now.* Step 2 replaces those levels with grown pictures and a size table that keeps vehicles steady.
10. **Pale edge on 4 cut-outs.** *Suggest: leave it.* It cannot be seen on the map.

## What step 2 will make (after your OK)

- **42 pictures, about $1.89:** levels 2 to 5 of the city buildings and the province buildings, grown from these level 1 pictures the same way as the Army Base.
- **Vehicle sizes:** each level keeps the same trucks and jeeps at the same size on the map, using the size rule above, set from the start.
- **New size table:** a per-level size table replaces today's growth numbers.
- **Turned Naval Yard:** gets its own levels 2 to 5.

## Pictures in this folder (all at 2x)

- **contact-sheet-level1.jpg:** the 19 new pictures and the Army Base anchor on neutral grey, with names and the Gemini check result.
- **construction-sheet.jpg:** each new city building next to the site, scaffolding and frame pictures, and with the crane behind it.
- **before-/after-ankara-{desk,phone}-{close,play}-{day,night}.jpg:** Ankara with level 1 of every building.
  - Before = master.
  - On the phone, pair-...jpg shows before and after side by side.
- **before-/after-izmir-...jpg:** the Izmir Naval Yard.
- **before-/after-bremen-turnedyard-desk-close-day.jpg:** a coast that faces up the map, with the turned Naval Yard.
- **after-ankara-{desk,phone}-cons-{site,site1,site3,crane}.jpg:** the construction pictures on the map. They are after only, because the construction pictures themselves did not change.
- **NOTES.md:** one line per picture.

Branch art-buildings-1, commit b6bc1d3, pushed.
