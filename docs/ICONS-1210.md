# Icons pass, 10 December 2026 (owner's note of 9 December, part 5)

Job branch `icons-1210`. The owner's words are in docs/OWNER-NOTES-2026-12-09.md part 5; the queue line is docs/QUEUE.md "Step 1" item h.
Skipped on purpose until the owner's gold prices are in: the 23-hour deal popup art and the shop art. Everything else of part 5 is in this job.

## Gemini cost estimate (written before any paid call)

Pictures (all 1K, square, glossy C14 icons attached as the style, sent as ONE batch at half price, each followed by the --review check):

| picture | what | 
|---|---|
| lb-sb-home | side button: shield frame, painted house |
| lb-sb-notes | side button: shield frame, painted clipboard (dispatches) |
| lb-sb-advisor | side button: shield frame, painted advisor portrait |
| lb-sb-relations | side button: shield frame, painted half-lit disc (relations overlay) |
| lb-ic-air | the aircraft icon of the badge's type tag |
| lb-ic-dug | the dug-in shield, at full resolution |

- Price per picture from assets/art-src/gen-art-log.jsonl (`python3 -I tools/gen-art.py --cost`): the glossy icons of the same kind cost
  $0.023 to $0.047 a batch picture, mean about $0.035; the check about $0.0025 each.
- 6 pictures x $0.035 = $0.21, plus 6 checks = $0.015: **about $0.23 for the first try of all six.**
- At most one redo per picture (only if the check or a look says it is wrong): worst case 6 more, +$0.23. **Worst case about $0.46, well under the $3 limit.**
- Log total before this job: about $73.42 (3423 calls), estimated balance left about $16.72 (stop below $5.00).

No Gemini picture is needed for the profile globe (it is made from the existing war-room picture, below).

## What was spent and made

- 6 pictures (first try) in one batch, each checked, plus ONE redo of the jet icon (`lb-ic-air.v2`; the first one had a banked, lopsided look). A second
  redo of the dug-in icon (a bolder, brighter prompt) was sent as a batch but the job never returned within the time limit and was stopped before it
  could be collected, so it is NOT used: the first dug-in picture is in the game, lightened in code (brightness/saturation filter). That job may or
  may not have been billed by Google (about $0.03 if it was); it is not in the log.
- Log after the job: see `python3 -I tools/gen-art.py --cost` (about $73.65 in the log, estimated balance left about $16.49).

## Wiring

- Side buttons: `assets/art/sb-home|notes|advisor|relations.webp` (tools/prep-icons.py), one `<img class="sbi">` a button, same sizes as before. Pressed (relations): a teal glow.
- Jet tag icon (jet and Air Superiority Fighter only): `assets/art/ic-air.webp` / `@2x` in `uiconNavy`; other aircraft keep their silhouettes.
- Dug-in mark: `assets/art/ic-dug.webp` / `@2x` in `sbmPaint` (the code-drawn shield stays as the fallback until the picture has loaded).
- Profile: the three.js globe is no longer moved onto the profile. The picture's own hologram turns instead: `assets/art/lb-holo.webp` (2048 x 1024, two 360-degree strips; tools/prep-holo.py, no API call)
  holds the picture's own globe unwrapped for the front and, for the rest of the world, a world generated from the game's own earth (assets/art/earth-day.webp) in the picture's colours
  (sea with its rings, teal land with speckle, orange coast and glow, all sampled from the picture; the earth is fitted to the picture's continents). `lbHolo` projects it onto a canvas exactly
  over the globe, under the shade: 4 degrees a second, a whole turn in 90 s (the last frame is the first), redrawn about 20 times a second, smaller with the Battery saver, off with Reduced motion or a hidden tab.
  Strip 0 keeps most of the picture's front (at rest it is the picture); strip 1 keeps only its calm middle, and the page fades to it over the first 45 degrees and back over the last 20.
  Needs the page to be allowed to read the strip (https, or file:// with the test flag); otherwise the picture stays still.
- Shop: the Command Pass and Looks tabs are hidden (`SHOP_PH`), their code stays. A tap on the deal card opens the shop (Gold; the War Cabinet deal opens War Cabinet).
- Not done (waits for the gold prices): the deal popup art and the shop art.
