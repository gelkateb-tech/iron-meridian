# Blender jobs for the Mac session

Owner rule, 12 December 2026, 07:02 (verbatim in docs/STANDING-RULES.md): no Blender in the cloud. Every Blender job is parked here for a Claude Code session on the owner's Mac (his own Blender, GPU, maximum quality). Each entry says what to render, the specs, and where the files go. The game must already work without them.

How the Mac session uses this file: take the entries top to bottom, render, put the files where the entry says, run the entry's check, commit on its own branch (`mac-blender-<topic>`), and mark the entry done here with the commit.

| # | Job | Parked by | Specs and where the files go | Status |
|---|---|---|---|---|
| 1 | City damage: fire, smoke, rubble and crater renders for burning and damaged cities | citydmg-1212 | docs/CITY-DAMAGE-1212.md, section "Parked for the Mac Blender session" (being written now) | parked |
| 2 | Explosions at maximum quality: re-render the fire and smoke sheets with Blender's real fluid simulation (Mantaflow does not work in the cloud `bpy` module), fireball core and mushroom cap | 11-12 Dec explosion jobs | tools/fx-blender.py has every setting and `--pack` builds the sheets; docs/EXPLOSIONS-EXAMPLES-1211.md section 1 and docs/EXPLOSIONS-PLAN-1210.md decision 6 | parked |
| 3 | Small movements: rocket pods tilting before a salvo, SAM launcher raising, radar dish spin (models split into moving parts) | recoil-1212 | docs/SMALL-MOVEMENTS-1212.md (table rows marked Blender); waits for the owner's OK to switch the movements on | parked, waits for owner OK |
| 4 | Social trailer cinematic renders of the Tripo 3D models (low camera, depth of field, dramatic light, colour grade) | social-1212 | Owner 12 Dec 07:51 trailer brief; social work PAUSED by the owner at 07:02, so not before he restarts it | paused |
| 5 | Tripo session: no Blender jobs. The 3D unit sheets are rendered with three.js in headless Chromium (tools/tripo-render.js), not Blender; nothing parked. | Tripo session | (none) | none |
