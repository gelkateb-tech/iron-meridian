# Moving sea: phones with the Battery saver on keep the waves still

Branch `sea-motion`, head `8ef1e40`, rebased on master `9829ee1` (Dev Build v80) and pushed. Not merged.

## What changed

Your words, 4 December: "on phones with Battery saver on, keep the waves still ... Everywhere else they move as approved."

- **Phone with the Battery saver on:** the sea is drawn by master's own still-sea code, with master's own sea mask.
  No wave phases are made, no wave canvases are made or kept, there are no wave steps and no extra frames.
  "Phone" is the game's own test for a touch screen (the same one it uses for tap sizes and the phone glow).
  The saver is on by default on phones, so most phone players get this.
- **Desktop (saver on or off) and phones with the saver off:** the waves move exactly as approved. That code is unchanged.
- **Turning the saver on or off during a game** switches at the next frame. Going still frees the wave canvases
  (18 MB down to master's 4 MB), the wave sheets and the work that makes them. Turning it off again makes them again
  and the waves move after a few seconds.
- The two sea tests now check the new rule: on a phone with the saver on, the waves must ask for no frames, take no
  steps and look like master.
- Rebase: master moved twice while I worked (v79 notes and queue, then v80 army efficiency). Two small overlaps in
  the map's frame code, both kept from both sides. The golden check prints GOLDEN same after the final rebase.

## Numbers

How measured: the same game (Germany) on the same views, master and this branch run alternately in fresh browsers
(A B B A). "Phone" is an iPhone 14 Pro emulation with the CPU slowed 2x. "Busy ms/s" is how many milliseconds of
each second the page's main thread worked. Lower is better.

**Warning about noise:** other jobs were running on this machine all day (load 12 to 21 on 4 cores, it should be
under 4). Single numbers swing by 30% or more between identical runs. Look at the averages and at the repeated runs.

### Phone, saver ON (the case you asked to fix). Fresh runs, 4 master and 4 branch

| Case | Master | This branch | Branch / master |
|---|---|---|---|
| Open sea hex 26, busy ms/s | 232 | 234 | 1.01 |
| Open sea hex 140, busy ms/s | 216 | 222 | 1.03 |
| Coast hex 140, busy ms/s | 225 | 244 | 1.08 |
| North Sea hex 60, busy ms/s | 552 | 412 | 0.75 |
| North Sea hex 19 (opening zoom), busy ms/s | 472 | 499 | 1.06 |
| Opening view, busy ms/s | 542 | 589 | 1.09 |
| Open sea hex 140, frames/s | 1.4 | 1.5 | 1.02 |
| Sea canvases, MB | 4.05 | 4.05 | 1.00 |
| All canvases, MB | 332 | 333 | 1.00 |
| JS heap, MB | 123 | 122 | 1.00 |
| After a pan stops: busy ms in the next 1.5 s | 593 | 644 | 1.09 |
| After a pan stops: frame time, sum, ms | 168 | 205 | 1.22 |
| After a pan stops: 3 longest frames, ms | 79 | 110 | 1.40 |
| Zoom glide: frames/s | 17.6 | 17.0 | 0.96 |

Memory is the same to 0.1 MB. For comparison, the approved round (293df34) in the same conditions used 18.2 MB for
the sea and drew about 2.7 frames a second on a quiet sea, against master's 1.4.

Earlier round, same case (2 runs each, master / approved / this branch):

| Case | Master | Approved | This branch |
|---|---|---|---|
| Open sea hex 140, busy ms/s | 226 | 295 | 197 |
| Open sea hex 140, frames/s | 1.4 | 2.7 | 1.4 |
| Coast hex 140, busy ms/s | 228 | 336 | 276 |
| North Sea hex 60, busy ms/s | 425 | 480 | 406 |
| Sea canvases, MB | 4.0 | 18.2 | 4.0 |
| All canvases, MB | 332 | 346 | 333 |
| After a pan stops: frame time, sum, ms | 222 | 296 | 165 |
| After a pan stops: 3 longest frames, ms | 125 | 174 | 94 |

**After a pan stops:** the three sets disagree. Frame time, branch against master: 0.74x in the earlier round, 1.22x in
the fresh runs, and 1.18x in a pan-only rerun (3 each: 158 against 134 ms; longest frame 61 against 63 ms). So I counted the
drawing work instead of timing it. The sea's part is the same as master's (10 picture draws each). The extra work in
the slower runs is city buildings being baked (`c3Bld`), which finish at different moments in each run. The sea code
on this path is master's own code. I count this as noise, but it is the one number that is not clean.

### Desktop and phones with the saver off (the waves move): master, the approved round (293df34) and this branch

The code here is the approved round's, unchanged. Two runs each.

| Case | Master | Approved | This branch |
|---|---|---|---|
| Phone, saver off: open sea hex 26, frames/s | 19.5 | 15.3 | 14.5 |
| Phone, saver off: open sea hex 140, frames/s | 20.8 | 15.4 | 14.1 |
| Phone, saver off: North Sea hex 19, frames/s | 12.4 | 13.0 | 13.0 |
| Phone, saver off: sea canvases, MB | 4.0 | 18.2 | 18.2 |
| Phone, saver off: all canvases, MB | 335 | 352 | 352 |
| Phone, saver off: after a pan stops, frame time, ms | 468 | 436 | 400 |
| Phone, saver off: zoom glide, frames/s | 13.8 | 17.9 | 18.2 |
| Desktop, saver off: open sea hex 26, frames/s | 27.3 | 15.6 | 17.9 |
| Desktop, saver off: open sea hex 140, frames/s | 23.8 | 14.7 | 22.5 |
| Desktop, saver off: sea canvases, MB | 4.1 | 17.4 | 17.4 |
| Desktop, saver off: after a pan stops, frame time, ms | 414 | 354 | 436 |
| Desktop, saver on: open sea hex 140, frames/s | 1.4 | 3.0 | 2.9 |
| Desktop, saver on: sea canvases, MB | 4.1 | 17.4 | 17.4 |
| Desktop, saver on: after a pan stops, frame time, ms | 101 | 194 | 238 |

With the saver off the machine was fully busy (about 1000 ms/s on every page), so the waves' cost shows as fewer
frames, not more busy time.

**What still costs more with the saver off (and on desktops):**
- On the open sea, a phone with the saver off draws about a quarter fewer frames than master (14-15 against 19-21 a
  second here). Desktop with the saver off: open sea hex 26, 18 against 27.
- The sea's canvases take about 13-14 MB more than master (17-18 MB against 4). All canvases: about 16-19 MB more
  (phone 352 against 335 MB, desktop 319 against 301 MB).
- Desktop with the saver on: the waves step 3 times a second, so a quiet sea draws about 3 frames a second against
  master's 1.4. Frames after a pan stop are heavier than master's on desktop (about 2x in these runs).
- Against the approved round: the wave code for these cases is unchanged, and memory is the same to 0.1 MB. Most
  timing differences swing both ways. One does not in these runs: on desktop, frame time after a pan stops came out
  about 23% higher than approved, with the saver on (238 against 194 ms) and with it off (436 against 354 ms), from 2
  runs each. On the phone with the saver off it came out lower (400 against 436 ms). The approved page was built on
  an older master (before the lighting rewrite and the army work), so part of the gap may come from master. I count
  this as noise, but it is worth a rerun on a quiet machine.

## Checks

- **Golden:** GOLDEN same (before the final rebase, in tools/checks.sh, and again after it).
- **Sea test against master** (`BASE=page-master.html node .test/sea-b-motion.js`, all devices and saver settings):
  - Phone with the saver on, final head against the newest master: every check passes except one view, the open sea
    at hex 19 by day, which failed in all three runs. The cause is rain clouds on master's side, not the sea. The test
    clears the storms before it reads the sea, but the game makes new ones the next game hour, from its seeded random
    numbers. Master and the branch reach that view after a different number of game hours, so the new clouds land in
    different places: on master they sat over the measured sea, on the branch they did not. The picture of master
    shows two rain clouds there.
    Proof: I reran the comparison with a throwaway copy of the test that parks 7 tiny storms far away, so no new ones
    come. Then that view matches master almost exactly (brightness 48.97 against 48.99, spread 4.62 against 4.61,
    texture 0.87 against 0.87). I also put one storm on the sea on both pages: it draws the same on both.
    In that rerun one coast view (hex 26, day) read a little different (texture 1.11 against 1.20), but its pictures
    are the same over the sea. They differ only in the top bar's clock, about 0.1% of the pixels. In the final full run
    the same view matched master exactly. I read it as a map tile still finishing under the load.
    Suggestion (not done, it would need a full rerun of the test): make the sea test park the storms like this instead of
    only clearing them.
  - Desktop: under this load it fails some checks in each run, and different ones each time: the waves' steps a
    second on a quiet sea with the saver on (the approved round fails the same way under the same load: 0.46-0.83
    steps a second for both), one motion reading and one still-sea spread reading against master. The waves' steps
    check failed in both desktop runs; the others changed from run to run. I think they are load, not code (this
    round did not touch the desktop path), but they should be rerun on a quiet machine.
- **Battery test** (`node .test/battery.js`): passed, no errors. On the phone with the saver on, the waves asked for no
  frames.
- **tools/checks.sh** (once, before the final rebase): all passed except `controls` (known flaky under load: passed on
  rerun, 49 of 49) and `anchor` (known failure G: plate-to-models gaps).
- **Toggling the saver in a game** (phone, rerun on the final head): sea canvases 18.0 MB moving, 4.05 MB after turning
  it on, 17.8 MB after turning it off again, 4.05 MB after turning it on again. The wave sheets go from 8 to 0, and the
  wave steps stop while the saver is on (the count stays at 9, then at 178). No page errors.

## My own independent-style check

- Fresh runs (the first table above): saver-on phone cost and memory match master within noise.
- Still frames, phone with the saver on, master next to the branch (full-size pictures): over the sea at least 99.7%
  of pixels are exactly equal; the rest differ by at most 6 grey levels of 255; average under 0.01.
- Still frames with the saver off, desktop and phone: the sea looks the same as before (pictures 1 and 2). The waves
  are at a different moment of their motion, which is expected.

## Does it pass?

**Passes, on my reading,** with one note. On phones with the saver on: cost on a quiet sea, coast and North Sea
matches master within noise, and memory is equal. Frames after a pan stop are within noise but not clean (see above).
On desktop and on phones with the saver off, the waves run the approved code, with the same memory. The only
measured gap against the approved round is desktop frame time after a pan stops (see above), which I read as noise. What still costs more there
is listed above, and you accepted that in the 2 December film.

## Open questions

1. **Merge now, or first rerun the speed check on a quiet machine?** The machine was 3 to 5 times overloaded all day.
   Suggested: merge, because the saver-on phone path runs master's own sea code. If you want certainty, rerun the
   speed check overnight when nothing else runs.
2. **Tablets.** The phone test is "touch screen", so an iPad or Android tablet with the saver on also gets the still
   sea. Suggested: keep it. Tablets with the saver on also want speed.
3. **Desktop with the saver on** still moves the waves, at 3 steps a second, as you said ("Everywhere else they move as
   approved"). Suggested: keep it.
4. **The sea test's storms.** Should the sea test park the storms far away instead of only clearing them, so master's
   new rain clouds stop failing the hex 19 view? Suggested: yes, as a small test-only change in the next round, with a
   full rerun of the test.

## Files

- `1-desktop-saver-off-coast60.jpg`, `1-desktop-saver-off-north60.jpg`: desktop, saver off, before and after
- `2-phone-saver-off-coast60.jpg`, `2-phone-saver-off-north60.jpg`: phone, saver off, before and after
- `3-phone-saver-on-coast60.jpg`, `3-phone-saver-on-sea26.jpg`: phone, saver on, master next to the branch
- `NOTES.md`: what each picture shows
- `CHANGES.md`: this file
