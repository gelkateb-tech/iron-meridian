# Gold on the CoN scale, 12 December 2026

Branch `gold-scale-1212`, from master 4aa46167. Owner's order, 12 Dec 01:57 (store session): switch gold to the new scale now, "New" column of docs/GOLD-PRICES-1209.md. **Merge after the other merges; owner said no need to show him first.**

## What changed
- lobby-data.js:106-108: the six packs, $1.99 = 2,750; $5.99 = 8,300; $12.99 = 18,000; $24.99 = 40,000; $59.99 = 100,000; $119.99 = 225,000 ("Best offer" stays on the last; pictures gold-1..6 unchanged). The ribbon is computed from the numbers: extra gold per dollar against the $1.99 pack, rounded down to a multiple of 5. Shown: none, none, none, +15%, +20%, +35%. The `placeholder` flag on each pack and `goldPlaceholder` (the line under the packs) are removed (also from `shopCatalogue()`, lobby-data.js:338).
- lobby-data.js:138: the gold deal keeps +30% on gold-3 (the $12.99 pack, 23,400 gold with the deal); its `placeholder` flag is removed (the deal now reports `placeholder:false`).
- index.html:19066: the shop's gold tab no longer prints the placeholder line.
- index.html:18369 and :19089: dev victory reel 1,250 -> 14,600 (dev switch only; real amount stays 0).
- Comments updated (lobby-data.js:102, 135-137, 296; index.html:18885).
- Tests: .test/lobby-layer.js (pack numbers and ribbons, no placeholder flags), .test/lobby-screens.js (packs $1.99..$119.99, $12.99 = 18,000 gold, fake wallet 1,234 + 18,000 = 19,234), .test/xp-page.js (14,600).

## Not in code, so unchanged
Speed-ups, State Supplier, healing, free gold, victory gold, articles, the starter offer ($2.99 = 5,850 + 7 days): no number exists in code (the "What gold buys" text has no numbers). Old-save guard: nothing stores gold (`LOBBY.wallet()` returns 0), so no `goldScale` conversion was added.

## Checked
- `bash tools/mkpage.sh && node tools/split-golden.js 10 12345`: GOLDEN same.
- .test/lobby-layer.js, lobby-screens.js, xp-page.js: ALL PASS.
- The public build (`node tools/build.js --cloudflare`): builds, no placeholder gold label; .test/public-smoke.js: PUBLIC SMOKE OK.
- Note: plain `node tools/build.js` fails on master too (1632 files, over the 500 limit); this change adds no files. xp-page.js calls the plain build, so it was run with `--cloudflare` added in a throwaway copy.

## Left as it is (owner's choice needed)
- Whether ribbons stay at all (question 7); the test page still draws a small "placeholder" tag on pictures not yet painted (test build only, not in the public build).
