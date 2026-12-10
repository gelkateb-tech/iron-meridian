# The city look (Step 2, first item), 10 December

Owner brief (01:41 part 2, verbatim in docs/OWNER-NOTES-2026-12-10.md): Gemini draws whole ordinary buildings at the level 1-5 pictures'
camera and light; one shared set for every town (only the HQ keeps its own look); a hard 30 styles; 6 first, shown in game on Ankara on
the new map; then the list of 30 types for OK, then the other 24.

## The first 6 (10 Dec, sent to the owner for the style OK)

- Types: house, apartments (six-storey block), office (glass tower), shops (row of three), factory (sawtooth hall, chimney), warehouse.
- Made with tools/gen-art.py (`v2-city-*`, CITY_REFS: the hospital and recruiting office level pictures attached as the style anchor),
  one batch: about $0.20. The check flagged two dark shadows (apartments, office); flag only, nothing redone.
- Cut out with the new tools/cutout-city.py (tools/cutout-angled.py ate the grey and white walls: it is tuned to the olive and sand
  military buildings). Out: assets/art/cb-<type>.webp, 256 px, about 15 KB each (88 KB for the 6); the table is CB_META in index.html.
- In the game (index.html, CB / cbDraw): every building of the town's plan is drawn as a picture: towers the office, sheds a factory or a
  warehouse, pitched-roof and edge houses the house, low flat blocks the shops, the rest the apartments. Each stands on its footprint's
  centre, about as wide as the footprint (CB.k), flipped and tinted by its own seed (5 tints), with its own shadow. Domed halls and
  stadiums stay drawn. Big towns already get more towers from the plan; small towns are mostly houses.
- Test only on Ankara (CB.towns). `?cb=0`: the drawn boxes; `?cb=all`: every town. Night: the plan's lit windows as before.
- Phone speed (tools/city-look-speed.js, iPhone 14 Pro screen, processor 4x slowed): a city bake takes about the same with the pictures
  as with the drawn boxes (70-100 ms each); the first time a picture is tinted adds a little to one bake.
- Golden same.

Next after the owner's OK: list the 30 types for OK, then the other 24 (one batch, about $0.80), then every town.
