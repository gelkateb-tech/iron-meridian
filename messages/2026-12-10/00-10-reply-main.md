Two more jobs are ready for you: explosions (point 7) and the missile dropdown with the research header (points 2-3).

**Explosions (point 7)**
- Status: the November fx-video clips are stale. Seen from above they're flat discs, and the nuclear one has no mushroom cloud. The "strike effects" item in the queue is what's in the game today.
- Plan: docs/EXPLOSIONS-PLAN-1210.md. The missile type sets how it arrives: cruise comes in low with a contrail, ballistic falls as a white-hot streak, the ICBM as a brighter streak. The warhead sets the blast: conventional is fire, smoke and a crater; chemical is a yellow-green gas that drifts with the wind; nuclear is a flash, a dome, the mushroom cloud and fallout. Also battle blasts by unit kind, city hits as blocks burning, and blasts on the globe. All drawn in code, no Gemini.
- Examples are in the game but off by default: open it with ?fxb=1, or Developer panel > Explosion examples. Clips: shots 2026-12-10/explosions/, the new looks on desktop and phone, today's for comparison.
- Your choices (the job's suggestion in brackets):
  1. Drawn in code, or the fx-video clips? [code]
  2. Chemical colour: vivid yellow-green, or today's pale olive? [vivid]
  3. Chemical cruise as a spray line along its path, chemical ballistic as an airburst with bomblets? [yes]
  4. Arrival streaks just before impact? [yes]
  5. Nuclear dome and drifting fallout? [yes]
  6. A Blender fireball under the drawn parts? [not now]
  7. Battle blasts by unit kind? [yes]
  8. City hits as several blocks burning, each with smoke? [yes]
  9. Globe blasts? [yes]
  10. Three boom sounds (conventional, chemical, nuclear)? [yes]
  11. Close the fx-video branch? [yes]
- Weak spot: the infantry and artillery dust is faint on the red war tint. The real build would fix that.

**Missile dropdown and research header (points 2-3)**
- Sheets: shots 2026-12-10/ui-polish/. The missile panel and all 5 doctrines' research bands, before and after next to CoN, desktop and phone. You asked to see these before a Dev Build, so they're not merged or on one yet.
- Your choices (the job's suggestion in brackets):
  1. OK to put it on a Dev Build?
  2. Two columns with silos across the bottom, or the old three-column grid? [two columns]
  3. Keep the "Missiles · N ready" title bar? [keep]
  4. Tile pictures: today's painted art, or new Gemini icons in the side-button style (about $0.25)? [today's]
  5. Under the badge: a folded edge, or a soft fade like CoN's? [folded]
  6. On the phone, the streaks run behind the end of "RESEARCH"; only a smaller badge avoids it. [keep]
  7. Still waving cloth, or a slow animated wave (costs more, stops with Battery saver)? [still]

One mistake on my side: I pushed this job's branch (ui-polish-1210) to GitHub. I'm only meant to push the session branch and shots. This proxy won't let me delete it, so please delete it on GitHub when convenient. Nothing else touches it.

Still running: the cities test. Everything else is waiting on your picks.
