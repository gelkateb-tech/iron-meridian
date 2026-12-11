# Tripo test: report (4-5 December 2026)

Branch `tripo-test`. Nothing is merged. The game only changes with `?tripo=1` in the address; without it, it is today's game.

(10 December: merged into the game as its default units; `?tripo=0` shows the earlier units. The sheets are now in `assets/units-tri/`. The review pictures and clips named below (`show/shots*`, `clips*`, `strips`, `sheets*`, `contact-sheet.jpg`, `side-by-side.jpg`) stay on branch `tripo-test` only.)


## In short

- Tripo made a **tank** (from our Europe tank picture) and **one soldier** (from our Europe soldier picture). Tripo rigged the soldier and gave him a **walk** and a **fire** animation.
- I rendered them with the map's camera and light, at map size, with a clear background: tank driving, turning (16 directions) and firing; soldiers walking and firing.
- Infantry is the one soldier drawn **3 times** in a loose group, out of step, recoloured for the **5 doctrines**.
- With `?tripo=1` the player's tanks and rifle squads use these pictures in the game. Shots and clips at Ankara, desktop and phone, next to today's units.
- **Credits: 500 at start, 165 spent, 335 left.** That is inside your 170 cap. 60 of the 165 were wasted by my mistake (see below).

## Credits

| Step | Tripo task | Credits | Balance after |
|---|---|---|---|
| Start | | | 500 |
| Tank, first try | image to 3D | 30 (wasted) | |
| Tank, automatic retry | image to 3D | 30 (wasted) | 440 |
| Soldier model | image to 3D | 30 | 410 |
| Can he be rigged? | rig check | 0 | 410 |
| Soldier skeleton | rig | 25 | 385 |
| Walk | animation | 10 | 375 |
| Fire | animation | 10 | 365 |
| Tank (kept) | image to 3D | 30 | 335 |
| **Total** | | **165** | **335 left** |

The wasted 60: the first tank finished, but my script could not download it. Then it made a second tank before it saved either task's id. Tripo has no way to list old tasks, so neither could be found again. The script is fixed: it saves each task id at once, picks a task up again instead of paying twice, and a failed download never makes a new task. The download host also had to be allowed in this environment's network (done, with your approval).

## What was made (files)

All under `tripo-out/`:

- `show/contact-sheet.jpg`: every strip on one page, at both map sizes (the smaller one also 2x).
- `show/side-by-side.jpg`: close-ups from the game: today's tank and squad next to the Tripo ones, moving and firing.
- `show/strips/`: 26 looping strips. Each one is an animated WebP with a clear background plus a `-sheet.webp` (the frames side by side):
  - `tank-drive-*`, `tank-turn-*` (16 directions), `tank-fire-*`
  - `soldiers-walk-<doctrine>-*`, `soldiers-fire-<doctrine>-*` for china, east, europe, export, nato
  - `-near` is the size when models first appear on the map; `-close` is the closest zoom.
- `show/shots/`: 14 game shots at Ankara (desktop 1440x900 and phone 390x844, both at 2x): play zoom, near zoom and close zoom; standing, moving and firing.
- `show/clips/ankara-desk-close.mp4` (10 s, 1.1 MB) and `ankara-phone-close.mp4` (0.2 MB): the units moving, the tank turning once round, then all firing.
- `show/game/` (since 10 December: `assets/units-tri/`, the game's own units): the in-game picture sheets (`tri-tank`, `tri-sol-<doctrine>`, each in two sizes) and `tri.js`, their table.
- `show/doctrine-colors.json`: the uniform colours I sampled from our 5 soldier pictures.
- `models/`: the 3D models as GLB files, made lighter for git (1024 px textures, a quarter of the triangles): `tank-europe.glb` 2.0 MB, `soldier-walk.glb` 3.7 MB, `soldier-fire.glb` 3.8 MB. The full Tripo downloads (13-17 MB each) are not in git.
- `tripo-log.json`: every task, its expected cost and the balance after. No key and no download links.

Tools (in `tools/`): `tripo.js` (the Tripo steps, with the credit cap), `tripo-render.html` + `tripo-render.js` + `tripo-serve.js` (renders the frames with three.js r128, the same version as the game), `tripo-pack.py` (strips, sheets, contact sheet), `tripo-colors.py` (doctrine colours), `tripo-shots.js` (game shots and clips).

## Sizes on the map

The models only appear from about view scale 11.5 (a hex about 122 px wide). At normal play zoom (scale 5) the map shows counters, not models, so the Tripo pictures are not seen there. That is the same as today's units.

| | Near (scale 12) | Close (scale 20, closest) |
|---|---|---|
| Tank, px per metre (screen pixels, 2x) | 10.3 | 17.1 |
| Tank length on screen | about 100 px | about 168 px |
| Soldier, px per metre | 23.5 | 39.2 |
| Soldier height on screen | about 42 px | about 71 px |
| Strip frame size, tank | 96 x 82 px | 160 x 136 px |
| Strip frame size, squad | 69 x 72 px | 115 x 120 px |

## How it looks: honest notes

Good:
- **The tank reads well.** It sits at the same angle as the city buildings and is lit from the top left like them. Next to today's flat top-down tank picture it looks like it belongs in the town.
- **The tank turns smoothly** through 16 directions. Firing shows a recoil and a muzzle flash.
- **The squad reads as three men**, not a blob, and they do not move in step.
- **The soldiers walk and kneel to fire in place** (I removed Tripo's forward travel from the clips, so the group stays on its spot).
- **Speed is about the same**: drawing a frame took 34.4 ms with the Tripo pictures and 31.4 ms without on desktop, and 18.7 vs 17.9 ms on the phone size. This is headless, without a graphics card. A real phone will be slower in both cases, but the gap stays small: the pictures are drawn the same way as today's 3D units.

Not so good:
- **Tripo said the soldier could not be rigged** (the rig check said no), but the rig worked anyway. The rifle is part of his body. When he walks it swings down like a stick; when he fires he holds it close to his face. At 40-70 px tall this is hard to see, but it is visible in the 2x strips.
- **The fire animation is generic.** Tripo's "shoot" starts standing, then kneels. I loop only the kneeling, aiming part and add a small flash at the hand. It reads as "firing" mainly because of the flash.
- **The 5 doctrine colours are close to each other.** Our 5 soldier pictures have similar muted uniforms. I pushed the differences 1.8x, and they are still hard to tell apart at near zoom. They are clearer at close zoom. The flag tag still tells the side.
- **The tank is plain grey**, like its source picture: no camouflage. I darkened it slightly to match the picture's tone under the map's bright sun.
- **Faces**: Tripo faces are soft, but at map size a face is 1-2 px, so it does not matter.
- **Mesh quality**: the tank is clean (wheels, tracks, turret, hatch). The soldier's hands and rifle are a bit melted together. Both are single meshes, so a turret cannot turn by itself.
- **Picture sizes**: each in-game sheet is about 0.5 MB (small level) + 0.85 MB (big level). The tank and one doctrine's squad together are about 2.7 MB. All 5 doctrines are 8 MB. That is fine for a test, but too much for every unit type and doctrine. A real build would need fewer frames or smaller sheets.
- **Phone close zoom**: on the narrow screen only the Tripo tank and NATO squad fit next to Ankara. Today's units are at the edge. The near-zoom phone shot shows both.

## Checks

- Golden check (`bash tools/mkpage.sh && node tools/split-golden.js 10 12345`): **GOLDEN same**, errors none.
- `rules/*.js`: unchanged.
- Old saves: no save code changed. The old-save test `mkt-oldsave` passes (ALL OK).
- Off by default: without `?tripo=1` the new code never runs. `units3d.js` has one new function (`mapAdd`) and reads a column count from the sheet (default 4, as before).
- The key is not in any file, commit, log or picture.

## Cost plan for the whole roster

The roster has 24 unit types. 3 of them are on foot: infantry, paratroopers (they use the infantry pictures) and special forces. That makes **2 soldiers**, rigged and animated once each, then repainted for the 5 doctrines for free. The other **21 types are vehicles, aircraft and ships**: one model per doctrine = **105 models**. Vehicles need no rig: driving, turning, firing and flashes are done in our renderer.

Prices (normal ones measured in this test; HD from Tripo's published add-ons, please check before a run):

| Item | Normal | HD (detailed texture +10, detailed geometry +20) |
|---|---|---|
| One vehicle model | 30 | 60 |
| One soldier (model + rig 25 + walk 10 + fire 10) | 75 | 105 |
| 2 soldiers | 150 | 210 |
| 105 vehicle models | 3,150 | 6,300 |
| **Total** | **3,300** | **6,510** |
| With 10% for failed tries | about 3,630 | about 7,160 |

Optional extras, not in the totals: the map-only vehicles (truck, light 4x4, landing ship) would add 3 types x 5 = 15 models (450 normal, 900 HD). Resellers quote about $1 per 100 credits, so roughly $36 normal and $72 HD. Tripo's own plans may differ.

## Open questions (with my suggested answers)

1. **Keep the Tripo tank style?** Suggested: yes for vehicles. It fits the city buildings better than the top-down pictures.
2. **Keep the Tripo soldiers?** Suggested: yes, but make the soldier again from a picture with the **rifle held away from the body** (or slung) before rigging. Then the rifle cannot bend with the arm. That costs 75 credits.
3. **Doctrine colours are too close.** Suggested: give each doctrine one clear base colour (for example China green, East brown, Europe grey, Export sand, NATO tan) instead of sampling our pictures. Recolouring is free.
4. **Normal or HD?** Suggested: normal. At 40-170 px on screen the HD detail does not show. Use HD only for big ships and bombers if they look soft.
5. **Tank camouflage:** grey like the picture, or a camouflage per doctrine? Suggested: camouflage per doctrine, painted on our side for free, like the soldiers.
6. **Turrets and rotors:** Tripo makes one solid piece, so a turret cannot turn by itself and helicopter rotors cannot spin. Suggested: accept a fixed turret; for helicopters, add a drawn rotor blur on our side.
7. **Picture memory:** all units x 5 doctrines this way would be large. Suggested: fewer frames (8 directions for soldiers, 2 firing frames), and load only the doctrines in play.
8. **Next step:** Suggested: one more small test (about 140 credits) with the improved soldier (question 2) and one aircraft and one ship. Then decide on the full roster.

Nothing merges without your OK. The unit and mercenary picture redos stay on hold.
