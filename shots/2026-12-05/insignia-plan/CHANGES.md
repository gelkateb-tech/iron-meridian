# Rank insignia: the colour plan (branch `xp-insignia`) - for your OK

## Before the batch (written before any Gemini call)

- (First run, 4 December, paused by the owner's order after ONE picture: rank 4, Private 1st Class, bronze. Its log line was
  missing; it is now logged as about $0.07, "estimated, run stopped". Not made again.)
- Planned then: 8 pictures in ONE batch (half price), each with one check (--review). No automatic retries.
- Ranks: Private 1st Class (bronze), Corporal (silver), Staff Sergeant and Sergeant 1st Class (gold), Master Sergeant (ruby),
  Captain (platinum and sapphire), Lieutenant General (diamond), Commander-in-Chief (apex).
- Estimate: about $0.31 (8 x about $0.036 a picture + 8 x about $0.004 a check, from the 60 rk-* log rows). At most $0.40.
- The rest after your OK: 22 more pictures, about $0.86; with the samples, about $1.17 in all, leaving about $0.58 under your
  $1.75 for redoing up to about 14 pictures.

## Resumed (5 December), before the batch

- Rank 4 (bronze) is good: front-on, three chevrons, clearly brown-orange bronze, crisp. It is the bronze sample.
- Count now: 6 more pictures in ONE batch, each with one check (--review). No automatic retries.
  Ranks: Corporal (9, silver), Sergeant 1st Class (13, gold), Master Sergeant (14, gold on ruby), Captain (21, platinum and sapphire),
  Lieutenant General (27, diamond), Commander-in-Chief (30, apex). Staff Sergeant (11) dropped from the samples to stay near $0.30:
  it is shown in the plan drawing only.
- Estimate: 6 x about $0.04 = about $0.24; with rank 4's about $0.07, about $0.31 for the samples. At most $0.40.
- The rest after your OK: 23 more pictures, about $0.92 (23 x $0.04); samples + rest about $1.23, leaving about $0.50 under your
  $1.75 for about 12 redos.
- Balance estimate: about $17 before tonight's jobs (you added $10); after rank 4 about $16.93. Floor $5.

## The result (5 December)

Nothing changed in the game. The code-drawn set is still the default; the "Rank insignia, new art" switch still shows today's
Gemini set. All 30 are NOT made yet: that waits for your OK.

### The colour ladder (one material per tier; the shapes stay the army's)

| Tier | Ranks | Why |
|---|---|---|
| Bronze | 1 Recruit, 2 Private, 3 Private 2nd Class, 4 Private 1st Class | the privates: the first metal, warm and plain (no more green) |
| Silver | 5 Specialist, 6 Specialist 2nd Class, 7 Specialist 1st Class (on a navy shield), 8 Lance Corporal, 9 Corporal | the first leaders |
| Gold | 10 Sergeant, 11 Staff Sergeant, 12 Gunnery Sergeant, 13 Sergeant 1st Class (gold on a navy oval) | the sergeants |
| Gold on ruby | 14 Master Sergeant, 15 First Sergeant, 16 Sergeant Major (with a gold laurel) | top of the enlisted ranks: gold on a red enamel shield |
| Platinum and sapphire | 17 Warrant Officer, 18 Chief Warrant Officer, 19 Second Lieutenant, 20 First Lieutenant, 21 Captain, 22 Major, 23 Lieutenant Colonel, 24 Colonel | officers: white platinum with blue enamel, clearly above gold. The army's gold/silver pairs keep their sense: 2nd Lt and Major have a gold inlay, 1st Lt and Lt Colonel a blue one |
| Diamond | 25 Brigadier General, 26 Major General, 27 Lieutenant General, 28 General, 29 General of the Army | the generals: diamond stars on a black-navy board with a platinum rim |
| Apex | 30 Commander-in-Chief | every material at once: a diamond star on a ruby medal, platinum ring, gold laurel |

### Staff Sergeant, Sergeant 1st Class and Master Sergeant at 24 px

Today all three are gold stripes that only differ by one rocker. Proposed, they differ in outline AND colour:
- Staff Sergeant (11): open gold stripes on nothing, two THICK rockers set far apart.
- Sergeant 1st Class (13): the stripes sit on a solid round navy badge with a gold rim (a dark disc).
- Master Sergeant (14): a red (ruby) shield with a gold rim: the next tier.
See sergeants-24px.jpg (shown 2x) and sergeants-24px-true-size.jpg. Staff Sergeant has no Gemini sample (to keep the cost near $0.30):
its box is empty, the plan drawing beside it shows it.

### The samples (one per tier, all front-on)

| Rank | Tier | Check | Notes |
|---|---|---|---|
| 4 Private 1st Class | bronze | (first run) | good: three chevrons, clearly bronze, crisp |
| 9 Corporal | silver | PASS | good |
| 13 Sergeant 1st Class | gold | FLAG | the badge is round, not oval (my guide was nearly round too, so I would keep it round); shine weaker than asked. Counts right (3 + 3) |
| 14 Master Sergeant | gold on ruby | PASS | good, 3 chevrons + 2 rockers |
| 21 Captain | platinum and sapphire | PASS | good |
| 27 Lieutenant General | diamond | FLAG | shine on the upper right instead of upper left: small. Three stars right |
| 30 Commander-in-Chief | apex | PASS | good |

Flags are shown, not redone (no automatic retries).

### Method (crisp)

- Gemini gets, for each rank, a flat front-on layout guide drawn by code (tools/rk-plan.js, 1024 px), so counts and angles are right,
  plus the two C14 Style 2 icons for the glossy finish only. Prompt: exactly straight on, mirror-symmetric, crisp edges, plain grey
  background (tools/gen-art.py, rk2-NN).
- Cut out, then the sharp shrink (tools/rk-shrink.py): Pillow Lanczos in one step on premultiplied alpha (no grey halo), a light
  unsharp mask sized to the picture, a slightly steeper alpha edge, saved as lossless webp at 24/32/48/64/96 px and @2x
  (small-sizes/ here).

### Cost (Gemini, estimates)

- Samples: about $0.30 planned, at most $0.40. Actual about $0.32 (rank 4 about $0.07 estimated, run stopped; this batch about $0.25
  for 6 pictures and 6 checks).
- The rest after your OK: 23 more pictures, about $0.92; whole redo about $1.24, under your $1.75 (room for about 12 redos).
- Balance estimate: about $16.68 left of the about $17 (floor $5).

### Files

- colour-plan-ladder.jpg, colour-plan-samples-1.jpg, colour-plan-samples-2.jpg, sergeants-24px.jpg, sergeants-24px-true-size.jpg
- small-sizes/ (the sharp-shrunk samples)
- Branch xp-insignia: assets/art-src/rk2-NN.png (samples, cut out), rk2-NN.grey.png, rk2-ref-NN.jpg (guides), tools/rk-plan.js,
  tools/rk-sheet.js, tools/rk-shrink.py, tools/gen-art.py (rk2 prompts; balance re-based to about $17).

No full checks run (your weekly usage is nearly used up); the game code did not change.
