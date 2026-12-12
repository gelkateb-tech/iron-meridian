# Explosion examples, round 2 (job fx-examples-1211)

Owner, 11 December 02:02, point 1 (verbatim):
> 1. EXPLOSIONS (…):
> - Look: a mix. Code builds the shape and movement, with high-quality fire and smoke textures rendered in Blender on top. Run Blender in your cloud workspace if you can, otherwise tell me and we'll use my Mac's.
> - Chemical: vivid yellow-green gas. Every chemical missile, cruise or ballistic, bursts in the air and scatters bomblets that release the gas.
> - No extra arrival streaks: the missiles already look different in flight.
> - Nuclear: a flash, a shockwave dome, the mushroom cloud, and fallout drifting with the wind.
> - Battle blasts by unit kind (tanks cannon, infantry gunfire and dust that reads on the red tint, artillery shell bursts, ships naval fire).
> - City hits: the harder the hit, the more buildings burn, starting on the side the attack comes from. A missile burns where it lands. Burning, then damage stage 1, stage 2 and rubble are ONE job, built right after I OK the restored v85 cities.
> - Globe: ballistic missiles and ICBMs show, flying in their arcs and exploding where they land. No cruise missiles on the globe.
> - Sounds: three booms (conventional, chemical, nuclear) from Sonniss's free GDC 2026 bundle (royalty-free, commercial use, no credit; no AI training on it, and don't republish the sounds unchanged). I'll download it on my Mac, so tell me which files to look for and how to get them to you.
> - Close the fx-video branch.
> - Tap a missile in flight like a unit: a card with its type, owner, warhead (enemy ones too), target, time to impact and HP.
> - Show me examples in the game, desktop and phone, before you build them all.

Status: **built into the game on 12 December (job fx-live-1212, section 10)**: every real missile strike and battle uses these looks by default;
`?fxb=0` shows the earlier ones for comparison. (Round 2 itself was on branch `fx-examples-1211`
(from `claude/compassionate-cray-r5zl80`, on top of the 10 December examples in docs/EXPLOSIONS-PLAN-1210.md, which this round replaces).

## 1. Blender in the cloud

**It runs.** Blender 5.3 as a Python module (the `bpy` package from PyPI, headless, Cycles on the CPU) works in the cloud workspace: no Mac
needed for the textures.
- What does not work there: Blender's fluid simulation (Mantaflow). Its Python bindings fail inside the `bpy` module (`'LevelsetGrid'
  object has no attribute 'setConst'`, the same in Blender 4.5), so no simulated fire or smoke.
- What is used instead: each cloud is built from blended spheres, warped and detailed by 4D noise that moves with time, baked into a density
  grid with Geometry Nodes (Volume Cube) and rendered with Cycles as a real volume (lit by a sun from the upper left and the sky; the fire glows
  by its own heat). It billows like a simulation and is fully repeatable. If the owner wants simulated fire later, his Mac's Blender can run
  the same script with Mantaflow added.
- The tool: `tools/fx-blender.py` (all settings in it; `--pack` builds the sheet). Original renders only; no Gemini, no Tripo.
- The machine is shared and slow (about a minute a frame): the 64 frames took about 40 minutes.

The sheet: `assets/art/fxb-sheet.webp`, 2048 x 2048, four flipbooks of 16 frames (256 px), two rows each:
| Rows | Flipbook | Used for |
|---|---|---|
| 1-2 | fire: a fireball, white-hot, orange, deep red, cooling into black smoke | every fireball and fire lobe; the nuclear fireball |
| 3-4 | smoke: a rolling puff, neutral grey, lit from the upper left | tinted in the game: black smoke, dust, pale dust, earth, ash, cordite, water spray, the mushroom's brown-grey |
| 5-6 | gas: a low rolling cloud | the chemical gas, graded to vivid acid yellow-green |
| 7-8 | the mushroom's cap: a rolling ring of cloud with a domed top, glowing orange underneath at first, then brown-grey | the mushroom cloud |

Size: 0.95 MiB (978 KB, WebP), far under the 25 MiB limit. It was fetched only when the examples were on (since 12 December every game loads it: section 10); it adds 0.95 MiB to the
first load (cached after). Memory: the decoded sheet (16 MiB)
plus the tinted copies made as tones are first used, 4.25 MiB each (measured on the phone: 34 MiB after a nuclear strike, 55 MiB after a
nuclear strike and a battle). For the build-out: drop copies unused for a while and re-make them when needed (no change to the look).

## 2. The examples (test switch)

Switch: open the game with `?fxb=1`, or **Developer panel > Explosion examples > New looks on real strikes and battles** (this browser tab
only). With it on, real missile hits and battles use the new looks; the panel's buttons play each one at the selected province.

| Example | What it shows |
|---|---|
| Conventional (ballistic; cruise smaller) | white flash, shock ring and ground ripple, the textured fireball, fire lobes thrown out (forward along its heading for a cruise missile), sparks and debris, a dust skirt, a tall black smoke column leaning downwind, a crater; the game's burning-city marker as today |
| Chemical (cruise and ballistic alike) | a burst in the air over the target (a white-green flash, a small grey puff), bomblets falling (16 from a ballistic missile, 11 from a cruise one, the ballistic one higher and wider), each landing with a green pop and a rolling yellow-green puff; the puffs join into one low cloud that drifts downwind for about 28 s (then the rules' hazard outline as today) |
| Nuclear | the flash (the map whitens), the shockwave dome racing out, shock rings and a dust surge, the fireball rising into the mushroom (textured cap rolling, dusty stem, glowing underneath at first, paling as it ages), fallout drifting away downwind for about 17 s, burning ground |
| Tank cannon | the muzzle blast and a puff of gun smoke at the shooter, the shell's streak, the hit: a fireball, black smoke, sparks |
| Infantry gunfire | muzzles flickering along the shooters' line, tracers, pale sand-coloured dust kicked up where the rounds land (reads on the battle's red) |
| Artillery | two or three shells landing one after another: a flash, earth thrown up high, a dust skirt, clods |
| Naval fire | two guns' blasts and cordite smoke at the ship, the shells' streaks, tall white splashes at sea (bursts of earth on a land target), one hit |

No arrival streaks: every blast starts where the missile lands. In a battle the blasts on a side show the weapon of the side firing at it,
fired from that side's direction (aircraft and drones: their bombs and rockets burst like shells). Same caps, culling, Low and Battery saver
as every strike effect; without the sheet every part falls back to the code-drawn sprites.

Sheets (JPG, not committed): `shots-fx-examples-1211/` in this job's worktree, one per example, desktop 1600 x 900 and iPhone 13:
- `conventional-desktop.jpg`, `conventional-phone.jpg`
- `conventional-cruise-desktop.jpg`, `conventional-cruise-phone.jpg`
- `chemical-desktop.jpg`, `chemical-phone.jpg`
- `chemical-cruise-desktop.jpg`, `chemical-cruise-phone.jpg`
- `nuclear-desktop.jpg`, `nuclear-phone.jpg`
- `tank-desktop.jpg`, `tank-phone.jpg`
- `infantry-desktop.jpg`, `infantry-phone.jpg`
- `artillery-desktop.jpg`, `artillery-phone.jpg`
- `naval-desktop.jpg`, `naval-phone.jpg`
- `naval-coast-desktop.jpg`, `naval-coast-phone.jpg`

Recorder: `node .test/fx-examples-rec.js .test/page.html <out> [desktop|phone|both] [--only a,b]`, then
`python3 -I tools/fx-sheets.py <out> <sheets dir>`; `--speed` measures the phone frame times.

## 3. Checks
- Golden: `bash tools/mkpage.sh && node tools/split-golden.js 10 12345`: **GOLDEN same** (10 days), errors none. Rules untouched.
- Build: `node tools/build.js --cloudflare --quiet`: passed, 4557 files each (limit 20000); the public build has none of the examples' code
  (test-only blocks stripped); the sheet is copied there but nothing asks for it. dist/ deleted after.
- Page errors: none, in every scene, desktop and phone, with the sheet and without it (the code-drawn fallback).

## 4. Phone speed (iPhone 13 emulation, headless Chrome, software rendering: a rough guide only)
The whole frame (draw, plus a 1-pixel read so it finishes rasterizing; software graphics here, so the numbers are slower than a real
iPhone but the before and after are like for like), 6 s at 30 frames a second from the start, Effects Low (the phone default):
| | Before: today's looks | After: the examples |
|---|---|---|
| Nuclear strike | median 31.5 ms, 95% 42.1 ms, worst 56.7 ms | median 32.7 ms, 95% 48.7 ms, worst 74 ms |
| Battle with blasts (8 blasts, 2 a second, plus a real battle) | median 51.8 ms, 95% 68.6 ms, worst 104.4 ms | median 52.6 ms, 95% 74.3 ms, worst 84.7 ms |

About 1 ms more a frame at the median; the worst frames come early, while new tones are made. Changed on the way: each tinted copy is
now cut into its 16 frames instead of one 2048 x 512 strip (the draw-only times were much lower that way; the whole-frame numbers above
are with it). Timing the draw alone, without the 1-pixel read, is misleading here: it shows only where the browser happens to finish
its queued drawing.
`--notex` runs the same scenes with the code-drawn sprites (the parts alone cost the same as today's looks).

## 5. Sounds: what to look for in Sonniss's GDC 2026 bundle

The bundle is split into parts (zip files) by sound library and publisher; most files are WAV (often 24-bit, 48 or 96 kHz), many named in the
UCS style (a category code at the start of the name). In Finder, search the unpacked folders for these words (Kind: audio):
- **Conventional boom**: `EXPLReal` (real explosions), `EXPLDsgn` (designed), `explosion`, `blast`, `detonation`, `bomb`, `artillery`,
  `missile impact`, `debris`. Good candidates: a mid-distance explosion with a sharp crack and a rumble tail, 2 to 5 s.
- **Chemical burst**: a dull pop plus a hiss: `AIRBrst` (air burst), `AIRHiss`, `hiss`, `gas`, `release`, `pressure`, `valve`,
  `canister`, `smoke grenade`, `aerosol`, `spray`, `steam`. Two short files (a pop and a 2 to 4 s hiss) are fine; they get mixed into one.
- **Nuclear boom**: `EXPLDsgn`, `huge explosion`, `massive`, `distant explosion`, `sub boom`, `low boom`, `rumble`, `shockwave`,
  `thunder`, `nuclear`, `atomic`, `cinematic impact`. A long, deep roar with a slow rumbling tail, 6 to 12 s.
- Three to five candidates for each is ideal; the picking and the final mix are done here, the owner hears them in the game before anything
  is kept.

**How to get them here, safely** (the repository is public and the licence forbids republishing the sounds unchanged, so the raw files must
never go into git):
- Proposed route: a **private** GitHub repository (for example `iron-meridian-sfx-raw`, private) holding only the chosen raw files; the
  owner drags them in on github.com (Add file > Upload files, 25 MB a file). A session attaches it read-only, trims, layers and mixes them
  into the three game sounds, re-encodes them small (about 50 to 150 KB each), and commits only those processed game files to the game's
  repository. The raw files stay in the private repository (or are deleted after).
- Other ways if the owner prefers: a zip in a private Google Drive or Dropbox folder (the session's network would need that host allowed), or
  he processes them on the Mac with a script the session writes.
- No sound file was touched in this job.

## 6. The fx-video branch

Not deleted from here (a session cannot delete branches on GitHub). The owner deletes it on github.com: the repository's **Branches** page,
`fx-video`, the bin icon. Nothing from it is used (docs/EXPLOSIONS-PLAN-1210.md section 1).

## 7. Questions for the owner (answered 12 December: see "Choices made" below)

Each is a look I picked by the obvious reading of the owner's words; the examples show my pick. One at a time when they are asked:
1. **Battle blasts: whose weapon?** The examples show the weapon of the side **firing** (tanks firing: cannon blasts on the enemy; infantry
   firing: gunfire and dust). The other reading: the look of the unit **being hit**. Which one? (And aircraft firing: their bombs and rockets
   shown as shell bursts, fine?)
2. **The fireball and smoke textures** (fire white-hot, then orange, deep red and black smoke; smoke soft and billowing): right feel, or
   more realistic and dirtier, or brighter and more cartoon-like?
3. **Chemical**: the shade (acid yellow-green), the number of bomblets (16 ballistic, 11 cruise), and how long the cloud stays on screen
   (about 28 s; then the hazard outline): keep?
4. **Nuclear**: the shockwave dome's size (about two provinces across at its widest) and brightness, the mushroom's size, and the fallout
   (grey ash drifting downwind for about 17 s): keep, bigger or smaller?
5. **Cruise conventional**: the blast thrown forward along its heading (it comes in flat): keep, or round like the ballistic one?
6. **Muzzle flashes** in battles are drawn about two and a half blast widths back towards the enemy's counter (not at the counter itself):
   fine?
7. **Infantry dust** is pale sand so it reads on the battle's red: right colour?
8. **Phone**: phones run Effects Low by default, so their blasts are shorter and have no tall smoke column (as today): keep Low as the
   phone default for these too?
9. **Sounds**: how will you hand the files over (a private GitHub repository, as proposed in section 5, or another way)?

### Choices made (12 December, job fx-live-1212)

The owner, 12 December: no look questions; take the recommended option, and where there is no clear pick, the one closest to Conflict of Nations.
1. **Whose weapon:** the side **firing**. The owner said so himself ("Battle blasts follow the shooter's weapon"). Aircraft and drones no longer
   borrow the shell bursts: they drop a stick of bombs (the full list in section 10).
2. **Textures:** kept as rendered (white-hot fireball, orange, deep red, black smoke; soft billowing smoke). Realistic and readable at map
   scale, like CoN's strike art; dirtier would muddy on the dark map, cartoonish would clash with the realistic units and cities.
3. **Chemical:** kept (acid yellow-green, 16 bomblets ballistic, 11 cruise, the cloud about 28 s, then the hazard outline). The green gas cloud is
   what CoN players know a chemical strike by; the time matches the rules' zone taking over.
4. **Nuclear:** kept (the dome about two provinces across, the mushroom as is, fallout about 17 s). Big enough to read as the game's biggest
   weapon at play zoom without hiding the whole front; it fades into the radiation zone the rules show.
5. **Cruise conventional:** kept thrown forward along its heading. It comes in flat, so the blast reads as the missile's own; a round one would
   look like a ballistic hit.
6. **Muzzle flashes:** kept about two and a half blast widths back towards the shooter. On the counter itself they would hide its number and
   flag; there they read as fire coming from the shooter's side.
7. **Infantry dust:** kept pale sand. It is the only dust colour that reads on the battle's red tint.
8. **Phone:** Effects Low stays the phone default for these too (shorter blasts, no tall smoke column). The busy-war timing (section 10) shows
   the new looks cost no more than the old ones on Low.
9. **Sounds:** a private GitHub repository, as proposed in section 5: the licence forbids republishing the raw files and the game's
   repository is public, so the raw files must never touch it; a private repository is the simplest safe hand-over from a Mac.

## 8. Next steps (not built here)

1. ~~The owner's look, then fold them into the normal path~~: done 12 December (section 10).
2. **Sounds**: once the raw files are in the private repository, trim and mix the three booms, wire one to each warhead (the owner hears them
   in the game before anything is kept).
3. **Tap a missile in flight like a unit** (plan): today a tap on a missile shows a small tip (`mslTip` in index.html: name, HP, from, to,
   hours left). The card replaces it with the unit card's layout, in the side panel on desktop and the bottom sheet on phone: the missile's
   picture (u-cruise-missile, u-ballistic-missile), its type, its owner (flag and name), its warhead in words (Conventional, Chemical,
   Nuclear) for every missile, enemy ones included, its target (province and city, a Show button that pans there), the time to impact
   (game hours, counting down live), HP as a bar (`m.hp` of `MSL_CAR[...].hp`), launched from, and the interceptors that can still reach it
   for the player's own. The tap list already exists (fx.js `MSL.taps`, radius 16 px: 22 px on phone). Display only, no rule changes.
   The owner sees shots before merge.
4. **Globe arcs** (plan): on the globe (three.js, `GLOBE` in index.html) the ballistic missiles and the ICBM (never cruise) fly their
   great-circle arc with height (a parabola over the arc, higher for the ICBM), a bright head and a fading trail, moved by the missile's
   progress `m.t` between the rules' hours; when one lands, the globe blast from these looks (flash, ring, rising plume, gas patch for
   chemical) as camera-facing sprites lying on the globe.
5. **City hits** (burning, damage stages 1 and 2, rubble) stay one job after the owner's OK on the restored v85 cities, as he said.

## 9. Texture memory (job fx-mem-1211)

The tinted copies are now a small cache (fx.js, `XT`): a copy not drawn from for 25 s of the wall clock (not the game's) is dropped (its canvases emptied at
once) and re-made when needed again. The tint is a fixed function of the sheet, so a re-made copy is pixel for pixel the same (checked on all 56 tone, night and
size combinations: the same hash as before the change, and again after dropping and re-making). To keep a re-make from showing: each kind of effect remembers
which copies it drew; starting one (and, for strikes, every frame its missile is in flight) re-makes the missing ones one at a time ahead of the draw and keeps
the present ones alive; a draw that still finds one missing makes it on the spot (never a frame without the effect, never the code-drawn fallback). A re-make
is also about 2.5x cheaper (the sheet's shading range is found once, one 32-bit write a pixel). Switching the examples off lets go of the copies and the
decoded sheet. The decoded sheet (16 MiB) is kept while the examples are on: re-decoding is asynchronous, so the first blast after a release would be drawn
with the code-drawn sprites, a visible change. Phone memory (iPhone 13 emulation, canvas bytes: sheet plus copies, MiB):
| | Before | After |
|---|---|---|
| Sheet loaded, 3 s | 37.3 | 37.3 |
| Nuclear strike: peak / end | 49.8 / 49.8 | 49.8 / 40.5 |
| Nuclear + battle: peak / end | 71.0 / 71.0 | 62.0 / 62.0 |
| After 30 s idle / 60 s idle | 71.0 / 71.0 | 16.0 / 16.0 |
`node .test/fx-examples-rec.js <page> <out> phone --mem`; frame times with `--speed --again --cpu 4`.

## 10. In the game (job fx-live-1212, 12 December)

Owner, 12 December (verbatim):
> Explosions: turn them on in the real game, not only as examples, so I see them in play. Battle blasts follow the shooter's weapon.

> VIDEOS, NOT FRAME-BY-FRAME: from now on, show me anything that moves as a short video (MP4), not as frame-by-frame sheets. Start with the explosions: one short clip each for the ballistic missile (conventional, chemical, nuclear), the cruise missile, the ICBM and the battle blasts (tank, infantry, artillery, naval), desktop and phone.

What changed:
- **On by default.** The examples' code is no longer test-only (fx.js, "THE GAME'S EXPLOSIONS"): real missile strikes (index.html `fxMissile`),
  the warhead event (`fxWarhead`: the ICBM, which the rules do not have yet) and the hourly battle blasts (`battleBlasts`) use the new looks.
  The other combat blasts (a destroyed force, a building hit, a raid) keep their shapes with the Blender fire and smoke textures on them.
- **The earlier looks for comparison:** open the page with `?fxb=0` (or `?fxb=1` to force the new ones), or switch "New explosion looks" off
  in the Developer panel's Explosions section (this browser tab only). The panel's buttons stay as test tools (new: Rockets, Helicopter, Bombs);
  the globe mock-up stays test-only.
- **The sheet** (assets/art/fxb-sheet.webp, 0.95 MiB) now loads with the page, at low priority; until it arrives the code-drawn sprites stand in.
- Unchanged: Effects High / Low / Off (Off: no blasts; phones default to Low), the Battery saver (fewer parts, lower caps), reduced motion
  (no sparks or ground ripple, a softer flash), the caps and off-screen culling, and the texture cache of section 9 (it works the same in play:
  copies dropped after 25 s unused, re-made ahead of the next blast of that kind, and while a missile is in flight).
- **The warhead in one place:** `fxWarheadOf(strike)` in fx.js returns `'conv' | 'chem' | 'nuke'` from what the game has today (the missile
  type's warhead, MISSILES[k].wmd; the ICBM is nuclear). Both the new looks and `?fxb=0` pick the strike effect through it (with the missile's
  body, cruise / ballistic / ICBM, from `fxBodyOf`), so the warhead job changes only that function.
- No rule touched: the golden is the same.

**Battle blasts follow the shooter's weapon.** Each blast on a side shows the weapon of a side firing at it, picked by firepower (count times
attack), so a mixed force shows each of its weapons in proportion, fired from the enemy's side (fx.js `xbBlastK`):
| Shooter | Blast |
|---|---|
| Main Battle Tank, Infantry Fighting Vehicle (any other armour) | Tank cannon: muzzle blast at the shooter, the shell's streak, a fireball, black smoke, sparks |
| Motorized Infantry, Special Forces, Paratroopers, Marines, Contract Riflemen, Contract Guards, Mobile Jammer (any other soft unit) | Infantry gunfire: muzzles flickering along the line, tracers, pale dust kicked up |
| Mobile Anti-Air Gun | Gunfire (its rapid tracer fire) |
| Mobile Artillery | Artillery: two or three shells, earth thrown up, a dust skirt (white water columns at sea) |
| Rocket Artillery; Mobile SAM, Contract Air Defence (their missiles fired at the ground) | Rocket salvo (new): a ripple of six streaks from the launchers' side, a row of smaller bursts |
| Attack Helicopter | Helicopter (new): rockets and a gun burst from the air behind the target |
| Strike Fighter, Air Superiority Fighter, Heavy Bomber, Stealth Bomber, Maritime Patrol Aircraft, Strike Drone, Swarm Drones, Contract Drone Team | Bombs (new): a stick of two or three falling along the run, each a bigger fireball and earth (water at sea), black smoke |
| Frigate, Submarine, Cruiser, Aircraft Carrier (every warship) | Naval guns: two guns' blasts and cordite smoke, shell streaks, tall white splashes at sea (earth on land), one hit |
| Recon UAV, AWACS (no attack) | none of their own: the side's other weapons |

**Phone speed in a busy war** (iPhone 13 emulation, CPU slowed 4x, headless Chrome with software graphics: a rough guide only; draw plus a
1-pixel read each frame, 8 s at game speed 3, four battles on screen round Dresden (tanks, infantry, artillery, a mixed force) and a cruise
missile landing among them; Effects Low, the phone default). Two runs, the second in the reverse order; the shared machine is noisy:
| | Earlier looks (?fxb=0) | New looks |
|---|---|---|
| Run 1: median / 95% / mean | 118.8 / 287.6 / 148.5 ms | 92.9 / 243.1 / 129.0 ms |
| Run 2 (new first): median / 95% / mean | 119.6 / 214.0 / 138.0 ms | 108.4 / 218.1 / 136.8 ms |
| Texture memory, peak | none | 42 MiB (the decoded sheet 16 MiB and the tinted copies) |

The new looks cost no more than the old ones (within the noise; the single worst frame, about 2.1 to 2.5 s in both, is the first frame after
the forces appear, not the effects), so nothing was cut. `node .test/fx-live-rec.js .test/page.html <out> phone --speed --cpu 4 [--rev]`.

**Videos** (MP4, H.264, 30 frames a second, recorded from the real game on a fixed time step so they play at true speed; not committed):
`shots-fx-live-1212/` in this job's worktree, `<clip>-desktop.mp4` (1600 x 900) and `<clip>-phone.mp4` (iPhone 13, 780 x 1688): ballistic-conventional,
ballistic-chemical, ballistic-nuclear, cruise, icbm, battle-tank, battle-infantry, battle-artillery, battle-naval. Each is the game's own path:
Poland and Germany at war, a real missile launched by the rules from a Polish silo at Dresden, flying its hours and landing near noon (the clip
starts on its last stretch of flight); the ICBM through the warhead event; real battles between Polish and German forces of one kind each
(naval: frigates and cruisers off Gdańsk), at game speed 3. `node .test/fx-live-rec.js .test/page.html <out> [desktop|phone|both] [--only a,b] [--fxb 0]`.
The phone clips are framed at about half the desktop zoom (a battle a little left of centre, so both forces show beside the map buttons) and
play at the phone's default Effects Low. All 18 clips: no page errors. The three new battle looks (rockets, helicopter, bombs, on land and at
sea), which the clips do not show, were checked the same way through the developer entry (`--extra`): no page errors, desktop and phone.
