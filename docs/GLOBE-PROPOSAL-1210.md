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

**How this proposal reads them.** Part 9 is the newest and says "keep it simple: that's enough". So the globe gets exactly part 9's list (owner colours, satellites orbiting, missiles in arcs, free spin), the loading globe (B5) and good-looking explosions (E1). Two things are read, not said, and are in the decision list:
- **Pointing satellites** (E1, second line): how it would work is sketched in section 6; it is built with the satellites proposal (E2), which sets the satellites' rules (decision 6).
- **Explosions:** E1 asks for "really good"; part 9 asks for simple. Read together: a few good-looking effects, no new engine (section 5, decision 4).

The clouds and the earth picture are Step 1b's work; the globe only shows them (section 7).

Line numbers are at commit d2ba6bcd.

## 1. What the globe is today

| Part | What it does | Where (index.html) |
|---|---|---|
| Engine | three.js r128 from a CDN, loaded in the background right after the page boots; one renderer for the game globe and the title-menu globe | `GLOBE`, 17567-17845 (loader `loadThree` 17604, `init` 17643); started from the main loop, 17929 |
| Opening it | zoom out past the flat map (wheel or pinch), the globe button, the zoom-out button, or G. Esc or zooming back in returns to the flat map. A double tap (double click) flies there and lands | wheel 14399, pinch 14343, buttons 16870-16871, keys 17105-17106; back in 17826; double tap 17786-17791 |
| Earth | day and night pictures lit by the game's own sun (game hour and season), sea glint, sunrise and sunset tint, a thin atmosphere | `sunLL` 17591, shaders 17663-17717; `assets/art/earth-day`, `earth-night` (4096 x 2048, 454 and 372 KB), `earth-clouds` (2048 x 1024, 324 KB) |
| Clouds | a second shell just above the ground with the cloud photo (polar ice cleared), turning slowly on its own; half strength in the game. **Not the game's storms** (section 7) | 17692-17703, `iceMask` 17619, 17817, 17828 |
| Countries by owner | a 1024 x 512 colour map: each texel finds its province, then its owner's colour by relation to you (yours `#7fc36a`, at war `#d9534a`, everyone else a light grey veil, independent land faint), brighter borders; rebuilt at most every 1.2 s when land changes hands or a war starts | `buildIdx` / `buildPol` 17728-17752, 17827; tones 6276-6283 |
| Turning | drag with momentum (the spin loses about 96% of its speed each second; a finger held still before lifting stops it), tilt limited to 75 degrees north or south, north always up; pinch or wheel zoom | 17777-17792, 17824 |
| Cost | not drawn at all when nothing moves; about 30 frames a second while the game runs (10 with Battery saver), full speed while you drag; pixel ratio at most 2; earth pictures 2048 px on phones, 4096 on desktops, clouds 2048 | `tick` 17794-17811, 17653 |
| Safety | no WebGL or no three.js: the button hides and the flat map is used | `fail` 17725 |
| Title menu and profile | the same globe (no territories) turns slowly over the war-room painting on screens wider than 1,060 px, and on the lobby's profile tab (Step 1h removes the profile one) | CSS 743-760, 3694-3696; 17574, 18054 |
| **Not on the globe** | satellites (flat map only: `drawSats`, index.html:8278), missiles (flat map only: `drawMissiles`, fx.js:1165), units, explosions | |
| **Loading** | there is no loading screen. While about 7.6 MB of page, scripts and map data load, the first screen is the lobby's still war-room painting (`menu-background.webp`, CSS 3693) | |

## 2. What changes

1. **Colours (keep them, make them read):** your land and enemy land go from 55% to 75% strength over the earth picture, and keep 85% of their colour on the night side (today 62%). Same green and the same old red the owner picked (12:16); borders stay brighter. Allies turn blue, as on the flat map (today the globe shows them grey, because it uses `mapCol`, not `mapTone`), at today's 55%. The colour-blind palette carries over. Option: a more vivid green on the globe only (decision 1).
2. **Missiles in arcs**, with explosions (section 5).
3. **Satellites orbiting** (section 6).
4. **Free spin with a finger** (section 4).
5. **A real turning globe on a new loading screen** (section 3).

Nothing else changes: same entry and exit, same zoom, same day and night.

## 3. The loading globe (B5)

- **A real loading screen**, from the first moment the page opens until the lobby has drawn: the globe turning in the middle, the Iron Meridian logo (Step 1d), a thin progress bar (page, map data, rules, first pictures) and a quiet line "Loading the map...".
- **Drawn without three.js and without the big pictures**, so it is on screen in a fraction of a second: one small WebGL program (about 3 KB, placed first in the page) draws a lit sphere.
- **Sharp, not just fast** (the 10 December quality rule): it starts with a 512 x 256 earth picture (about 20 KB) and swaps in a 2048 x 1024 one (about 130-200 KB) as soon as it arrives. 512 px alone would look soft on a phone: a 230 px globe at 3x pixel density needs about 2,000 px around the equator to be sharp in its middle. Both are made by script from the globe's day picture; free.
- **Smooth while the game starts.** The page's own start-up (several MB of code) can freeze the browser's main thread for a moment, and a globe drawn there would stutter. So it is drawn from a background worker (OffscreenCanvas) where the browser allows it, and on the main thread elsewhere.
- **Same look as the game globe** (day side, soft terminator, the same atmosphere rim), so the first globe you see is the one you play on. It turns about 6 degrees a second and can be spun with a finger (section 4). Option: the cyan hologram look of the war-room painting (decision 2).
- No WebGL: today's still painting, unchanged.
- Cost on an ordinary phone: one quad, one texture, under 1 ms a frame.

## 4. Spin it freely with a finger

- **Flick to spin:** the spin slows much more gently (it keeps about 30% of its speed each second instead of 4%), so a flick sends the globe round for a few seconds. A touch stops it at once.
- **Further tilt:** up to 80 degrees (today 75), north still up, so it never ends upside down and the way back to the flat map stays simple. "Freely" could also mean a full trackball that rolls over the poles; that is the option in decision 3.
- **Same feel everywhere:** the loading globe spins the same way.
- Pinch zoom, double tap to land and Esc are unchanged.

## 5. Missiles in arcs, and explosions

From the missiles in flight (`S.inflight`), with exactly the flat map's rule for which ones you see (fx.js:1168: yours, those aimed at your land or forces, every nuclear one, and those launched or landing where you can see):

- **Path:** the great circle from the launch province to the target, lifted in an arc. Ballistic missiles high (peak up to a quarter of the earth's radius on long flights, like the flat map's tall arc, `missilePos`, index.html:8081); cruise missiles low, just above the clouds; the ICBM higher still, later. A Nuclear Submarine's missile starts from its sea zone.
- **Moving smoothly:** the head is placed every frame from the missile's real progress plus the running hour, as `missilePos` does. At 1x a 4 h ballistic flight lasts a minute, so arcs are easy to watch.
- **Look:** a glowing head, a fading trail (the last third of the path for ballistic missiles), and a faint dashed line for the whole path of yours and of those coming at you. Yours white-green, enemy red, nuclear brighter and pulsing.
- **Always on top:** arcs and heads are drawn over the clouds, so they are never lost.
- Labels, HP bars and launch cards stay on the flat map; a double tap on the target lands you there, as today.

**The five events the rules already send:**

| Event | On the globe |
|---|---|
| Launch | a small flash and a puff at the launch point |
| Hit by air defence (`mslHit`) | the head flickers, a spark |
| Shot down (`fxMissile`, hit false) | a white burst where it was |
| Self-destruct at peace (`mslGone`) | a small burst high over the target |
| Impact (`fxMissile`, hit true) | see below |

**Impact, made to look really good (E1), from a few camera-facing sprites drawn in code, no new engine and no Gemini:**
- Plain: a white-hot flash, a fireball glow that swells and fades over 2-3 seconds, a shock ring spreading over the ground, smoke drifting off with the wind.
- Chemical: a smaller blast, then a yellow-green haze ring that lingers.
- Nuclear: a big white-orange flash that lights the clouds around it, a rising mushroom plume, a bright shock ring that races out over the neighbouring provinces, and a dull red glow left on the ground. Readable from the widest zoom.
- Same colours as the flat map's strikes (`wfxStrike`), so the two views match.
- Option: a plain flash and ring only (decision 4).

## 6. Satellites on the globe

From the game's real satellites (`S.sats`, `satPos`, rules/air.js:645-652), nothing invented:

- **Where:** each satellite sits above the exact point its rules give for this moment (`satPos`, the track the flat map draws, turned into latitude and longitude by the same maths as `viewLL`, index.html:17586), at 1.10 earth radii, just outside the atmosphere. It goes round once a game day: at 1x about one degree a second, so it visibly moves.
- **Look:** the flat map's satellite (body, two blue panels, the owner's colour band, a blinking light: light blue for yours and allies', red for others), as a small sprite that keeps its size on screen.
- **Yours and allies':** a faint ground track 6 h back and 6 h ahead, and this hour's strip (what it identifies, `satStrip`) as a pale band, exactly as the flat map draws them. Others': the satellite only.
- **Who sees which:** the same as the flat map today (every satellite is shown). When Space Force hides satellites from all but radar, one shared check changes both views.
- **New launches** rise from the launch city to the orbit in about 2 seconds (`fxSat`; the flat map's smoke stays).

**Pointing a satellite (E1; a sketch for E2, not built here):** tap your satellite on the globe and its next 24 h track lights up with a "Point" button; tap the spot you want to watch, and the satellite shifts its track so its strip passes over that spot on its next pass. The strip stays narrow, as the owner asked ("must not be huge"): E2 sets its width, its price and how often it can be re-pointed. It needs rules for satellites that E2 is writing, so it is built there, on this globe.

## 7. Clouds and the earth picture (Step 1b's work, shown here)

- **Today:** the globe's clouds are a fixed photo that turns slowly on its own. They are not the game's storms: the 7 storm systems (`weatherHour`, rules/map.js:221) that drift across the flat map, slow movement and ground aircraft are drawn only on the flat map. So the two views show different weather.
- **The owner's words (part 3):** realistic clouds like satellite photos, in the new ground's style, working on the globe too, and staying on the globe.
- **What the globe needs from Step 1b, so nothing is redone:**
  1. the new world cloud cover as one picture in today's layout (equirectangular), at least 4096 px wide, so it is sharp on the globe;
  2. the game's storms in the same look, placed by their real position, so a storm on the flat map is the same storm on the globe.
- **Earth picture:** Step 1b also makes the globe's earth from the same source as the new flat map (docs/MAP-ZOOM-1209.md: "the far view and the globe are made from the same source"). This proposal does not touch it.
- Satellites and missile arcs are drawn above the clouds, so neither has to change again when the clouds do.
- Decision 7: world cloud cover plus the real storms [default], or the real storms only.

## 8. Performance

- Ordinary phones are the target; old phones are not (owner, 21 November).
- **Added to the game globe:** one batch for all arcs and trails, one for all heads, satellites and explosion sprites, one for ground tracks and strips: about 3 more draw calls, a few hundred points, rebuilt each frame. Target: under 0.5 ms a frame on a mid-range phone, measured.
- **Frame rate:** as today, not drawn while nothing moves; about 30 frames a second while the game runs; 60 while a missile you can see is in flight or an explosion plays; Battery saver keeps its 10 (decision 5).
- The textures, the territory map and the clouds are not touched, so memory stays as today (plus the loading globe's two small pictures).

## 9. Order and effort

- **After Step 1b** (new ground and realistic clouds, which also go on the globe) and **Step 1h** (profile globe removed), so nothing on the globe is redone.
- **The loading screen after Step 1d** (name and logo): the owner's own order puts the logo on the loading screen, so it is built once, with it.
- **Before** the satellites proposal E2 and Space Force, which build on section 6.

| Part | Work |
|---|---|
| Loading screen, its globe (two pictures, worker), progress bar, fallback | about 3/4 of a day |
| Colours (strength, night side, allies blue) | about 2 hours |
| Satellites, tracks and strips | about half a day |
| Missile arcs, trails and the four smaller events | about 1 day |
| Impact explosions (plain, chemical, nuclear) | about half a day |
| Free spin tuning (game and loading globe) | about 2 hours |
| Tests (positions match the flat map, the visibility rule, frame time on a phone) and before/after clips, desktop and phone | about 1 day |
| **Total** | **about 4.5 days, one job, no Gemini or Tripo cost** |

The rules and the golden run do not change (drawing only).

## 10. Decisions for the owner (my default in brackets)

1. Colours: your green and the enemy's red at 75% strength (85% on the night side), allies blue as on the flat map? [yes; option: a more vivid green on the globe only]
2. Loading globe in the same realistic look as the game globe? [yes; option: the war-room painting's cyan hologram look]
3. Spin: long flicks, tilt to 80 degrees, north stays up? [yes; option: a full trackball that rolls over the poles]
4. Explosions: the good-looking impacts of section 5 (bigger for nuclear), built from code-drawn sprites? [yes, E1's "really good"; option: a plain flash and ring only]
5. Battery saver keeps the globe at 10 frames a second, even with a missile in flight? [yes]
6. Pointing satellites from the globe: sketched here, built with the satellites proposal (E2)? [yes]
7. Clouds on the globe: Step 1b's world cloud cover plus the game's real storms in the same look? [yes; option: the real storms only, so the globe shows exactly the flat map's weather]
