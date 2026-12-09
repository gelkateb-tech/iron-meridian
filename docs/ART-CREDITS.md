# Art credits

Art and data in the game that come from outside sources. Everything else (unit, building and city pictures, icons, effects) is our own.

## National flags (`assets/art/flags.webp`, `assets/art/flags-hi.webp`, `assets/art/flags.json`)

- **Source:** the npm package `svg-country-flags` 1.2.10 (github.com/hjnilsson/country-flags), one SVG per ISO 3166-1 code.
- **Licence:** "PD" in its package.json. Its README: the files were taken from Wikipedia (Wikimedia Commons) and are not under copyright,
  since flags are in effect public domain (some countries limit how their flag may be used; we only show each flag for its own nation).
- **Why this source:** every SVG keeps the flag's real proportions (3:2, 2:1, 5:3, Nepal's two pennants, 28:11 Qatar...).
  The owner asked for flags at their real proportions everywhere (2026-11-30, item 7). The ratio of each flag is kept in `FLAG_R`
  (`index.html`) and in `flags.json` ("ratio").
- **Our own drawings, not from the package:**
  - Somaliland (no ISO code): green, white and red bands, the white Shahada on green and a black star on white, 1:2. In `tools/build-flags.js`.
  - Saint Helena: the package has only the plain Union Jack for `sh`, so we compose the blue ensign (the package's Union Jack in the canton
    on blue) with a simplified shield. In `tools/build-flags.js` (`saintHelena`).
  - Switzerland: its square national flag would be the only square flag (the owner: "never square"), so the game shows its 3:2 civil and
    state ensign: the package's flag (`ch.svg`) in the middle of a red field 1.5 times as wide. In `tools/build-flags.js` (`swissEnsign`).
- **Earlier source, no longer used:** flag-icons (MIT, github.com/lipis/flag-icons), whose 4:3 crops squashed most flags. Replaced on 2026-12-02.
- **How to rebuild:** see BUILD.md (`build-flags.js`, `pack-flags.py`).
