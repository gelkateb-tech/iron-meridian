# Globe view and the turning loading globe (Step 4 proposal, 10 December 2026)

Proposal only. No code, no pictures, nothing spent. Waiting for the owner's OK.

**The owner's words (9 December, verbatim):**

> 5. Loading screen: the globe must be a real turning globe, not a picture. *(04:45, B5)*

> 1. Globe view (zoomed-out map):
> - Show ICBMs, regular ballistic missiles and satellites there, so the globe has a real use. Explosions must look really good in globe view.
> - Satellites are controlled from the globe, if that's possible. Their range of view must not be huge, so it must be easy to point a satellite at the spot I want to watch. Propose how. *(04:45, E1)*

> Clouds: make them realistic, like satellite photos, in the same style as the new ground, and make them work on the globe view too, so they don't have to be redone for satellites and missiles later. ... They stay on the globe view. *(12:32, part 3)*

> 9. ADD TO THE STEP 4 GLOBE PROPOSAL
> - The globe already colours countries by owner. Keep that: my empire in bright green, enemies in their red. Add satellites orbiting it and missiles flying across it in arcs, and let me spin it freely with my finger. Keep it simple: that's enough. *(12:32, part 9)*

**Scope.** Part 9 is the newest and says "keep it simple: that's enough", so this proposal does exactly part 9 plus the loading globe. Pointing satellites from the globe (E1's second line) goes to the satellites proposal (E2) and Space Force; big globe explosions get a simple, good-looking flash and ring here (question 4). The clouds are made by Step 1b; the globe only uses them.

## 1. What the globe is today

| Part | What it does | Where |
|---|---|---|
| Engine | three.js r128, fetched from a CDN the first time it is needed; one renderer shared by the game globe and the title-menu globe | index.html:17477-17755 (loader 17514) |
| Opening it | zoom out past the flat map (wheel or pinch), the globe button, or G; Esc or zooming back in returns to the flat map; a double tap flies there and lands | 14253, 14309, 16781, 17015-17016, 17736, 17679-17698 |
| Earth | day and night pictures with the game's own sun (game hour and season), sea glint, sunrise and sunset tint, a thin atmosphere | 17501-17505, 17573-17627; pictures `assets/art/earth-day/night/clouds.webp` (454, 372, 324 KB) |
| Clouds | a second shell just above the ground with the cloud picture (polar ice cleared), turning slowly; half strength in the game | 17526-17550, 17601-17613, 17727, 17738 |
| Countries by owner | a 1024 x 512 colour map: each texel finds its province, then its owner's colour by relation to you (yours `#7fc36a`, at war `#d9534a`, everyone else a light grey veil, independent land faint), brighter borders, rebuilt at most every 1.2 s when land changes hands or a war starts | 17637-17662, 17737; tones 6250-6253 |
| Turning | drag with inertia (the spin slows by about 96% a second), tilt limited to 75 degrees north or south, north always up; pinch or wheel zoom | 17687-17699, 17734-17735 |
| Cost | not drawn at all when nothing moves; about 30 frames a second while the game runs (10 with Battery saver); pixel ratio at most 2; pictures 2048 px on phones, 4096 on desktops | 17713-17718, 17561-17563 |
| Safety | no WebGL or no three.js: the button hides and the flat map is used | 17635 |
| Title menu and profile | the same globe turns slowly over the war-room painting on screens wider than 1,060 px, and on the lobby's profile tab (Step 1h removes the profile one) | CSS 755-760, 3694-3696; 17508, 17964 |
| **Not on the globe** | satellites (flat map only: `drawSats`, index.html:8253), missiles (flat map only: fx.js:1165), units, explosions | |
| **Loading** | there is no loading screen: while about 7 MB of page and map data load, the first screen is the lobby's still war-room painting (`menu-background.webp`, CSS 3693) | |

## 2. What changes

1. **Colours (keep, make them read):** your land and enemy land go from 55% to 75% strength over the earth picture, and keep 85% of their colour on the night side (today 62%), in the same green and the same old red the owner picked; borders stay brighter. Allies turn blue as on the flat map (today the globe shows them grey because it uses `mapCol`, not `mapTone`). The colour-blind palette carries over. Option: a more vivid green for the globe only (question 1).
2. **Satellites orbiting** (section 4).
3. **Missiles in arcs** (section 5).
4. **Free spin with a finger** (section 6).
5. **A real turning globe on a new loading screen** (section 3).

Nothing else changes: same entry and exit, same zoom, same day and night, same clouds shell.

## 3. The loading globe (B5)

- **A real loading screen**, shown from the first moment the page opens until the lobby has drawn: the globe turning in the middle, the Iron Meridian name, a thin progress bar (page, map data, rules, first pictures), and on a slow line "Loading the map...".
- **Drawn without three.js and without the big pictures**, so it is on screen in a fraction of a second: one small WebGL program (about 3 KB, placed first in the page) draws a lit sphere from a 512 x 256 earth picture (about 30 KB, made by script from the day picture; free). It turns about 6 degrees a second and can be spun with a finger (section 6).
- **Same look as the game globe** (day side, soft terminator, the same atmosphere rim), so the first globe you see is the one you play on. Option: the cyan hologram look of the war-room painting (question 2).
- **When the new map texture of Step 1b lands,** the small picture is made again from it by the same script.
- No WebGL: today's still painting, unchanged.
- Cost on an ordinary phone: one quad, one texture, under 1 ms a frame.

## 4. Satellites on the globe

From the game's real satellites (`S.sats`, rules/air.js:644-653), nothing invented:

- **Where:** each satellite sits above the exact point its rules give for this moment (`satPos`, the same track the flat map draws, turned into latitude and longitude by a small `worldLL`, the inverse of `llWorld` at index.html:17498), at 1.10 earth radii, just outside the atmosphere. It goes round once a game day: at 1x about one degree a second, so it visibly moves.
- **Look:** the flat map's satellite (body, two blue panels, the owner's colour band, a blinking light: green for yours and allies', red for others), as a small sprite that keeps its size on screen.
- **Yours and allies':** a faint ground track 6 h back and 6 h ahead on the surface, and this hour's strip (what it identifies) as a pale band, exactly the strip `satStrip` reveals. Others': the satellite only.
- **Who sees which:** the same as the flat map today (every satellite is shown). When Space Force hides satellites from all but radar, one shared check changes both views.
- **New launches** rise from the launch city to the orbit in about 2 seconds (the flat map's smoke stays).

## 5. Missiles in arcs

From the missiles in flight (`S.inflight`), with exactly the flat map's rule for which ones you see (fx.js:1168: yours, those aimed at your land or forces, every nuclear one, and those launched or landing where you can see):

- **Path:** the great circle from the launch province to the target, lifted in an arc: ballistic missiles high (peak up to a quarter of the earth's radius on long flights, like the flat map's tall arc at index.html:8058), cruise missiles low, just above the clouds. Later the ICBM higher still. A Nuclear Submarine's missile starts from its sea zone.
- **Moving smoothly:** the head is placed every frame from the missile's real progress plus the running hour (as `missilePos`). At 1x a 4 h ballistic flight lasts a minute, so arcs are easy to watch.
- **Look:** a glowing head, a fading trail behind it (the last third of the path for ballistic missiles), and a faint dashed line for the whole path of yours and of those coming at you. Colours: yours white-green, enemy red, nuclear brighter and pulsing.
- **Events (the existing ones):** a small flash at launch; a hit by air defences flickers the head (`mslHit`); shot down, a white puff where it was (`fxMissile`, hit false); impact, a bright flash and a ring spreading on the ground, bigger and orange-white for a nuclear one, the ring fading over a few seconds (`fxMissile`, hit true).
- **Always on top:** arcs and heads are drawn over the clouds so they are never lost.
- Labels, HP bars and launch cards stay on the flat map; a double tap on the target lands you there as today.

## 6. Spin it freely with a finger

- **Flick to spin:** the spin slows much more gently (about 70% a second instead of 96%), so a flick sends the globe round for a few seconds; a touch stops it at once.
- **Further tilt:** up to 80 degrees (today 75), north still up, so it never ends upside down and the way back to the flat map stays simple. Option: a true trackball that rolls over the poles (question 3).
- **Same feel everywhere:** the loading globe spins the same way.
- Pinch zoom, double-tap to land and Esc are unchanged.

## 7. Performance

- Ordinary phones are the target; old phones are not (owner rule).
- **Added to the game globe:** one batch for all arcs and trails, one for all heads and satellites, one for ground tracks and strips: about 3 more draw calls, a few hundred points, rebuilt each frame. Measured target: under 0.5 ms a frame on a mid-range phone.
- **Frame rate:** as today, not drawn while nothing moves; about 30 frames a second while the game runs; 60 only while a missile you can see is in flight; Battery saver keeps its 10 (question 5).
- The textures, the territory map and the clouds are not touched, so memory stays as today.

## 8. Order and effort

- **After Step 1b** (new map texture and realistic clouds, which also go on the globe) and Step 1h (profile globe removed), so nothing on the globe is redone.
- **Before** the satellites proposal E2 and Space Force, which build on section 4.
- The loading globe does not depend on either and can go first.

| Part | Work |
|---|---|
| Loading screen and its globe, progress bar, fallback | about half a day |
| Colours (strength, night side, allies blue) | about 2 hours |
| Satellites, tracks and strips | about half a day |
| Missile arcs, trails and the four events | about 1 day |
| Free spin tuning (game and loading globe) | about 2 hours |
| Tests (positions match the flat map, the visibility rule, frame time on a phone) and before/after clips, desktop and phone | about 1 day |
| **Total** | **about 3.5 days, one job, no Gemini or Tripo cost** |

The rules and the golden run do not change (drawing only).

## 9. Decisions for the owner (my default in brackets)

1. Colours: your green and the enemy red at 75% strength (85% at night), allies blue as on the flat map? [yes; option: a more vivid green on the globe only]
2. Loading globe in the same realistic look as the game globe? [yes; option: the war-room painting's cyan hologram look]
3. Spin: north stays up, tilt to 80 degrees, long flicks? [yes; option: a full trackball that rolls over the poles]
4. Explosions: a flash and a spreading ring (bigger for nuclear), and big globe explosions left for later? [yes, "keep it simple"]
5. Battery saver keeps the globe at 10 frames a second, even with a missile in flight? [yes]
6. Pointing satellites from the globe goes to the satellites proposal (E2), not here? [yes]
