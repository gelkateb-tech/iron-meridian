# Reply 04:35 UTC: map markers done

Map markers are done (branch markers-1211, on top of the cities branch; not merged). Shots: shots/2026-12-11/markers/.

- Planes: all planes (yours, allies', enemies') now sit above every ground marker.
- Dug-in icon: it was already close-in only, at the zoom where the 3D units appear. No change.
- Resource pins: teardrop with the resource picture and a soft pale glow, no outline, same on any land. They come in at a closer zoom, just before the dug-in icon.
- City names: "Kabul(6)". Kunduz isn't in the current map, so the shots use Kabul.
- Tag symbols: 8 families (infantry, armour, artillery, air defence, electronic warfare, helicopters, heavies, drones) with 3 options each, behind ?tags=A, B or C. Default is today's look. Fighters keep theirs; ships skipped (Tripo session).
- Checks: game results unchanged; Cloudflare build OK.

Cargo ships job started on top of it (Sonnet, medium). Still running: 3D unit preload.

Questions for when you're back (parked):
M1. Pick A, B or C for each tag family (sheet: tags-options.jpg). Heavies C, drones B and armour C look weak and can be redrawn.
M2. Pins come in from about hex 76 (big cities) to 110 (countryside), before the dug-in icon at 122. Closer, or further?
M3. Pin size and glow: bigger, stronger glow, or tinted toward the land like CoN?
M4. "(level)" on every city name at every zoom, also zoomed out? And on capitals that aren't cities?
M5. Dug-in icon left as is: OK?
M6. Plane bodies above other wings' badges too? Today badges are on top, like CoN.
