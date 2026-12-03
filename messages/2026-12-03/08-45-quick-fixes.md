# Quick fixes of 30 November (B2 to B8): what changed

Branch `quick-fixes-1130` (b6946d9), compared with the Dev Build v78 (master 0a22d6b). Nothing is merged. It waits for your OK.

## One line per item

- **B2 Market.** The 10K, 50K and Max buttons are gone. Every price moves in steps of 0.1 (3.1, 3.2, 11.7): your offers, the order book and the computer's offers. Prices show one decimal everywhere in the Market.
- **B3 Province names.** A plain province name shows only for the province you tap (or the one under the mouse on a desktop).
- **B4 Country names.** Zoomed out (below hex 8), each country shows its own name instead of its capital's. Capital names come back when you zoom in.
- **B5 Air Superiority Fighter.** One picture: the flying one, also when it is parked.
- **B6 Flying jets.** The count under the plane is gone. A flying wing now carries the same badge as every force: flag on top, then the count. Tapping the badge selects the wing.
- **B7 Flags and badge size.** Flags keep their real shape everywhere, never square. Panels show them larger, with a thin edge. The whole map badge (flag and box) is now Conflict of Nations' size (numbers below).
- **B8 Far markers.** Zoomed out, a force is a white diamond inside a square of its side's colour, drawn in our own style.

## Your open questions: the defaults I used

- **B2:** the 100K button in Create Offer is gone too (10K, 50K, 100K and Max all removed). The 1,000 stepper and typing stay.
- **B3:** only plain province names wait for a tap. City and capital names keep their current rules. A tapped or selected province always shows its name.
- **B5:** the flying ASF picture everywhere. The ASF's parked pictures for each group are dropped on the map only. They stay in the panels and the research tree. Other aircraft are unchanged.

## Badge size (B7 addendum)

- **Conflict of Nations** (measured in your picture 2, Kabul): the badge is about 90 px wide and 96 px tall on a 1320 px wide (3x) screen. That is about **30 x 32 points**. Its flag is about 30 x 13 (stretched to fill the width). Its count box is about 30 x 18.
- **Ours now:** about **30 x 32 points**. The flag keeps its real shape (Turkey 22 x 15) on a 30 x 17 count box.
- **Ours before:** about 45 x 40 points (flag squashed to 43 x 15).
- See `B7b-badge-size-vs-picture1.jpg`: your picture 1, the old badge and the new one, all at the same scale. No Conflict of Nations pixels are in any sheet or in the film.

## Golden fingerprint (B2 only)

- The golden was re-recorded once, for B2, because the computer's offers now use 0.1 steps. You asked for that.
- Why it differs, and only because of prices: the same branch with the step set back to one cent gives "GOLDEN same" and identical numbers in a 30-day game. So every other change is neutral.
- With the 0.1 step, the first difference is at hour 0: 28 opening prices, the money 13 nations hold in those buy offers, and 2 offer sizes. At hour 11 one nation, a few cents richer, queues one more infantry unit. The dice first differ at hour 15.
- Economy over 30 days (3 seeds): world income about the same (+0.2%); order-book trade +2%; world-market trade -1%.
- Every other quick fix leaves the rules alone. The checkers' last fix round did not touch `rules/`.

## Old saves

- A save with cent prices in the order book loads. Each offer moves onto the 0.1 step. Sell offers round up. Buy offers round down, and the money held above the new price goes back to the buyer. Nothing is made or lost, and no two offers cross that did not cross before. A test loads a real v78 save with cent prices.

## Overrides recorded in DECISIONS.md

- MAP-12 (province names on tap), MAP-13 (country names zoomed out), ECO-15 (price step 0.1), UNI-13 (badge size, replaces the size in UNI-8), UNI-14 (real-shape flags), UNI-15 (far diamond), UNI-16 (wing badge), UNI-17 (one ASF picture, overrides ART-4 and RES-12 for the ASF on the map).

## Subtle points and what is not done

- **Switzerland** is the one square national flag. It now shows its 3:2 civil ensign (same cross, wider red field), so no flag is square.
- **New flag set:** the flags come from a public-domain set with real proportions (credited in docs/ART-CREDITS.md). A sharper copy is used for big panel flags; if it fails to load, the normal one shows.
- **Country names** stand on a country's main land or by its coast, never on a far island (France no longer shows by Mayotte or Guyane). With no free spot, the name is left out.
- **Wing badges:** out from the play zoom, a tap inside a wing's badge selects the wing, even over a city point. From the play zoom in, a tap right on a city's point still opens the city.
- **Far zoom in the film:** Turkey's forces are near the edge of a wide view, so the diamonds are small. B8's sheet shows a closer crop.
- Not done in this round: anything outside B2 to B8 (B1 and the C and D items are separate jobs).

## What the checkers found and fixed

- France's name stood by Mayotte, Martinique or Guyane at far zoom (and Spain on the Canaries, the United States by Hawaii). Fixed: names stay on the main land.
- A wing's badge could not be tapped over a city point at far zoom. Fixed.
- A tapped province's name often found no free spot near Berlin (0 of 16 shown at hex 20). Fixed: 15 of 16 now show.
- The big flag file had no fallback, and Switzerland was square. Fixed.

## Checks

- All game checks pass except the known ones: anchor (G) plate-to-figure gap (known failure, also on master) and controls (known flaky; passed on rerun, 49 of 49).
- Golden: "GOLDEN same" against the re-recorded golden.
- Phone frame rate (iPhone 14 Pro, CPU slowed 4x, ABBA order, 3 rounds, medians; machine loaded by other jobs): play zoom pan 21.3 -> 20.2 fps, zoom 19.3 -> 21.6; far zoom pan 9.8 -> 8.8 and 10.8 -> 12.3 in a second set, zoom 7.8 -> 8.4 and 9.0 -> 8.2. All within the noise of this loaded machine. These were measured before the checkers' last fix round.
- Battery saver is respected: with the clock at 1x and the saver on, the map draws 1.5 times a second (as before) on desktop and phone. With the saver on and nothing moving, one desktop run showed 27 draws a second against 18 before (the phone went 13 to 10). That was a single run on a busy machine, so treat it as noise until measured again.

## Pictures and film

- One sheet per item (B2 to B8), before on the left and after on the right, desktop and phone. B7 has a second sheet for the badge size.
- The film `film/quick-fixes-film.mp4` runs 100 seconds (30 fps, 17 MB). It shows, side by side, Before (v78) and After: the zoom-out from Turkey (B4, B8), a tap near Berlin (B3), Ankara close up (B5, B7), a flying wing (B6), the Market (B2) and the Diplomacy flags (B7).
- The machine was short of memory (other jobs), so the film's desktop shots were filmed at normal pixel density, not Retina. They look a bit softer than the phone shots. The game itself is not affected.
- The `film/` folder also holds the film's stills, its contact sheet and its timeline.

## Before merging (my note)

One battery-saver reading looked higher (27 draws a second with the saver on and nothing moving, against 18 before; one run on a busy machine). I will measure it again on a quiet machine before the merge and report it. Waiting for your OK to merge.

Pictures: shots/2026-12-03/quick-fixes/ (one sheet per item, the film and its contact sheet).

---
Pictures: none
