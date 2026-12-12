# Small movements in code (job recoil-1212)

Owner, 12 December 01:50 (verbatim):
> SMALL MOVEMENTS IN CODE (Opus, medium). Do this after the merges. 1. ARTILLERY RECOIL plus muzzle flash in code. 2. Tell me what other
> small movements are possible in code without new Tripo credits (tank recoil, turret turn, rocket pods tilting, SAM raising), and which need
> the models split in Blender. 3. Show me all of it as short videos (MP4), desktop and phone, next to today's look. Nothing from point 2 goes
> in until I OK it; the artillery recoil can go in when your checks pass.

## 1. Artillery recoil and muzzle flash (in the game, on by default)

What it was until now: in every battle the Tripo artillery figure played its four firing frames on a loop, nine frames a second, whether a
shell left or not. Those frames have a muzzle flash and a 0.32 m kick baked in (tools/tripo-render.js `tankFire`), so the gun flickered about
twice a second, out of step with its shells; on top of that the whole force, counter included, jumped 5 px for 170 ms on each real shot.

What it is now (index.html `GUNR`, `gunFire`, `figQ`; fx.js `gunFx`, `gunFlashDraw`, `gunShell`):
- The gun fires only when its shell really leaves: the battle fire from the figures (fx.js `figVolley`), a ranged shot (`cfxFire`), and the
  artillery blasts of the new explosions (fx-live): when a battle blast shows the artillery of a side, one of that side's guns drawn on screen
  fires its shell that long before, so the shell arcs over and lands as the blast starts (index.html `artCue`).
- The figure kicks back along its facing in 40 ms and eases forward over 330 ms (about 370 ms in all, one smooth curve). The sheet's own
  firing frames show for the first 170 ms (the gun's own flash lights the model) and the drawn offset makes up the rest of the kick.
  Between shots the figure stands in its resting frame. The kick is 0.42 m of the model: about 3-4 px at the game's closest zoom, 2 px at
  the zoom where the figures first appear. The counter no longer jumps.
- At the barrel tip (per facing: the same point the shells leave from): a short soft flash thrown forward with a white-hot core (115 ms),
  the two side jets of the muzzle brake, the light on the ground, a small puff of gun smoke drifting off the muzzle and, on High, a little
  dust blown off the ground under it.
- Effects Off: none of it. Low or Battery saver: no ground dust, a smaller puff. Reduced motion: the flash only, no kick and no firing frames
  (the battle fire itself is already off with reduced motion; a ranged shot still flashes).
- Zoomed out to counters, off screen, or the earlier units (`?tripo=0`): the earlier look, unchanged.
- `?recoil=0` shows today's look, for comparisons.

## 2. Other small movements

Today's units are pre-rendered sheets: each model is one solid piece seen from 16 directions (aircraft 32), with 2 driving frames and 4
firing frames (tank, IFV, artillery, ships: recoil and flash; rocket launcher and SAM: a small rock). Anything that moves the whole model, or
that is drawn over it, can be done in code. Anything where one part moves against the rest (a turret, a launcher arm, a dish) needs that part
split off in Blender and rendered on its own, then put together in code. Tripo credits: none for any of it. Blender: our time only (it runs
in the cloud workspace, tools/tripo-render.js renders the sheets).

| Movement | How | Work | Recommendation |
|---|---|---|---|
| **Tank recoil + muzzle flash** | Code, today's sheets: the same as the artillery (the tank sheet has the same firing frames). Synced to its shots, the loop stops, a smaller kick (0.24 m, 290 ms). Also IFV. | Done as a prototype (`?mv=tank`); half an hour to switch on and add the IFV | **Yes.** The looping flash is today's biggest "small movement" flaw in a tank battle |
| **Ships' gun flash synced** | Code, today's sheets: frigates and cruisers also loop their firing frames in a battle; the same fix (no kick: a ship does not recoil visibly) | 1 h | **Yes**, with the tank |
| **Rocket launcher and SAM: launch rock + backblast** | Code, today's sheets: their baked rock frames play once per salvo/launch, with a dim backblast and smoke behind the rails, instead of looping | Done as a prototype (`?mv=rock`) | **Yes** (small but it makes a salvo read as fired from that vehicle) |
| **Turret turn toward the target** | Today the whole vehicle turns to face its target (already in). A turret turning on a still hull needs **Blender**: split hull and turret (with barrel) for tank, IFV and artillery, 5 doctrines (15 models); render hull 16 directions and turret 32 directions per rung; code draws hull then turret at its own angle | Blender: about 1.5-2 days (split, pivot, re-render 8 rungs each, re-pack); sheets about 1.5x today's for those types; code half a day | **Later.** At play zoom the model is 40-80 px; the turret turn reads only very close in |
| **Rocket pods tilting up before a salvo** | **Blender**: split the launcher box from the truck, pivot at its rear; render 3-4 elevations (0, 15, 30, 45 degrees) x 16 directions; code raises it over ~1 s before the salvo, lowers it after | Blender about 1 day (5 doctrines); code 2-3 h | **Yes, as the first Blender item**: big, slow, readable at play zoom, sells "about to fire" |
| **SAM launcher raising** | **Blender**: as the pods (the canister arm split off, 3-4 elevations); code raises it when an air target comes in range, lowers it after | Blender about 1 day; code 2-3 h; do together with the pods (same pipeline) | **Yes, with the pods** |
| **Helicopter rotor blur** | Already there: the sheets have a baked translucent rotor disc. Code could add a faint rotating glint over the disc (the hub is the disc centre) | 2 h | Optional, low value |
| **Ship wake** | Already there (the white Kelvin wake, bow foam, the ship's gentle rock) | none | Nothing to do |
| **Radar dish spin (AWACS, SAM radar)** | **Blender**: the dish split off, rendered at 8 rotation steps; seen from above an AWACS dome is a plain disc, so its spin barely shows | Blender ~1 day | **No** |
| **Infantry squad bob** | Already there: the walk cycle on the move, a weight shift at rest | none | Nothing to do |
| **Vehicle idle** | Already there: engine heave and an exhaust wisp every 2-3 s | none | Nothing to do |

The prototypes are behind `?mv=tank,rock` and are **off by default**; they are only in the game for the videos. Nothing from this section is
switched on until the owner says yes.

## 3. Videos and checks

Videos (MP4, H.264, 30 fps; not committed): `shots-recoil-1212/<clip>-<desktop|phone>-<today|new|compare>.mp4`, recorded from the real
game on a fixed time step with `.test/recoil-rec.js` (each clip twice, same seed and clock; `compare` puts the middle of both side by side).
The game's closest zoom is 240 px a hex; the close-ups are at 480 (a 2x magnification, so the movement shows), the play clip at 180;
the phone at half those, the action left of centre.
- `art-close`: a battle (Polish guns against German infantry, Dresden): today (`?recoil=0`) and new.
- `art-ranged-close`: a gun shooting at a force out of the battle (the rules' own ranged-fire event): today and new.
- `art-play`: an artillery battle at a normal play zoom: today and new.
- `tank-close` (`?mv=tank`), `mlrs-close` and `sam-close` (`?mv=rock`): the prototypes, today and new.

Checks: `node tools/split-golden.js 10 12345` GOLDEN same; `node tools/build.js --cloudflare --quiet` exits 0; no page errors in any run.
Phone frame time (iPhone 13 emulation, 4x CPU slow-down, draw plus a 1-pixel read, three artillery battles on screen at game speed 3, 8 s,
two runs in each order), median / p95 ms: recoil on 84.5 / 115.5 and 92.6 / 120.8; `?recoil=0` 83.6 / 112.4 and 86.6 / 117.8. The run that
went second was slower in one order and not the other; the difference is within the noise of the shared machine (the extra work is one
offset and, per shot, one flash and two puffs).
