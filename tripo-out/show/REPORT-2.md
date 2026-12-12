# Tripo test, round 2 (Step 1c): report (9 December 2026)

Branch `tripo-test`. Nothing is merged. The game only changes with `?tripo=1` in the address; without it, it is today's game.

(10 December: merged into the game as its default units; `?tripo=0` shows the earlier units. The sheets are now in `assets/units-tri/`. The review pictures and clips named below (`show/shots*`, `clips*`, `strips`, `sheets*`, `contact-sheet.jpg`, `side-by-side.jpg`) stay on branch `tripo-test` only.)

Model and effort: Opus, high (Rule 2: the Tripo-to-Blender pipeline is quality-critical).

## In short

- **New this round:** the **fighter** (the Strike Fighter, the plane that patrols) and the **Frigate**, both from our approved Europe pictures, normal quality.
- **Your answers 3, 5 and 6 are applied on our side, free:** one clear base colour per doctrine for the squads; the tank painted in a **camouflage per doctrine**; turrets stay fixed (helicopter rotor blur: nothing to draw yet, no helicopter in this test).
- **The patrolling plane, zoomed out** (your photo near New York): the Tripo fighter reads as a plane, with a thin dark edge when it is small, and its badge always stands above it, never on it.
- **Waiting on your OK of the concept pictures** (sent 20:48): the transport (pick A or B) and a second try at the soldier (about $0.10). The in-game behaviour for the transport is written and waits for its model.
- **Credits: 335 at the start of this round, 60 spent, 275 left.** Gemini: about $0.20 spent, balance about $16.52.

## Credits

| Step | Tripo task | Credits | Balance after |
|---|---|---|---|
| Start of round 2 | | | 335 |
| Fighter (Europe picture) | image to 3D, normal | 30 | 305 |
| Frigate (Europe picture) | image to 3D, normal | 30 | 275 |
| **Round 2 so far** | | **60** | **275 left** |
| Waiting for your OK: soldier again (model 30, rig 25, walk 10, fire 10) and transport (30) | | 105 | would leave 170 |

Fetching the first test's full downloads again by their task ids cost nothing.

## Full-quality originals (your Q7)

Every Tripo download at full size, exactly as Tripo sent it, is on its own branch **`tripo-originals`** (never merged): the first test's tank, soldier, rig, walk and fire, and this round's fighter and frigate, 8 models and 6 Tripo previews (13-18 MB each). The lighter copies the game uses stay in `tripo-out/`. Every animation frame and every doctrine is kept.

## What was made (files)

All under `tripo-out/show/`:

- `game/`: the in-game sheets, each in two sizes: `tri-tank-<doctrine>` (5 camouflages), `tri-sol-<doctrine>` (5 base colours), `tri-jet` (32 headings x level, banking left, banking right), `tri-frig` (16 headings x 2 under way + 4 firing). `tri.js` is their table. 17 MB for all 12 sheets.
- `strips/`: looping strips with a clear background (and `-sheet` versions): every tank camouflage driving, the Europe tank turning and firing, the fighter turning (32 headings) and banking, the frigate turning and firing, the 5 squads walking and firing.
- `contact-sheet.jpg`: every strip on one page.
- `shots2/`: the game at Ankara with `?tripo=1`, desktop (1440 x 900) and phone (390 x 844), both at 2x: ground (play, near and close zoom; standing, moving, firing), sea (the Black Sea coast off Karabük), air (the far zoom of your photo, the play zoom, close in).
- `sheets2/`: the pictures sent to you: doctrines, fighter (zoomed-out crops cut from the shots), frigate, Ankara on desktop and phone.
- `../models/`: lighter copies of the fighter and frigate models (1024 px textures, a quarter of the triangles), like round 1's.
- `clips2/`: `ground-*`, `air-*`, `sea-*` for desktop and phone.
- `doctrine-paint.json`: the base colour and camouflage of each doctrine.

## Your answers, as applied

**3. One clear base colour per doctrine.** China green, East brown, Europe grey, Export sand, NATO tan. Each squad keeps its uniform's own light-and-dark pattern; only the colour is the doctrine's. They now tell apart at the near zoom.

**5. Tank camouflage per doctrine, painted on our side.** The pattern is fixed to the tank itself, so it does not slide as the tank turns. Each doctrine has its own pattern as well as its colour:
- NATO: tan with brown and black soft blotches.
- East: brown with dark olive blotches.
- China: green with a square "pixel" pattern.
- Europe: grey with angular splinter patches.
- Export: sand with a few darker touch-up patches.
Tracks, wheels and the gun bore keep their own dark colour.

**6. Fixed turrets, our own rotor blur.** The tank's turret stays fixed. There is no helicopter in this test, so no rotor yet; it will be drawn on our side when the helicopter is made.

## The fighter

- Rendered with the map's camera and sun like the tank, in 32 headings (it turns all the time on patrol), each level, banking left and banking right. It shows the right bank in a right turn, from its own 3D frames instead of today's squash.
- Size: never smaller than parked and never larger than today's flight picture at its largest: about 35 css px long at your photo's zoom, up to about 115 close in.
- **Zoomed out:** the cause of the "blob" in your photo was two things. Today's flight picture is drawn up to 2.4 times larger than the size its badge is placed from, so the badge sits on the plane; and a pale picture with no edge melts into the land when small. For the Tripo fighter, the badge is placed from the plane's real drawn outline, always above it, and a thin dark edge (1.6 px) shows round the plane when it is small (it fades out by about 110 px long). Its soft shadow falls on the ground below, further away the higher it flies.
- The shots show today's fighter beside it at the same zoom, for comparison. **The same badge fix could also be applied to today's planes in a few lines; tell me if you want that before the Tripo roster.**

## The frigate

- 16 headings, under way (a slow pitch) and firing (the bow gun's flash). The hull below the waterline is cut away: the map's sea is its water, and the game's own wake still shows when it sails.
- Tripo made it darker than its approved picture (dark navy instead of medium blue-grey); I lightened it on our side to match the picture.
- It is the Europe model; in this test every doctrine uses it.

## The transport (waiting for its model)

Written and waiting for the model, behind `?tripo=1`: on the move only the vehicle shows (the 3 men are inside). When it stops or fights, the squad climbs out of the rear door, walks round the near side of the vehicle and stands in front of it, with the vehicle parked behind them; when it moves off they walk back in first (1.6 s each way). It starts working as soon as the transport's sheets exist; it is tested and shown then, in its own clip.

## Checks

- Golden (`bash tools/mkpage.sh && node tools/split-golden.js 10 12345`): **GOLDEN same**, errors none.
- `rules/*.js`: unchanged.
- Old saves: `mkt-oldsave` **ALL OK**. No save code changed.
- Off by default: without `?tripo=1` none of the new code runs.
- No page errors in the shots runs.
- The key is in no file, commit, log or picture.

## Speed

The time to draw a frame at the closest zoom with every ground unit moving, Tripo sheets on and off (headless, software graphics, this machine; a real phone is slower in both columns, but the gap stays small: the pictures are drawn the same way as today's 3D units):

| | Tripo sheets | Today's units |
|---|---|---|
| Desktop | 36.0 ms | 37.7 ms |
| Phone size | 25.8 ms | 27.7 ms |

## Honest notes

- **The soldier is still the first test's soldier**, recoloured. The new one (rifle held away from the body) waits for a concept picture you OK.
- **The frigate model is busier than our picture** (many small parts); at the near zoom it reads as a warship, close in it looks good.
- **Sheet sizes:** about 1.4 MB per unit type and doctrine (both sizes). For the whole roster, see below.
- **This environment has no graphics card:** everything was rendered in software, so speed numbers here are slower than a real device in both columns.

## Full-roster plan and cost

**What the roster needs (normal quality, look 1 per doctrine):**

| Item | Models | Credits |
|---|---|---|
| Vehicles, aircraft and ships: 21 types x 5 doctrines = 105, minus the 3 made (Europe tank, fighter, frigate) | 102 | 3,060 |
| Infantry transport, 5 doctrines, minus the 1 in this test | 4 | 120 |
| Soldiers: Special Forces and Contract Riflemen (rigged, walk, fire: 75 each); Motorized Infantry is the one in this test; Paratroopers and Marines use the infantry soldier, recoloured | 2 | 150 |
| Contract Guards, Air Defence and Drone Team vehicles (the same for every nation) | 3 | 90 |
| **Subtotal** | **111** | **3,420** |
| About 10% for failed tries | | about 340 |
| **Total, normal quality** | | **about 3,760** |
| HD for big ships and bombers, only if they look soft (Carrier, Cruiser, Heavy Bomber, Stealth Bomber, AWACS, Maritime Patrol: 30 models x 30 more) | | up to 900 more |

- After this test finishes (if you OK the soldier and the transport), **170 credits** are left, so the roster needs a top-up of about **3,600 credits** (normal), up to about 4,500 with HD.
- In money: Tripo's own price for credits must be checked on its site before buying. At the rate the first report quoted (about $1 per 100 credits, unverified), that is about $36 (normal), up to about $45.
- **Looks 2 and 3** (the newer generations of every unit) would be another 210 models, about 6,900 credits with failed tries. Suggested: later, only once look 1 is in the game.

**Gemini concept pictures first (your 12:32 rule), before any Tripo credit is spent on them:**
- The Mobile Anti-Air Gun has no approved picture yet: 5 concept pictures, about $0.25.
- The transport for the other 4 doctrines: 4 pictures, about $0.20.
- The two soldiers posed for rigging (rifle away from the body), 5 doctrines each if each doctrine gets its own soldier, else 2: about $0.10 to $0.50.
- Several unit pictures on the branch `unit-art-3` still wait for your decisions (the bomber redesign, the paratroopers' parachute gear, the patrol plane look-alikes). Tripo would model what you approve there.

**Work order (Rule 1):** concept pictures and your OK; then Tripo per unit type, all 5 doctrines at once; then the renders (automatic, about 5-10 minutes per type here); then one in-game check sheet per unit type. Nothing is merged without your OK.

## Memory and download for the whole roster (every frame and every doctrine kept, as you asked in Q7)

- **Download:** about 1.4 MB per unit type and doctrine (both sizes), so about 170 MB for the whole roster (about 120 sheets). The small size alone, which is what the map shows first, is about 65 MB.
- **Phone memory is the real limit, not the download.** A picture sheet takes far more room once the browser unpacks it to draw: the tank's small sheet is 11 MB unpacked, its big one 44 MB. All 120 small sheets unpacked at once would be over 1 GB, too much for a phone.
- **The fix keeps every frame and every doctrine:** the game unpacks only the sheets of the units on screen and lets go of the ones it has not drawn for a while. It already does this for the big sheets today (at most 4 at a time). Nothing is made smaller and no doctrine is left out.
- **The Dev Build host** takes at most 256 MB a version. The roster's 170 MB plus today's files may not fit in one version; to check before the roster goes in (the phone app on Netlify later has no such limit).

## Round 3 (10 December): the owner's answers of 9 December 22:25

- **The fighter, sharper, no outline.** The black outline is gone. The fighter is rendered again at 22 px a metre (enough for a 3x phone's closest zoom), 3x supersampled with sharp texture filtering, and packed as a ladder of 8 sizes (22, 15.5, 11, 7.75, 5.5, 3.9, 2.75, 1.95 px a metre), each lightly sharpened. The game picks the size so the plane is never shrunk below about 70% of a sheet or stretched; before, it was shrunk to about half on the fly (and stretched close in on a 3x phone). Free. Shots: `shots3/` (phone at 3x), and the round-2 version under the same settings for comparison; sheet `sheets3/tripo-r3-fighter-sharp.jpg`.
- **HD fighter cost:** about 60 credits (30 + 10 for HD texture + 20 for HD geometry), from Tripo's add-on prices as noted in the first report. Tripo's web pages cannot be opened from this environment (only its API is allowed), so it is not re-checked; Tripo reports each task's real charge, and the run logs it. Our fighter was made on Tripo's model v2.5 with `geometry_quality: "standard"` (read back from the task, free).
- **Concept pictures** (Gemini, about $0.52; balance about $16.00): the soldier again without today's soldier attached (C: rifle level at arm's length in both hands; D: A-pose, rifle in the right hand), both passed the check; transport B in the other four doctrines' looks; the Mobile Anti-Air Gun in all five. Sheets `sheets3/tripo-r3-soldier.jpg`, `sheets3/tripo-r3-roster-concepts.jpg`.
- Every doctrine keeps its own shape (owner): the four other tanks will be made from each doctrine's own tank picture, with its camouflage on top.

## Round 4 (10 December): the owner's answers of 9 December 23:45

- **HD fighter made:** HD texture and HD geometry (`texture_quality` and `geometry_quality` "detailed", model v2.5). **Tripo charged 40 credits, not the 60 estimated** (read back from the task). Balance 235.
- **The three-way comparison** (sheets4/): the Gemini picture, normal-sharp and HD, at far and play zoom on phone (3x) and desktop, plus close zoom on desktop and a studio view at the Gemini picture's own angle. At far and play zoom the three are close; HD is slightly crisper close in (panel lines, cockpit).
- **Tone matched to the picture:** the fighter rendered about 40% paler than its approved picture under the map's sun; it is darkened on our side (tint 0.5), as the frigate was lightened.
- **The sharp method for every model:** `tools/tripo-pack.py` LADDERS makes the size ladder for any model; the game reads it from the sheet table (`ladder` in tri.js, `tripoRung` / `tripoFig` in index.html). The frigate now uses it too (re-rendered 3x supersampled).
- **Concept redos** (about $0.16; Gemini balance about $15.84): China's transport (a tall box, clearly not East's), NATO's transport (door shut), NATO's and Europe's anti-air guns (twin cannons raised at the sky, radars). All passed the check.
- **Totals for the owner's pick:** next batch (transport B, soldier C, four tanks) 225 normal / 285 HD; with the frigate remade in HD 325. Full roster about 3,760 normal / about 4,980 HD.

## Round 5 (10 December): the HD batch (owner, 10 December 01:41)

The owner: "HD for every Tripo model from now on." Tripo's balance after the owner's $20 top-up, read back from Tripo before starting: **2,235 credits**.

| Order | Model (all HD) | Tripo tasks | Credits (Tripo's own figure) | Balance after |
|---|---|---|---|---|
| 1 | Soldier C | model 40, rig check 0, skeleton 25, walk 10, fire 10 | 85 | 2,150 |
| 2 | Transport B (Europe) | model | 40 | 2,110 |
| 3 | NATO tank | model | 40 | 2,070 |
| 3 | East tank | model | 40 | 2,030 |
| 3 | China tank | model | 40 | 1,990 |
| 3 | Export tank | model | 40 | 1,950 |
| 4 | Frigate | model | 40 | 1,910 |
| | **Batch** | | **325** | **1,910** |

- Each tank from its own doctrine's tank picture (five different shapes), with its doctrine's camouflage on top. Tripo laid three of them (NATO, East, China) and the HD frigate along another axis; they are turned a quarter in the renderer so the gun or bow leads (the first frigate shots showed it sideways, with the game's foam ring round its real heading; fixed and re-shot).
- The Europe tank is still round 1's normal-quality model (the owner's batch named the other four); an HD Europe tank would be 40 credits.
- Tone matched to each model's own picture: the transport darkened (0.5) to its picture; the HD frigate keeps the approved frigate's tone; the tanks wear their doctrine camouflage; the HD fighter as in round 4.
- The HD fighter is now our fighter (`tri-jet`). Every model is rendered 3x supersampled and packed on the sharp ladder.
- The squad is the new soldier (rifle held level in both hands), recoloured per doctrine. Tripo's rig check said "not riggable" again, and the rig worked again.
- The transport: only the Europe one exists in this batch, so every doctrine's squad rides in it for now.

- In game (sheets5/, shots5/, clips5/): the squad riding, climbing out, standing in front of its parked transport and firing; the five tanks round Ankara; the HD frigate. Desktop and phone (3x). No page errors.
- Speed (headless, software graphics, a busy machine): desktop 88.9 ms a frame with the Tripo sheets vs 101.1 without; phone size 30.9 vs 34.5.
- Checks: golden same; rules unchanged.

## Round 6 (10 December): the Europe tank in HD, and the full-roster plan (owner, 10 December 04:55)

- The Europe tank remade in HD from its own picture: 40 credits (Tripo's own figure), balance **1,870**. Tripo laid it along the other axis like three of the others; turned a quarter in the renderer. All five tanks are now HD (sheets6/tripo-r6-five-tanks.jpg).
- The full-roster plan in HD: tripo-out/show/ROSTER-HD-PLAN.md (sheets6/tripo-r6-roster-plan.jpg). The owner OK'd it at 05:55, Paratroopers and Marines as their own models included.

## Round 7 (10 December): the HD roster, the units with OK'd pictures (owner, 05:55, 10:59 and 11:02)

The owner OK'd the full HD roster at 05:55, then at 10:59: "no top-up tonight. Use the current balance (about 1,870 credits). Read it back before you start, and never go past it. When it runs low, stop and tell me." Balance read back before starting: **1,870**. Spending stopped at **30**.

| Batch | Models (all HD, each doctrine from its own picture) | Credits (Tripo's own figure, 40 each) |
|---|---|---|
| 1 | Infantry Fighting Vehicle, Mobile Artillery, Rocket Artillery, Mobile SAM: five doctrines each (20) | 800 |
| 2 | Strike Fighter (NATO, East, China, Export; Europe's is round 5's), Air Superiority Fighter x5, Attack Helicopter x5, Frigate (NATO, East, China, Export; Europe's is round 5's), Attack Submarine x5, Contract Guards, Contract Air Defence, Contract Drone Team (26) | 1,040 |
| | **46 models** | **1,840** (1,870 to 30) |

Waiting for tomorrow's top-up (OK'd pictures): Cruiser, Aircraft Carrier, Recon UAV, Strike Drone, Swarm Drones (25 models, 1,000). Waiting for the owner's picture decisions: transports, anti-air guns, the unit-art-3 types, the four soldiers.

How each model was fitted (tripo-out/r7-fit.json, every one looked at by eye beside its picture):
- **Turned:** Tripo laid 21 of the 46 along another axis; each turned a quarter or a half so its gun, nose or bow leads.
- **Tone:** aircraft, ships and contract vehicles keep their picture's own paint, darkened or lifted to the picture's tone under the map's sun (tools/tripo-tone.py, calibrated on round 5's two tints set by eye). Ground vehicles wear their doctrine's camouflage, as the tanks do.
- **Muzzle flash:** at the gun's muzzle, checked by eye on every gun vehicle (a short turret cannon behind the bow is found above the bow). The rocket launcher, SAM and the contract vehicles fire with a small rock and no flash (their launchers and the Guards' sideways roof gun have no forward muzzle); the game draws their shots.
- **Helicopters:** Tripo's still rotor blades are taken out of the model and a translucent spinning-rotor disc is drawn in their place, banking with the helicopter.
- **Submarines:** ride deep (40% of the hull under water); the Export one 30%, so its hull reads as one boat.
- **Contract Air Defence:** its two-man missile team is part of the model, as in its picture, so they ride along beside the jeep when it drives.

In game (behind ?tripo=1 only): every type with its doctrine's sheet (tri-<type>-<doctrine>) is drawn from it; fighters, air superiority fighters and helicopters fly with theirs (never used parked: those sheets have no ground shadow). Shots and clips: shots7/, clips7/ (each type's five doctrines next to today's, desktop and phone 3x).

Sheets: 412 files, 209 MB for every Tripo model so far (8 files a model, about 1 to 4.3 MB a model).

Originals: the 46 HD models and their full-size renders are on tripo-originals.

Round 7 status (2026-12-10 16:30 UTC): all 46 models in game behind ?tripo=1; every type's shots and clips in shots7/ and clips7/ (desktop and phone). Balance 30, spending stopped until the owner's top-up. Clean speed run (idle machine, middle of 5): Tripo at or under today's on every type, except the contract vehicles on desktop at 59.8 against 57.4 ms (inside the run-to-run spread). Owner reply and morning list: shots messages/2026-12-10/15-24-reply-tripo.md and 16-28-reply-tripo.md. Open for the owner: top-up, soldier poses, picture sheet rows, and the 18 look-alikes in OK'd pictures.

Part B (owner 2026-12-10 16:48), status 22:45 UTC. Standing rule C, word for word: "When you don't know what I want on anything I'd see or feel in the game (looks, sizes, what shows on the map, how something plays), don't pick it yourself. Put the question on my list, park that item, and keep going with other queued work that's already decided. Never stop working because of a question, and never guess either." "Nothing merges to master without my OK."
- B1 (2026-12-11 11:45 UTC): done. Top-up read at 3,230; the 25 models (Cruiser, Aircraft Carrier, Recon UAV, Strike Drone, Swarm Drones, five doctrines each) built HD, rendered, packed and in the game on tripo-test; balance 2,155 after B1 and the Contract Riflemen (1,075 spent). Shots and clips in shots8/ and clips8/ (desktop and phone, 0 page errors); golden same. Originals on tripo-originals. Waits for the owner's look before master.
  Open for the owner: the Swarm Drones show as one quadcopter (as in its OK'd picture), not a group; and the drone sizes on the map.
- B2: rigid-gun walk in tools/tripo-render.html (rigidGun); Contract Riflemen pose B steps solb-mrif-* in tools/tripo.js (75 credits), first; the other three after the owner's OK.
- B3: new pictures rd-*/rd2-* (assets/art-src); sheets in sheets8/ and on shots 2026-12-10/tripo-redo/. Nothing built until the owner picks.
- B4: no drawn outlines on any of the 46 built models' pictures (a measurement, then by eye).
- B5: option pictures opt1-sam-*, opt2-mlrs-*; owner picks.

Part C (owner 2026-12-11 16:48 local, 21:48 UTC; saved on shots as messages/2026-12-11/21-48-owner-tripo-answers.md), then "I'm away for hours. Work through your whole queue in order ... Don't merge anything". Status 23:30 UTC, work in progress on tripo-test:
- C1 builds (Tripo, HD): the other three pose-B soldiers (Special Forces, Paratroopers, Marines; 75 each), the four civil ships (Cargo A container, Cargo B general cargo, Tanker A oil, Tanker B gas), the Export SAM from its new picture, and the 34 vehicles and aircraft of redo sheets 01-09 (the new picture for the 39 red, the 10 green as they were; the soldiers' 15 card pictures there get no model). 1,785 credits in all from 2,155.
- C2 swarm: a group of three (the lead and two at 0.62 just clear of it, behind on either side), Tripo sheet only; index.html SWARM3.
- C3 rocket artillery: three new options per doctrine (ra1/ra2/ra3-mlrs-<doctrine>: honeycomb pods, no radar, jacks down), sheet 17; nothing built until the owner picks.
- C4 ships: a bit bigger near the closest zoom (index.html seaK: 1x up to 170 hex px, 1.35x at the closest, the fleet layout keyed on it) and a sharper top rung for every ship (rendered at 1.5x px a metre, full size only; tripo-pack.py SEA_HI).
- C5 ship tag symbol: three options (A long and low side-on, B from above, C side-on on a wave), sheet 16; nothing changes until the owner picks.
- Trade lanes: the four civil ships close in, by the convoys' existing kinds (big: the container ship; mid, small, coaster: the general cargo ship; tanker: the oil or the gas tanker). Parked for the owner: which lanes count as oil and gas routes (the routes carry no goods in the rules), so the tankers keep today's share until then.

Part C status, 2026-12-12 03:45 UTC: all 49 models built (balance 370), rendered (headings checked on each: the anti-air guns, several aircraft, a jammer and the
Marines' rig came out turned and were set in r7-fit.json / tools/tripo-render.js; the Paratroopers' gun found at dark 24) and packed (576 sheets in tri.js, 1,153 files,
621 MB, largest file 4.5 MB). Ships: a new top rung at 1.5x for every ship, with its half sheet (units3d.js loads the half before the full one). Batch 1 sent
(messages/2026-12-12/03-38-reply-tripo.md, pictures 16-23: ship tags, rocket artillery options, swarm, ships before/after, civil ships on the lanes).
Batches 2 (soldiers, transports, anti-air guns, jammers, Export SAM) and 3 (heavy aircraft): shots running into shots9/.
Parked for the owner: ship tag A/B/C; rocket artillery option per doctrine; swarm OK; ships' 1.35x; which routes are oil and gas routes.

Part D, the owner's batch-1 picks (2026-12-12 01:02), status 2026-12-12 09:00 UTC:
- Ship tags: option A for every ship tag (Frigate, Cruiser, Aircraft Carrier and the troop convoy: the carrier symbol; submarines: the attack submarine),
  index.html UICON_SHIP after the generated icon table; sheet 39.
- Rocket artillery: option 3 for all five doctrines, built in HD (mlrs3-<doctrine>-hd, 200 credits; balance 170), East and Europe turned a quarter
  (r7-fit.json), rendered and packed over tri-mlrs-<doctrine>; originals on tripo-originals; sheets 41 (before) and 42 (now).
- Swarm: the two small drones closer (SWARM3_OFF 0.95 -> 0.75 to the side); sheet 40; waits for the owner's OK.
- Ships 1.35x: kept. Trade lanes: the four ships an even random mix on every lane with the Tripo ships on (index.html TRMIX, trCargoKind); sheet 34.
- Card pictures: the 34 redrawn level-1 side views in the card atlases (tools/ulswap.py); sheets 24-26.
- Batches 2 and 3 in the game, old next to new, desktop and phone: sheets 27-33 (soldiers, transports, anti-air guns, jammers, SAMs) and 35-38
  (heavy aircraft). Per-force ground shots leave the patrol wings out (one hid the China force).
- Parked for the owner: the card scenes (redraw to match the new designs?), the heavy aircraft's flying sizes, the swarm's OK.
