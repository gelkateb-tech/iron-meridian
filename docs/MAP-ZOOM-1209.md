# Step 1b: map texture and zoom, the free part (2026-12-09)

The owner's request (verbatim, 9 December add-on item 2): "every time I zoom a little, the map's ground texture changes, like I'm on Google
Earth. I want ONE consistent map style at every zoom level, with detail fading in smoothly as I zoom, never a different texture popping in."

## How it was measured

- `tools/zoom-probe.js <tag> [--at lat,lon] [--noon]`: a settled zoom, 48 steps from the widest flat view to the closest, over Ankara (and the
  Amazon near Manaus, the owner's 20:36 jungle request), desktop 1440x900 at 2x and iPhone 14 Pro. Every step waits for the ground's own jobs,
  is screenshotted and logs the state of every zoom-dependent part (test hook `window.__im.zoomState()`).
- `tools/zoom-switch.py <tag>`: lines each step up with the next on the same ground and measures how much changed. Spikes are switch points.
- `tools/zoom-film.js <tag> [--at lat,lon] [--noon]`: a real-time film, globe to closest, one wheel notch (desktop) or a real two-finger
  pinch (phone) a second, paused game. (tools/film/polish-film.js could not be used: it predates the lobby and cannot start a game.)

## Where the look switches, and why (today, v85)

hexPx = how wide a hex is on screen (view scale x 12). Desktop and phone switch at the same scales.

| Where | What switches | Why |
|---|---|---|
| Globe <-> flat map (widest flat zoom: hex 4.7 desktop, 3.2 phone) | A completely different picture | The globe draws the old earth-day photo art (assets/art/earth-day.webp); the flat map draws our generated terrain (assets/terrain.webp). Two sources, two looks. |
| hex 7-11 | Sea: the depth shading and shallow band fade in | seaTex and the shore bands start at hexPx 7. Biggest settled change far out (it covers the whole sea). |
| hex 16-30 (zoom 1.35-2.5) | The ground's character changes, not just its sharpness | The close "detail tiles" (DT) fade in over the far texture. They are generated separately, on their own grid, so the land re-draws in another pattern. |
| hex 28.6 (zoom 2.35) | Strongest ground jump on both devices | Detail size 0 -> 1. Size 0 samples its pattern on a grid 3x coarser than sizes 1-3, so the relief and speckle change shape. The coast outline (fine rings) and borders (band 1) switch at the same moment. |
| hex 56 and 113 (zoom 4.7, 9.4) | Smaller jumps, worst while moving | Detail sizes 1 -> 2 -> 3: each size is generated again. When you arrive the new tiles are not made yet: the old ones are stretched (soft) until the new ones pop in, tile by tile. This, with the one above, is the "Google Earth" effect. |
| Every zoom gesture | The map visibly reloads | While zooming the old picture is drawn scaled; a quick half-resolution render follows; when the zoom stops the full render fades in, then the new detail tiles arrive. Nothing of the next zoom level is made ahead except a 3x3 patch of the next detail size in the middle of the screen. |
| hex 24 / 40 / 48 / 150 | Coast outline detail, coast bleed, border detail | Separate vector levels of detail; mild, mostly lines. |
| Names and markers | Relayout at many points (hex 7.7-12 the most) | Fixed-size labels; part 3's declutter and the one bubble kind redo these. |
| Storm clouds | Dim only to 55% past hex 30, then stay | drawWeather's za; the owner wants them gone earlier. |

The jungle (Amazon near Manaus, at local noon): one flat dark-green mass with no canopy pattern, and tan-brown "mountain" patches in the
middle of the basin (from the hex terrain types), though the basin is flat.

Why close zoom looks smooth and flat (the snow too): the base texture is 5221 px for the whole world (about 7.7 km a pixel at the equator),
stretched up to 32x at the closest zoom; everything finer is generated noise. Mountains come from each hex's terrain type, not real
elevation, so ridges, valleys and snow fields have no real shape.

Also found (to check before tuning the preload): at the widest views the "city refresh" flag (CITY_PEND) never clears in the test browser,
so the paused map renders again every ~1.5 s. If it happens on phones it costs battery and looks like a reload.

## The fix every way shares (no cost)

One texture pyramid from one source: each zoom level is a downscale of the next finer one, so zooming in only adds detail and never swaps
it; the detail tiles use one grid in world space at every size; the far view and the globe are made from the same source; the level you are
on and its neighbours are made ahead and kept in memory (tuned once, on the final texture, as the owner ordered).

## Three ways to make the new texture

- (a) Blender from public-domain data: NOAA ETOPO 2022 elevation (15 arc-seconds, about 450 m; US government, public domain) for real relief,
  lit from the top left; Natural Earth I raster (public domain, painted cartographic colours) for land cover. Snow on real ridges, real
  river valleys, jungle canopy in the Amazon and Congo. Blender 5.3 runs in this cloud as the `bpy` module (CPU Cycles: a 1024 px relief tile
  with sun shadows in about 23 s), so the owner's Mac is not needed. Cost: free. Needs two hosts allowed: www.ngdc.noaa.gov, naciscdn.org.
- (b) Painted with Gemini: tiles of the Ankara and Amazon regions at three zoom levels, from today's map as the guide. Test about 24 pictures,
  about $0.80. Risk: every tile and level is painted on its own, so seams and a different look between levels (the problem we are fixing);
  the whole world at close zoom would be thousands of tiles.
- (c) Mix: (a)'s base, plus about 10 seamless ground swatches painted with Gemini in our style (forest, jungle canopy, farmland, steppe,
  desert, rock, snow, tundra, marsh, urban edge) blended by land type in world space for the close zooms. Test about 20 pictures plus
  checks, about $0.80. Recommended.

File budget: the Dev Build is at 453 of 500 files, so the texture ships as a few large pages (about 16), and a phone loads only the pages in view.

## Texture tests, 10 December (owner 22:25: "Show me the test pictures, Ankara, the Amazon and the snow, before building the full texture")

Every test square is the same frame as a desktop shot of today's map (tools/zoom-probe.js at local noon; hex 12, 31, 150 and 240 px),
drawn in the game's own projection. Pictures: shots/2026-12-10/map-texture/ (one sheet per area: Ankara, the Amazon around Manaus, the
Caucasus around Elbrus for snow; the (b) sheet; the (c) swatches). Tools: tools/map-tex-test.py (data into the frame, colours, the mix),
tools/map-tex-blender.py (Blender lighting), tools/map-tex-gemini.py (the Gemini pictures). Data: NOAA ETOPO 2022 and Natural Earth I
(public domain), fetched by a helper session on the iron-meridian environment, branch claude/mapdata-step1b-1796873631 (mapdata/README.md).

- (a) Blender from public-domain data. Real relief lit from the top left with cast shadows, snow above the real snow line (by latitude,
  less on steep slopes), bare rock on steep high slopes. Natural Earth only gives pale atlas colours, so each of its 13 colours is mapped
  to a natural colour from orbit (jungle, taiga, forest, farmland, steppe, desert, tundra, ice, marsh ...). The sea edge comes from the
  elevation (Natural Earth's coast is simplified into steps). Free. Sharp at far and mid zoom; at the closest zooms, the shippable 1' data
  (about 1.8 km a pixel) is soft.
- (b) Gemini-painted tiles (12 pictures). Beautiful far and mid, but: two neighbouring close tiles painted apart do not meet (the Caucasus
  snow line jumps at the join), it invents geography (Amazon rivers that are not ours, a whole painted city around Ankara, where the game
  draws its own), and each zoom level is painted separately. Not recommended.
- (c) Mix: (a), plus 10 Gemini ground swatches (forest, jungle canopy, farmland, steppe, desert, rock, snow, tundra, marsh, town edge)
  laid in world space by land type, as fine detail (light and shade, a fifth of their colour), each laid twice at two sizes and angles so
  no repeat shows. Adds the detail the data lacks at the closest zooms (the jungle canopy, fields, scree). Recommended.

File size (measured: about 0.7 bits a land pixel in WebP, about what today's terrain.webp has): the world at 1' is about 7 MB in about 16
pages (a phone loads the pages in view); 30" about 28 MB; 15" about 110 MB (not shippable). (c) adds about 2 MB of swatches. An optional
mountain add-on (15" relief for mountain areas only, about 10 MB) gives the sharp close-zoom mountains of the sheets' last column.
Today's terrain.webp: 877 KB. Phone speed is measured in the game after the pick (the texture must be in the game first).

Not in the test pictures: the game's own layers (rivers, borders, names, cities, the player's green tint) and the game's own coastline:
in the game, the land and sea edge comes from the game's coast data, so the texture always meets the sea the game draws. Natural Earth has
no rivers; the game draws its own.

Gemini spent: about $1.70 (22 pictures; the estimate per picture was $0.034, the real cost about $0.07 with the model's thinking tokens;
one reply was lost to a script bug before it was saved and is logged at its estimate). Balance about $15.07.

## In the game: the warm game look on the test areas (10 December; owner 01:41: "I pick the warmer game look (c), with the mountain add-on at the close zooms")

What was built (branch claude/compassionate-cray-r5zl80):
- tools/map-tex-pages.py makes the texture pages: per area five levels, each a picture of a world rectangle in the game's projection, made
  exactly as the approved sheets (way (c), Blender light, the warm grade 'g'). r 1.25, 2.5, 5 texels a map unit from the 1' data over the
  24-degree crop; r 10, 20 from the 15" data (the mountain add-on) over the 4-degree square. Water is filled with the nearest land colour (the
  game draws all water: its coast, lakes, rivers); the outer edge fades out so a test area blends into today's ground. assets/maptex/, 15 files,
  755 KB for the three areas.
- index.html MAP-TEX (mtxDraw): drawn over the far texture and the detail tiles, clipped to the game's land, under the sea; the level the zoom
  wants (device px a map unit, phones counted as 2x) cross-fades into the next finer one; each level loads when first wanted (the next finer one
  from half way) and is kept. `?tex=0`: today's ground (for before/after).
- Colour check (owner: "Check that my green, the enemy red, the borders and the units still stand out clearly on the warm land. If any of them
  get lost, adjust those colours, not the land"): on the lighter warm ground the political tint (a 'color' blend: it keeps the ground's light)
  went pastel: your green pale, an enemy's red salmon (Russia in the Caucasus shots). Fixed in the tint, not the land: over the new ground only
  (through its own edge fade) a coat of the same tint is laid with 'multiply' at 0.5 (MTX.deep), so the green and the red are as deep as on
  today's ground. Borders (country lines, province lines) and units read as before. Roads (pale yellow) are a little weaker on the beige steppe;
  not changed (roads are hands-off except roads round two). The quiet grey tint of other countries takes about half the colour out of the new
  ground (the Amazon jungle reads olive): offered to the owner as an option (a lighter grey over the new ground), not changed.
- The tint's own strength is unchanged (owner, fix-map: every owned province clearly tinted at every zoom), so close in over your own land the
  green still dominates, as today.

Shots (tools/zoom-probe.js --hex 12,31,146.8,240 --noon --war ..., and --q tex=0 for today): shots/2026-12-10/map-texture/
v85-warm-ingame-{ankara,amazon,caucasus}-{desk,phone}.jpg, and the zoom clip v85-warm-zoom-clip-ankara.mp4 (desktop, 57 steps, today | new).

File size:
- Test areas: 755 KB (15 pages).
- The whole world at 1' (r 1.25-5): about 6.7 MB (measured 0.55 bits a land texel, estimated over the game's land mask; about 670 pages of
  512 px if cut that way). The Dev Build is at 453 of 500 files, so the world ships packed: a few pack files (one a level) holding the pages,
  each page decoded on its own; decided in the full-world step.
- The mountain add-on (15", r 10 and 20): measured 0.8-1.0 bits a texel on mountains (about 9 KB a square degree); covering the land with over
  800 m of relief (12% of land by map area) about 17 MB; 8% about 12 MB; 25% about 36 MB. The earlier 10 MB guess was low.
- A phone loads only the pages in view: one area's levels are 0.3-0.4 MB (Ankara 0.28 MB, the Caucasus 0.33 MB, the Amazon 0.14 MB).

Phone speed (tools/map-tex-speed.js: iPhone 14 Pro screen, processor slowed 4x, about a mid-range phone; the median of 5 full map renders,
the render made when a zoom or pan settles, not every frame):

| Zoom | Ankara today | Ankara new | Caucasus today | Caucasus new |
|---|---|---|---|---|
| far (hex 12) | 2249 ms | 2357 ms | 2354 ms | 2432 ms |
| mid (hex 31) | 2090 ms | 1914 ms | 1560 ms | 1994 ms |
| near (hex 147) | 712 ms | 1010 ms | 667 ms | 955 ms |
| closest (hex 240) | 693 ms | 999 ms | 566 ms | 881 ms |

So about +0.1 s far out and +0.3 s close in on the slowed phone (about a quarter of that on a fast phone): the big area pictures drawn
whole and the tint coat's mask. The full world's 512 px pages draw only what is on screen, which takes most of it back. Loading: each page
decodes once, 0.15-1.2 s on the slowed phone, while today's ground stays on screen (no blank). Memory: about 14 MB decoded per area (all
five levels); the world's pages are kept only near the view (the preload item of part 3).

Owner 03:29 (map OK): keep the warm look and the mountain add-on (about 17 MB); green and red stay solid up close with the deepening coat;
other countries' grey lighter over the new ground. Done: over the new ground (the pages' cover, through their edge fade) MTX.grey = 0.85 of
the grey tint of other countries and independents is taken out before the coats, and the deepening coat leaves the grey out, so jungles stay
green and deserts warm; borders still mark the countries. Sheet: shots/2026-12-10/map-texture/v85-warm-grey-lighter.jpg (as sent | lighter;
tools/zoom-probe.js --mtxgrey 0 for the "as sent" side).

## Full world texture (10 December, branch maptex-world)

The approved look on the whole world: way (c), Blender light, warm grade 'g', the 10 Gemini ground swatches already made (no new pictures),
MTX.grey 0.85 and the deepening coat kept (own green and enemy red solid up close). `?tex=0` still shows today's ground.

Data (public domain, in their own folder outside the repo, read with `python3 -I`): ETOPO 2022 60s and Natural Earth I at 1' for r 1.25,
2.5 and 5 (area-averaged by 4, 2, 1 on one world grid, so every page samples the same grid); 157 ETOPO 2022 15" tiles for the mountain add-on
(r 10 and 20).

How (tools):
- tools/map-world-mask.js: the game's own land (its coast rings) at 4 px a map unit. tools/map-world-plan.py: the pages (512 px, one grid for
  all levels, each level's pages a quarter of the coarser one's): every page on land (grown 2 units) at r 1.25-5; the add-on where the land
  has over 800 m of relief within 13' (12.4% of land), faded out over 1 map unit (17.6% of land with the fade, 15% weighted by it).
- tools/map-world-pages.py: regions of 4 x 4 pages with a 160 px apron, the same steps and grade as the test areas, with each texel row's own
  ground size; the mottle and swatch placement in world space and the data on fixed world grids, so pages meet without a seam; water filled
  (push-pull) and clipped to the game's land as before. tools/map-world-all.sh runs it level by level, two workers (one prepares while the
  other's Blender renders). Times on the cloud machine: r 1.25 6 min, r 2.5 18 min, r 5 50 min, r 10 88 min, r 20 236 min.
- tools/map-world-pack.py: each level's pages in one pack file (r 20 in four: the host takes at most 15 MB a file), the page table (MTX_W)
  written into index.html.

Three fixes found on the whole world (not visible in the three test areas):
- Swatch repeats: one swatch tile laid again and again over a wide even ground (the Greenland ice, the Amazon canopy at r 5) showed stripes or a
  grid of dots. A swatch copy only a few texels wide at the equator now fades to its own mean colour, and the tiles' placement is warped
  smoothly in world space so repeats no longer line up.
- Snow on high plateaus: the snow line was one curve by latitude, which put the whole Tibetan plateau (98% of it) and most of the Pamir and
  Karakoram under snow. Below 40 degrees (fading out by 50) the line is now at least the mean height round about (1.25 degree box) + 600 m:
  Tibet is brown with snow on its ranges (3%), the Karakoram 23%, the Pamir 19%, Everest's area 52%; the Alps, the Caucasus, the Andes,
  the Rockies and Greenland are unchanged. tools/map-world-snowfix.py lists the regions it changes (36 of the 499 regions were made again).
- The loader first preloaded the next level over the whole render layer (2-3x the screen: 107-119 pages decoded far out on a phone) and drew
  the map again for every page that arrived (a full render each time). Now a level loaded ahead is fetched over the screen only, and the map
  is drawn again once the pages asked for are in (or every 0.6 s).

Size and files:

| Level | Pages | Size | Files |
|---|---|---|---|
| r 1.25 | 52 | 0.37 MB | 1 |
| r 2.5 | 161 | 1.38 MB | 1 |
| r 5 | 503 | 5.73 MB | 1 |
| r 10 (add-on) | 776 | 13.94 MB | 1 |
| r 20 (add-on) | 2123 | 46.01 MB | 4 |
| all | 3615 | 67.43 MB | 8 |

The world at 1': 7.5 MB (6.7 MB estimated). The mountain add-on: 60 MB, not the 17 MB estimated from the test areas: the world's mountain
pages hold 1.6-2.0 bits a texel, not 0.8-1.0 (rougher ground than the Caucasus and Ankara test areas, and the footprint's fade). Dev Build 472
files (limit 500; the 15 test pages went, 8 packs came), 137.7 MB. A phone fetches only the pages in view (each by its own byte range):
measured 0.5-1.7 MB far out, 0.2-1.6 MB at hex 31, 0-0.5 MB close in.

Loader (index.html MAP-TEX, mtxDraw): a page is asked for by its byte range of the pack; a host that answers with the whole pack instead is
detected (the pack's size) and the pack is kept and sliced; a ranged request that fails or comes back unusable is tried once as a whole-pack
fetch; a pack that fails twice is given up (today's ground stays). Chrome honours ranges on file:// too; whether the published host does is
not known yet (if it does not, a phone fetches a whole pack, up to 14.7 MB, for its first page of that level). Each page is decoded on its
own (createImageBitmap), drawn with its edges snapped to device pixels; a page not in yet shows a piece of the coarser level's page.

Memory: a decoded page is 1 MB (512 x 512 x 4). Kept: the pages in view plus least recently used ones up to 72 on a touch device, 160
otherwise (measured on the phone: 53-64 far out, 72 closer in).

Phone speed (tools/map-tex-speed.js: iPhone 14 Pro screen, processor slowed 4x; the median of 5 full map renders, the render made when a zoom
or pan settles; pages in: from setting the view until every page asked for is in and drawn):

| Zoom | Ankara today / new | Himalaya today / new | Amazon today / new | Pages in (A / H / Am) |
|---|---|---|---|---|
| far (hex 12) | 1560 / 2317 ms | 1295 / 1888 ms | 915 / 1256 ms | 3.3 / 2.6 / 2.4 s |
| mid (hex 31) | 1267 / 1701 ms | 1085 / 1589 ms | 859 / 1293 ms | 2.5 / 2.5 / 2.2 s |
| near (hex 147) | 587 / 1064 ms | 574 / 1080 ms | 551 / 898 ms | 1.5 / 1.5 / 1.2 s |
| closest (hex 240) | 633 / 1095 ms | 599 / 1082 ms | 495 / 756 ms | 1.2 / 1.1 / 0.9 s |

So +0.35-0.75 s a settled render on the slowed phone (about a quarter of that on a fast phone), more than the test areas' +0.1-0.3 s: the
pages now cover all land on screen (two levels while one fades into the next), and the tint's grey removal and deepening coat run over the
whole layer. Not tuned further here; possible later: skip the old detail tiles under the new ground (they are drawn and then covered; they
also carry the sea, which is hands-off), and merge the coats into one pass.

Seams: none seen at the two region corners shot at every zoom (seam-mountains in the Qinling, seam-plains in New Mexico; red ticks mark the
corner) nor between the levels as they fade. Each region fills its own water, but water is under the game's sea everywhere.

Shots (tools/map-world-shots.py, hex 12, 31, 146.8, 240, local noon, desktop 1440 x 900 and iPhone 14 Pro):
shots/2026-12-10/map-world/ on the shots branch: Ankara, the Amazon, the Caucasus (at war with Russia), the Sahara, the Himalaya, Siberia's
Arctic coast (purple: the game's polar night at 72.6 N in mid November), the US Midwest, Southeast Asia, Australia, Karakoram, Pamir, the two
seam corners; Himalaya and Caucasus also with today's ground (-today). r20-texels-caucasus-approved-test-vs-world.jpg: the same spot from the
approved test page and the world page (the same grade); himalaya-phone-hex240-full-size-crop.jpg: the phone at the closest zoom, full size.

Checks: `bash tools/mkpage.sh && node tools/split-golden.js 10 12345`: GOLDEN same, ERRORS none (after the last change).

For the owner:
- The mountain add-on is 60 MB, not about 17 MB (a phone still fetches only the pages in view). Keep it at full quality (as is), or a
  smaller footprint (relief over 1200 m, or r 20 only where the relief is over 1500 m)?
- The snow line fix on high plateaus (Tibet brown with snowy ranges; before, all white): keep?
- On a phone at the closest zooms the grade's paint strokes (the Kuwahara step) show as square patches a few texels wide: the same as the
  approved test pages (crop sheet), magnified about 5x. Keep, or try a smoother finish for r 20 only?
- The settled-render cost on a phone (+0.35-0.75 s on the slowed phone): accept, or a follow-up to win part of it back (above)?
