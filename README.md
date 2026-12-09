# Tripo originals (never merged)

The owner's rule (9 December 2026, Q7): "Keep the full-quality originals of every Tripo model and render, so lower-quality versions can be made later without redoing any art."

This branch holds every Tripo download at full size, exactly as Tripo returned it (`tripo/<step>--<output>.<ext>`; the step names and task ids are in `tripo-out/tripo-log.json` on branch `tripo-test`), and the full-size frame renders made from them (`renders/`). It is never merged: the game uses the lighter copies in `tripo-out/` on `tripo-test`. GitHub refuses files over 100 MB; none is near that.

## Renders

`renders/<date>/<job>/`: every frame as rendered at full size (PNG, clear background) with its `meta.json`, before `tools/tripo-pack.py` crops and shrinks them into the game's sheets. Made by `tools/tripo-render.js` on branch `tripo-test`. Round 2 (2026-12-09): the tank in 5 doctrine camouflages, the 5 squads, the fighter, the frigate, and the owner's strips. (Round 1's frame renders were made in an earlier container and were not kept; its packed sheets are in git history on `tripo-test`, and every round-1 model is here, so they can be rendered again.)
