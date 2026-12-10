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


## Owner 04:55: style OK; fuller; the type list

- Fuller on their lots (CB.k 1.9, CB.cap 1.71): Ankara looks as packed as with the old boxes. Sent to the owner.

### The types proposed: 36 (30 is not enough for 7 clearly different levels: the tall ones need 11 sizes)

Made (6): 1 house (2 storeys), 2 apartment block (6), 3 office tower (15, glass), 4 row of shops (2), 5 factory, 6 warehouse.

New (30):
- Low homes: 7 bungalow (1 storey), 8 terraced row houses (2), 9 semi-detached pair (2), 10 small walk-up block (3), 11 modern flat-roofed villa (2)
- Mid-rise homes: 12 courtyard corner block (4), 13 long slab block (9), 14 residential block (12)
- High-rise homes: 15 residential tower (18), 16 residential tower with balconies (25), 17 slim residential tower (35), 18 twin residential towers on a podium (25)
- Shops: 19 corner shop with flats above (3), 20 supermarket, 21 shopping mall, 22 department store (5), 23 multi-storey car park (5)
- Offices: 24 small office block (4), 25 office block (8), 26 stone and glass office tower (25), 27 glass skyscraper with setbacks (40), 28 skyscraper with a crown (55), 29 slim tapering supertall (70), 30 hotel tower (30), 31 mixed-use tower on a wide podium (35)
- Work: 32 small workshops, 33 old brick mill (4), 34 small industrial unit
- Everyday public: 35 school (3), 36 college block (5)

Which level uses which (each level adds to the one below; the share of tall ones rises with it):
- Level 1, small town: houses, bungalows, row houses, shops, workshops
- Level 2: + semi-detached, corner shops, walk-ups, supermarket, warehouse
- Level 3: + apartment blocks, courtyard blocks, school, factory, industrial units
- Level 4: + slab blocks, office blocks, department store, car park, old mill, college
- Level 5: + 12-storey blocks, the 15-storey office tower, 18-storey towers, hotel, mall
- Level 6: + 25-storey towers (homes and offices), twin towers, mixed-use tower
- Level 7, packed capital: + 35, 40, 55 and 70-storey towers in a dense core

Cost of the 30: about $1.05-1.35 of Gemini (one batch, the same pictures as one at a time); the 36 in all about $1.40, inside the $2.10.

## On every town: phone speed (10 December, tools/city-speed.js)

Emulated iPhone 14 Pro, processor slowed 4x, over western Germany (many towns), as Germany. "Settled" = every town in view baked and the
ground's jobs done after a zoom jump; "pan" = frame times while the map is dragged (nothing rebaked); JS memory after.

| | hex 146.8 settled | pan median / 95% | JS memory | hex 240 settled | pan median / 95% | JS memory |
|---|---|---|---|---|---|---|
| every town (now the default) | 38.1 s | 40 / 79 ms | 243 MB | 99.1 s | 37 / 87 ms | 292 MB |
| Ankara only (?cb=ankara, the test before) | 43.1 s | 46 / 105 ms | 267 MB | 109.7 s | 50 / 127 ms | 231 MB |
| none (?cb=0, the drawn boxes) | 33.6 s | 45 / 108 ms | 257 MB | 79.7 s | 40 / 95 ms | 244 MB |

The city look on every town costs about the same as before: panning is no slower, memory within about 50 MB, and the towns finish
baking a few seconds to about 20 s later than with drawn boxes. The settle times are long in all three because this machine was also
running three other jobs during the test; the town look stays on screen (today's boxes, then the pictures) while it bakes, so nothing is blank.
