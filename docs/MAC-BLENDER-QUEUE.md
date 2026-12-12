# Blender jobs for the Mac session

Also the owner rule of 12 December 07:04: no new Gemini art; every picture the game needs from now on is a row here, and every Gemini picture still in the game (docs/GEMINI-ART-INVENTORY.md) is replaced from here in time.

Owner rule, 12 December 2026, 07:02 (verbatim in docs/STANDING-RULES.md): no Blender in the cloud. Every Blender job is parked here for a Claude Code session on the owner's Mac (his own Blender, GPU, maximum quality). Each entry says what to render, the specs, and where the files go. The game must already work without them.

How the Mac session uses this file: take the entries top to bottom, render, put the files where the entry says, run the entry's check, commit on its own branch (`mac-blender-<topic>`), and mark the entry done here with the commit.

| # | Job | Parked by | Specs and where the files go | Status |
|---|---|---|---|---|
| 1 | City damage: fire, smoke, rubble and crater renders for burning and damaged cities | citydmg-1212 | docs/CITY-DAMAGE-1212.md, section "Parked for the Mac Blender session" (being written now) | parked |
| 2 | Explosions at maximum quality: re-render the fire and smoke sheets with Blender's real fluid simulation (Mantaflow does not work in the cloud `bpy` module), fireball core and mushroom cap | 11-12 Dec explosion jobs | tools/fx-blender.py has every setting and `--pack` builds the sheets; docs/EXPLOSIONS-EXAMPLES-1211.md section 1 and docs/EXPLOSIONS-PLAN-1210.md decision 6 | parked |
| 3 | Small movements: rocket pods tilting before a salvo, SAM launcher raising, radar dish spin (models split into moving parts) | recoil-1212 | docs/SMALL-MOVEMENTS-1212.md (table rows marked Blender); waits for the owner's OK to switch the movements on | parked, waits for owner OK |
| 4 | Social trailer cinematic renders of the Tripo 3D models (low camera, depth of field, dramatic light, colour grade) | social-1212 | Owner 12 Dec 07:51 trailer brief; social work PAUSED by the owner at 07:02, so not before he restarts it | paused |
| 5 | Tripo session: no Blender jobs. The 3D unit sheets are rendered with three.js in headless Chromium (tools/tripo-render.js), not Blender; nothing parked. | Tripo session | (none) | none |
| 6 | App icon: a real render of our own HD 3D units (Tripo models in assets/units-tri) | owner 12 Dec 07:04 (logo rounds 1-3 rejected: "too glossy, too painted, everything glowing") | 1024 px master plus the store sizes; candidates first, the owner picks | parked |
| 7 | Logo: real 3D metal letters "IRON MERIDIAN" from a proper font, with the small WORLD WAR 3 lockup | owner 12 Dec 07:04 | transparent PNG, wide and stacked versions; candidates first, the owner picks; then the lobby wiring (audit batch D, R02) | parked |
| 8 | Recruit/unit card scenes (the Tripo session's card scene redraw) | owner 12 Dec 07:04 | renders of the HD 3D units for the unit cards | parked |
| 9 | Mobile Anti-Air Gun card picture | owner 12 Dec 07:04 | one card picture in the style of the other cards | parked |
| 10 | Shop and War Cabinet pictures (store session; the sh2 Gemini set stays unused) | owner 12 Dec 07:04 | the store session lists sizes and names | parked |
| 11 | Newspaper photos (audit R03, Step 3 newspaper) | owner 12 Dec 07:04 | when Step 3 is built | parked |
| 12 | Icons that need pictures (missile warheads, audit R12/R15/R26 pictures, any emoji replacement code cannot draw well) | owner 12 Dec 07:04 | the jobs add their exact rows | parked |
| 13 | Replace every Gemini picture still in the game | owner 12 Dec 07:04 | docs/GEMINI-ART-INVENTORY.md, top to bottom; delete nothing until its replacement is in | parked |
