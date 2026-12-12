# Reply 03:45 UTC: explosion examples done

Explosion examples are done (branch fx-examples-1211, not merged). Shots: shots/2026-12-11/fx-examples/ (10 scenes, desktop and phone).

- Blender works here in the cloud, so your Mac isn't needed. Fire, smoke, gas and the mushroom are original Blender renders on one sheet (0.95 MB).
- Turn on with ?fxb=1 or the Developer panel: ballistic and cruise missiles (conventional, chemical, nuclear), ICBM, and battle blasts (tank, infantry, artillery, naval).
- Checks: game results unchanged; Cloudflare build OK; about +1 ms per frame on phone.
- One fix left for the build-out: the coloured copies use a lot of memory; unused ones get dropped. The look doesn't change.
- Sound search words and the private-repo route for the Sonniss files are in docs/EXPLOSIONS-EXAMPLES-1211.md section 5.

Questions for when you're back (parked):
X1. Battle blasts: show the shooter's weapon, or the look of the unit hit?
X2. Fire and smoke feel right?
X3. Chemical: the shade, the bomblet counts, the cloud lasting ~28 s?
X4. Nuclear: dome, mushroom and fallout sizes and times?
X5. Cruise blast thrown forward along its path?
X6. Where muzzle flashes sit?
X7. Infantry dust colour?
X8. Keep Effects Low as the phone default for these?
X9. How you'll hand over the sounds.

Running: map markers, 3D unit preload.
