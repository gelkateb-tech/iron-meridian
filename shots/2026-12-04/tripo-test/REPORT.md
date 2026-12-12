# Tripo test: report (4 December 2026)

## In short

The test stopped before any Tripo work. The Tripo account has **0 credits**.
Every Tripo step costs credits, so even the first step would go past the free credits.
Your rule was to stop and tell you first. So nothing was made in Tripo and nothing was spent.

## Credits

| | Credits |
|---|---|
| At start (read twice from Tripo, 4 Dec 10:05 UTC) | **0** (frozen 0) |
| Used | **0** |
| Left | **0** |

Planned cost of the whole test (estimates from Tripo's public API prices; check before a run):

| Step | Tripo task | About |
|---|---|---|
| 1 | Tank picture to 3D model (with texture) | 30 |
| 2 | Soldier picture to 3D model (with texture) | 30 |
| 3 | Check the soldier can be rigged | 0 |
| 4 | Rig the soldier (skeleton) | 25 |
| 5 | Walk animation | 10 |
| 6 | Fire animation | 10 |
| | **Total** | **about 105** |

If the model step uses Tripo's highest quality settings, it can cost more (about 40-60 per model). Then the total is about 145-185.

## What was made

- `tripo-out/inputs/tank-c9-input.webp`: the tank picture for Tripo. It is one frame of the C9 3D tank (the tank you picked, as it shows on the map; `assets/units/m-tank-hi.webp`, front three-quarter view). 354 x 187 pixels, 16 KB.
- `tripo-out/inputs/soldier-input.webp`: the soldier picture for Tripo. It is the standing side-view soldier from the game's infantry art (`assets/art/ula-inf-pic.webp`, first figure). 336 x 544 pixels, 37 KB.
- `tools/tripo.js`: the script that runs the whole Tripo part. It reads the balance first. It prints each step and its cost. It spends nothing unless you add `--go`, and even then it stops if the balance is below the full cost. It retries a failed step once only. It saves the models (GLB files) and a log of task ids and credits in `tripo-out/`.
- `tripo-out/tripo-log.json`: the balance readings (0, 0). No task ids, because no task ran.

Not made, because they need the Tripo models: the GLB models, the picture strips (tank driving, turning, firing; soldiers walking, firing), the sprite sheets, the contact sheet, the `?tripo=1` test in the game, and the screenshots and clips at Ankara.

## Things I learned while preparing (honest notes)

1. **The C9 tank is already a 3D model.** It is drawn by our own code (`units3d.js`) and baked into 16 headings. Sending a small picture of it to Tripo and getting a 3D model back is a round trip. The Tripo model will likely be less sharp than the model we already have. The useful part of the tank test is mostly to compare quality.
2. **The tank picture is small.** At 354 x 187 pixels with a shadow baked in, Tripo has little to work with. A bigger, clean side picture would give a better model.
3. **Tripo rigs one body, not a group.** A picture of 3 soldiers would become one lump that cannot walk. The plan is: one soldier to Tripo, rig him, animate him, then place 3 copies in a loose group when drawing the strips. This costs the same as one soldier.
4. **Our infantry is already animated.** The map infantry (`assets/units/inf.png`) already has 8 directions x 8 walking frames, drawn from our own 3D figures. The Tripo soldiers would replace these, so the test should compare them side by side.
5. The soldier picture has a face. Tripo faces are often soft or odd, but at map size (about 12-20 pixels tall per soldier) a face is 1-2 pixels, so it should not matter.

## Checks

- Golden check (`bash tools/mkpage.sh && node tools/split-golden.js 10 12345`): **GOLDEN same**, errors none.
- `rules/*.js`: unchanged. `index.html`: unchanged. Old saves: not affected (no game code changed).
- The key is not in any file, commit, log or output.

## File sizes

- `tools/tripo.js`: about 5 KB.
- `tripo-out/` total: under 100 KB.

## Open questions

1. **How do we get credits?** Suggested: the Tripo website gives free credits to its web app each month, but the API wallet is separate and shows 0. Either top up the API wallet with a small amount (about 105-185 credits covers this test), or check whether your Tripo plan includes API credits. I did not buy anything.
2. **May I spend about 105 credits (up to 185 at high quality) once they are there?** Suggested: yes, at normal quality first; one retry per failed step at most.
3. **Tank source picture:** keep the small C9 map frame, or use a larger clean render of the same C9 tank from our own 3D code? Suggested: a larger clean render (no shadow, 1024 pixels wide). It costs nothing extra and gives Tripo a better start.
4. **Soldiers:** OK to make one soldier, rig and animate him, and draw him 3 times as the group? Suggested: yes; a group picture cannot be rigged.
5. **Is the tank part still worth it, given C9 is already 3D in our code?** Suggested: yes, but only as a quality comparison; the soldiers are the real test.
6. The unit and mercenary picture redos stay on hold until you have seen this test. Suggested: keep them on hold until the test runs with credits.

## How to run it when credits are there

`node tools/tripo.js` (dry run, shows balance and cost), then `node tools/tripo.js --go`.
