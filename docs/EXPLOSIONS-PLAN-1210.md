# Explosions plan (owner point 7, 10 December 2026)

Owner, 10 December 17:10, point 7 (verbatim):
> 7. EXPLOSIONS (Opus, high effort): we haven't started these yet. Start now.
> - First tell me where they stand: the November clips and FX-2 on fx-video (never merged), and the queued item "strike and blast effects per weapon and battle blasts".
> - Then show me a plan with examples: the missile strikes, each warhead looking clearly different (conventional, chemical, nuclear), on each missile type (cruise, ballistic, ICBM); battle blasts when units fight; hits on cities; and how they look on the globe view. Quality first.
> - Show me the examples in the game, on desktop and phone, before you build them all. I pick.

Status: **examples built behind a test switch, waiting for the owner's pick.** Nothing changes in the game by default. Branch `fx-blasts-1210`.

**11 December: the owner answered (docs/EXPLOSIONS-EXAMPLES-1211.md, round 2): code-built shapes with Blender-rendered textures, no arrival
streaks, every chemical missile an airburst with bomblets, battle blasts by unit kind, city hits a later job. The round 2 examples replace
these under the same switch.**

## 1. Where things stand

### fx-video (14 November, never merged, about 540 commits behind master)
- **What it holds:** three explosion clips made with Gemini's video model (cruise, conventional, nuclear; 5 s, 720p, 2.7 to 3.8 MB mp4 each in `assets/art-src/`). The chemical clip was refused by the service twice (not billed). The clips were cut into sprite sheets for the map: black keyed out by brightness, 176 to 192 px frames, 24 to 32 frames played at about 5 to 6 frames a second and cross-faded (`assets/art/fxv-*.webp`, 385 to 562 KB each, 1.47 MB and 4 files with the JSON).
- **How they look:** seen from straight above, round and symmetric: a white flash, a fireball, smoke that turns thin and see-through (the brightness key makes all smoke translucent grey). The "nuclear" clip is a big fireball with a white shock ring; it has **no mushroom cloud**. All three are turned at random so they do not look stamped.
- **Code on it:** `FXV` in fx.js (the clips on the map), a longer crater fade, a developer "Preview blast" row on the silo panel (`MSLWH`), chemical shown as a small conventional burst over the drawn gas, `tools/gen-video.py`. `.test/rec-gameplay.js` is described in BUILD.md but was never committed.
- **Reusable today:** `tools/gen-video.py` and the three sheets as files. **Stale:** all of its fx.js and index.html code (fx.js has since been rewritten around the drawn effects, WFX), the preview row (the rules now have real chemical and nuclear missiles), and the FX-2 note (written when the rules had no such weapons).
- **Verdict:** the clips are good as a fireball, but they are flat discs from above, low frame rate, one look per clip, and their smoke cannot be dark. They cannot show the differences the owner asks for (bomblets, gas drifting, a mushroom, a cruise missile coming in flat). Not proposed for the game.

### The queued item "Strike and blast effects per weapon ... and battle blasts, with repairs 1 and 2"
- In docs/QUEUE.md it sits in the **Done** table (twice), and RELEASES.md lists it under "Waiting for public". It **is** what the game shows today: effects drawn in code (WFX in fx.js), one look per weapon, battle blasts in three sizes. It never had per-body looks or a separate chemical cruise look, and no globe.

### What the game shows today (checked in the game: `shots-fx-1210/today/`)
| Event | Today |
|---|---|
| Cruise, conventional | quick orange fireball, sparks, small dark puff, scorch crater, the city burns (flame marker) 30 game hours |
| Ballistic, conventional | white flash, ground ripple, dust ring, bigger fireball, a dark smoke column; crater; city burns 48 h |
| Chemical cruise and chemical ballistic | **the same look**: a small burst, then a pale olive gas sheet, about a province wide, faint at the zoom a game opens at; the hazard outline and hour chip stay for the zone's hours |
| Nuclear cruise and nuclear ballistic | the same look, the cruise one smaller: white flash over the map, shock rings, mushroom cloud, burning ground for 10 game hours |
| ICBM | the look exists (developer button only); there is no ICBM in the rules yet (docs/MISSILES-PLAN2.md section D) |
| How a missile arrives | the missile marker flies its arc on the map; no final fall or low run is drawn: the blast just starts |
| Battles | blasts in three sizes by class (S infantry and drones, M tanks, guns, aircraft, L ships and buildings), battle smoke, a burning wreck when a force is destroyed |
| City hit | the burning-city flame marker by the city's name, with smoke, for the hours above |
| Globe | nothing (missiles and explosions are on the flat map only) |
| Sound | one synthesised "boom" for every strike (no sound files) |

Missiles in the rules today: Cruise, Ballistic, Chemical Cruise, Chemical Ballistic, Nuclear Cruise, Nuclear Ballistic (rules/data.js `MISSILES`). The Nuclear ICBM is planned (its flight HP row is in `MSL_CAR`); a conventional or chemical ICBM is not proposed (docs/MISSILES-PLAN2.md rows 8 and 9).

## 2. The plan: one look per body and warhead

The **body** decides how it arrives; the **warhead** decides what it does. So every one of the seven missiles looks different, and a player can tell at a glance what hit.

| | Conventional | Chemical | Nuclear |
|---|---|---|---|
| **Cruise** (comes in low and flat: a thin white contrail along the ground, a hot point at its head, 0.5 s) | the blast is thrown **forward** along its heading: fireball, sparks and debris ahead, small dark puff, crater | **a spray line**: no real blast; the gas pours out behind it as it crosses the target, a long yellow-green band that spreads and drifts with the wind; a small pop where the missile ends | smaller nuclear: flash, white condensation ring, short mushroom, light fallout |
| **Ballistic** (falls straight down: a white-hot re-entry streak with an orange glow, 0.4 s) | heavy and round: white flash, ground ripple, dust ring, big fireball, tall leaning black smoke column, crater | **airburst and bomblets**: a pale flash high over the target, a dozen bomblets rain out and each pops a rolling yellow-green puff; they join into one low cloud that covers the province and drifts | full nuclear: blinding flash over the map, white condensation dome, two shock fronts (the second over the provinces next door), mushroom cloud, grey-brown fallout drifting downwind, burning ground |
| **ICBM** (nuclear only; a longer, brighter re-entry streak and the ground lit just before it lands, 0.6 s) | (not in the plan) | (not in the plan) | the biggest: whole-screen flash and white page, larger dome, wide shock fronts, tall mushroom that stays longest, heavy fallout, ground burning for hours |

Common rules for all of them:
- **Colours:** conventional orange and black; chemical a vivid acid yellow-green (today's pale olive is hard to see); nuclear white, then brown-grey and pale grey. Each reads on green fields, cities, desert and at night.
- **How long they stay:** conventional smoke 5 to 8 s, crater about 20 s; chemical gas 26 s on screen, then the rules' hazard outline for its hours; nuclear cloud 9 to 16 s, fallout 15 to 20 s, burning ground 10 game hours.
- **Fixed to the map:** every part lives in map units, so it stays on its spot while panning and zooming; zoomed far out it keeps a minimum size so it still reads (as today).
- **Sound:** today one synthesised boom. Plan: three synthesised variants (sharp crack and rumble for conventional, a dull pop and hiss for chemical, a long low roar for nuclear; louder for the ICBM). No sound files.

### Battle blasts by unit kind (instead of three sizes)
| Unit kind | Look |
|---|---|
| Infantry (and other soft units) | quick small dust and earth pops, hardly any fire |
| Artillery and rockets | a shell lands: a tall fountain of earth and a dust skirt |
| Armour and air defence | a fireball, the ammunition going up a moment later, black oily smoke |
| Aircraft and drones | a burst in the air, the wreck falls in flames, a fireball where it lands |
| Ships | today's water plume and fireball (kept) |

They come by the same rules as today (each hour of a battle, by what each side lost and what it fields, at most 6 an hour, 3 on Low or with Battery saver).

### Hits on cities
A conventional missile (or later a bombing raid) that lands in a city sets **several blocks on fire one after another**, each with flickering flames, a glow at night and its own column of black smoke leaning downwind, with scorch marks under them. In the game they would last as long as today's burning-city marker (30 to 72 game hours), thinning as the hours pass; the example plays 40 s.

### The globe (docs/GLOBE-PROPOSAL-1210.md section 5; arcs not built here)
Drawn as camera-facing sprites lying on the globe's surface (rings and gas are squashed by the globe's curve), the same colours as the flat map:
- Conventional: white flash, small fireball, a ring, a short smoke trail.
- Chemical: a small pop, then a bright yellow-green patch that spreads and stays about 10 s.
- Nuclear: a large flash, a white dome and a shock ring racing out, a plume and cap rising off the globe (seen from above near the middle of the globe, from the side near its edge), a red glow left on the ground.

## 3. How it is made

**Drawn in code (recommended), the way today's effects are**, extended: no new files, no Gemini, no Tripo.
- Every part is a pure function of the effect's age, drawn from sprites baked once in code (fire, lit smoke, gas, rings), so a frame costs a few dozen image draws.
- **Files:** 0 new files (the Dev Build's 479 of 500 does not change; `node tools/build.js` on this branch: 454 files, the same as before). fx.js grows by about 25 KB in the test build; the examples are stripped from the public build (checked).
- **Why not pre-rendered sprite sheets:** a sheet is one look from one angle at one frame rate; the gas must drift with the game's wind, the smoke must lean with it, the mushroom must stay on screen close in, the cruise blast must point along its heading, and everything must keep working with the caps and Battery saver. Sheets would add 3 to 7 files (150 to 560 KB each). The fx-video sheets show the limits (flat discs, 5 to 6 frames a second, see-through smoke).
- **Optional extra (decision 6):** a Blender-rendered sprite sequence for the fireball core and the mushroom cap only (rendered here, no cost), laid under the drawn parts, if the owner wants more realism close in: +2 or 3 files.

### Phone and Battery saver
- The same caps as today: at most 6 heavy strike effects and 12 battle blasts at once (3 and 6 on Low; fewer with Battery saver), none started off screen, nothing drawn off screen; Low and Battery saver halve the parts, drop the map ripple, shorten them.
- Measured while recording (a whole map frame with the effect playing, headless Chrome, software rendering, so only a rough guide): desktop 1600 px median 7 to 17 ms a frame, peaks 50 to 120 ms on the first frames of a nuclear blast or a city hit (sprites are baked the first time they are used; they can be baked at load instead); iPhone emulation median 2 to 7 ms, peaks 8 to 21 ms. A real-phone check is part of the build.

## 4. The examples (test build only)

Switch: open the game with `?fxb=1`, or **Developer panel > Explosion examples > New looks on real strikes and battles** (this browser tab only). With it on, real missile hits and battles use the new looks. The same panel has a button for each example at the selected province: the six missiles and the ICBM, City hit, Globe, and the battle blasts by unit kind.

Clips (desktop 1600 px wide and iPhone 14 Pro emulation, each with a contact sheet), not committed, in `shots-fx-1210/` of this job's worktree:
- `new/new-{desktop,phone}-bm-conventional`, `-bm-chemical`, `-bm-nuclear`: the three warheads on a ballistic missile at Dresden.
- `new/...-cm-row`: cruise: conventional, chemical, nuclear side by side.
- `new/...-icbm`: the ICBM.
- `new/...-play-zoom-row`: cruise, chemical ballistic, nuclear ballistic at the zoom a game opens at.
- `new/...-battle`, `new/...-city-hit`, `new/...-globe`.
- `today/today-desktop-*`: the same strikes as the game draws them today, for comparison.

Recorder: `node .test/fx-blasts-rec.js .test/page.html <out dir> [desktop|phone|both] [--fxb 0|1] [--only a,b]` (frame by frame on a virtual clock, 30 fps).

## 5. Order of work after the pick

1. The owner picks (section 6). Model: the build is Opus, high effort (look work across fx.js and index.html); the checks and clips can be Sonnet, medium.
2. Fold the picked looks into the normal path (no switch), the chemical cruise and ballistic split in `fxMissile`, battle blasts by unit kind, city blocks burning for the marker's hours, the three boom variants.
3. Real-phone check, Battery saver, Low, night, zoom from globe to close-in; golden unchanged (display only).
4. The globe part waits for the globe job (docs/GLOBE-PROPOSAL-1210.md), which draws the arcs; it reuses these looks.

## 6. Decisions for the owner (my default in brackets)

1. The direction: drawn in code, one look per body and warhead as in the examples, or the fx-video clips. [Drawn in code, as in the examples]
2. Chemical colour: vivid acid yellow-green as in the examples, or today's pale olive. [Vivid yellow-green]
3. Chemical cruise as a spray line along its path, and chemical ballistic as an airburst with bomblets. [Yes, both]
4. The arrival streaks (cruise low contrail, ballistic and ICBM falling streak) just before impact. [Yes]
5. Nuclear: add the white condensation dome and the drifting fallout. [Yes]
6. A Blender-rendered fireball and mushroom cap under the drawn parts for more realism close in (+2 or 3 files, no cost). [No for now; the drawn ones first, look again after the build]
7. Battle blasts by unit kind (infantry dust, artillery earth fountains, armour fireballs, aircraft falling, ships as today) instead of three sizes. [Yes]
8. City hits: several blocks burning with their own smoke columns for the burning hours. [Yes]
9. Globe: the look in the mock-up (flash, ring, rising plume, gas patch) when the globe job is built. [Yes]
10. Three synthesised boom sounds (conventional, chemical, nuclear). [Yes]
11. fx-video: close the branch (keep `tools/gen-video.py` only if wanted later). [Close it; nothing from it is used]
