# Gemini textures on the v85 city buildings: the generation list (11 December)

Owner, 11 Dec 01:06 point 2: "put Gemini textures on those same v85 buildings (walls, roofs, windows), so they look richer. Same shapes, same
sizes and layout as v85, only the surfaces get the Gemini textures." Owner, 11 Dec (later): "Don't stop to ask me about cost, just go ahead."

This file is the list for ONE batch job (tools/gen-art.py, `--batch --review`, 1K square, no automatic redo). The batch was sent and collected on 11 December (see "Result" at the end).

## How the tiles are used (index.html, CTEX: already in the code, drawn today by a code mock with ?ctex=mock)

- The v85 buildings stay exactly as they are (cityPlanGen, c3Bld): footprints, heights, the roof kinds (flat, pitched, glass tower,
  industrial shed, domed hall, stadium), the 11 town styles (C3_STY) and their colours (C3_ROOF, the town's grade, the light per wall).
- A tile is laid over each wall and roof with 'multiply' at the zoom the roof rims appear (kR), fading in with it. So the tile must be
  **light, near-neutral and evenly lit**: the game keeps the town's colour and the sun; the tile adds the pattern and the material
  (windows, frames, courses, joints, balconies, roof tiles, gravel, plant). Dark parts of the tile (glass, joints) darken the wall.
- Wall tile = **4 storeys by 4 window bays** (house and shop: **2 by 2**), repeated by the building's storeys (1.7 height units each)
  and bays (1.5 length units each), bottom row on the ground. The tile's windows replace the drawn window rows (so "windows" are in the
  wall tiles; the night lights stay the plan's own).
- Roof tile: flat roofs one tile per 6 length units each way; pitched roofs with the rows running along the eaves.
- Which tile a building takes (ctexFam): roof kind, height, lot kind (houses, rows, slabs) and its town's style, grouped in 6 regions:

| Region key | C3 styles (towns) | Examples |
|---|---|---|
| west | euro, na, aus | Brussels, Ankara and Istanbul (both set to euro), Paris, New York, Sydney |
| east | soviet, plan | Moscow, Kyiv, Almaty, Brasilia, Canberra, Abuja |
| mena | old, gulf (and the dry palette) | Cairo, Tehran, Riyadh, Dubai, Delhi |
| asia | asia | Beijing, Tokyo, Seoul |
| warm | latin, tropic | Mexico City, Rio, Bangkok, Manila |
| africa | africa | Lagos, Nairobi, Kinshasa |

Families per building (today's mock mapping, ctexFam; the Gemini tiles take the same slots):
- house (bungalows, houses, row and edge houses, under 2.2 high): `<region>-house` wall, `<region>-pitched` roof (flat-roofed homes: `<region>-flat`)
- shop (low flat blocks under 2.2): `<region>-shop` wall, `<region>-flat` roof
- low blocks (2.2 to 5.5): `<region>-low` wall; mid blocks (5.5 to 9, slabs): `<region>-mid`; high blocks (9 and over, not glass): `<region>-high`; roofs `<region>-flat` or the shared `plant`
- glass towers (b.t 2): shared `glass` (and `glass2` for the tallest); roof shared `plant`
- industrial sheds (b.t 3): shared `metal` or `oldbrick`; roof shared `metalroof`
- offices among the mid and high blocks (by seed): shared `ribbon` and `stone`
- domed halls and stadiums: no tile (as now)

## The batch: 51 tiles + 3 crane pictures = 54 pictures

Names follow gen-art.py: `building(name)` is the name up to the last hyphen, so the batch job sets the style paragraph by that prefix:
`STYLES['c85f-<region>'] = C85_FACADE` and `STYLES['c85r-<region>'] = C85_ROOF` for region in west, east, mena, asia, warm, africa, all
(`all` = the shared tiles). Out: `assets/art-src/ba-c85*.png`. No reference pictures for the tiles. One try each; a flagged tile is shown
to the owner, never redone automatically (ART-1, ART-5).

### C85_FACADE (appended to every wall prompt)

> Style: a seamless, tileable texture of a building's outer wall for a 3D strategy game, seen exactly straight on as a flat orthographic
> elevation, with no perspective and no vanishing lines. The wall fills the whole square from edge to edge and its pattern runs on past all
> four edges, so the square repeats left-right and up-down with no visible seam: no ground, no sky, no roof edge, no building corner, no
> frame or border. Light, soft, perfectly even daylight with no cast shadows, no shading gradient and no vignette; the wall colours are
> pale and slightly desaturated so the game can tint them, and the window glass is a darker neutral blue-grey. Realistic, lightly weathered
> materials with clean, simple shapes that stay readable when the square is shown very small. An original, generic design that is not any
> real building. No text, no letters, no numbers, no signs, no logos, no flags, no people, no plants, no watermark.

### C85_ROOF (appended to every roof prompt)

> Style: a seamless, tileable texture of a roof surface for a 3D strategy game, seen from directly above as a flat orthographic view. The
> roof surface fills the whole square from edge to edge and its pattern runs on past all four edges, so the square repeats in both
> directions with no visible seam: no roof edge, no parapet, no wall, no ground, no frame or border. Light, soft, perfectly even daylight
> with no cast shadows and no shading gradient; pale, slightly desaturated colours so the game can tint them. Realistic, lightly weathered
> materials with clean shapes that stay readable when shown very small. An original, generic design. No text, no letters, no numbers, no
> symbols, no logos, no people, no watermark.

### Regional walls (6 regions x 5 = 30)

Every 4x4 wall says "exactly four storeys high and four window bays wide, every storey the same height and every bay the same width, the
windows in a perfectly regular grid"; every 2x2 wall says "exactly two storeys high and two bays wide" (written out in each prompt below).

| Name | Subject prompt |
|---|---|
| c85f-west-house | The side wall of a small European family house, exactly two storeys high and two bays wide: pale painted render over a low band of grey stone at the bottom, one front door and one window on the ground floor, two windows upstairs, white window frames, dark glass. |
| c85f-west-shop | The front of a two-storey row of small European shops, exactly two storeys high and two shop bays wide: two wide dark shop windows with glazed doors under plain fabric awnings in muted grey-green and dull red on the ground floor, plain pale render with two windows above each shop. |
| c85f-west-low | The wall of a European town apartment building in pale buff brick, exactly four storeys high and four window bays wide: sixteen tall windows with white frames and thin stone sills, a thin darker brick band between storeys, every storey the same height and every bay the same width, the windows in a perfectly regular grid. |
| c85f-west-mid | The wall of a European mid-rise apartment building in smooth pale cream render, exactly four storeys high and four window bays wide: square windows with grey frames and a small shallow balcony with a slim metal railing under every second window, every storey the same height and every bay the same width, the windows in a perfectly regular grid. |
| c85f-west-high | The wall of a modern European residential tower, exactly four storeys high and four bays wide: continuous white concrete balcony slabs with pale frosted glass railings along every storey, floor-to-ceiling dark windows and light wall panels behind them in a perfectly regular rhythm. |
| c85f-east-house | The side wall of a small Eastern European village house, exactly two storeys high and two bays wide: pale lime-washed render, simple wooden window frames painted light grey, a plain door on the ground floor, two windows upstairs. |
| c85f-east-shop | The front of a two-storey Eastern European corner shop block, exactly two storeys high and two shop bays wide: a ground floor of wide dark shop windows with a plain light-grey fascia band above them, pale concrete render with two windows above each shop. |
| c85f-east-low | The wall of a 1950s Eastern European apartment building, exactly four storeys high and four window bays wide: pale ochre-grey render, tall double windows with light frames, a thin cornice line between storeys, every storey the same height and every bay the same width, the windows in a perfectly regular grid. |
| c85f-east-mid | The wall of a prefabricated concrete panel housing block, exactly four storeys high and four bays wide: large pale grey concrete panels with thin visible joints between them, one wide window with a dark frame in the middle of each panel, the panel grid and the windows perfectly regular. |
| c85f-east-high | The wall of a tall concrete panel residential tower, exactly four storeys high and four bays wide: pale panels with thin joints, a narrow glazed loggia in every second bay with a light concrete parapet, dark windows in the other bays, perfectly regular. |
| c85f-mena-house | The side wall of a small Middle Eastern house, exactly two storeys high and two bays wide: smooth pale sand-coloured render, small deep-set windows with simple wooden shutters, a plain arched doorway on the ground floor, a thin plain parapet line at the top edge of the tile. |
| c85f-mena-shop | The front of a two-storey row of small Middle Eastern shops, exactly two storeys high and two shop bays wide: two wide shop openings with pale metal roll-up shutters half raised over dark interiors on the ground floor, pale sand render with two small windows above each shop. |
| c85f-mena-low | The wall of a Middle Eastern apartment building, exactly four storeys high and four window bays wide: smooth pale sand render, rectangular windows with simple light wooden screens of thin slats, small shallow balconies on alternating bays, every storey the same height and every bay the same width, perfectly regular. |
| c85f-mena-mid | The wall of a mid-rise apartment block in a hot dry city, exactly four storeys high and four bays wide: pale beige render, deep-set windows shaded by thin concrete fins and small sun hoods over each window, every storey the same height and every bay the same width, perfectly regular. |
| c85f-mena-high | The wall of a modern residential tower in a hot dry city, exactly four storeys high and four bays wide: pale stone-coloured panels framing tall dark windows, a thin horizontal sunshade ledge above every storey, perfectly regular. |
| c85f-asia-house | The side wall of a small East Asian town house, exactly two storeys high and two bays wide: pale grey render with a light timber-coloured band at the floor line, sliding windows with thin dark frames, a plain door on the ground floor. |
| c85f-asia-shop | The front of a two-storey East Asian row of small shops, exactly two storeys high and two shop bays wide: wide dark glass shop fronts with plain light grey canopies on the ground floor, pale tiled wall with two windows above each shop. |
| c85f-asia-low | The wall of an East Asian apartment building clad in small pale grey-white square tiles, exactly four storeys high and four window bays wide: windows with thin aluminium frames and small air-conditioning units on brackets under every second window, every storey the same height and every bay the same width, perfectly regular. |
| c85f-asia-mid | The wall of an East Asian mid-rise apartment slab, exactly four storeys high and four bays wide: light grey walls with enclosed glazed balconies with pale railings in every bay, thin horizontal lines at each floor, perfectly regular. |
| c85f-asia-high | The wall of an East Asian high-rise apartment tower, exactly four storeys high and four bays wide: pale beige and light grey panels with long horizontal window bands and enclosed balconies with white frames, perfectly regular. |
| c85f-warm-house | The side wall of a small house in a warm Latin American or tropical town, exactly two storeys high and two bays wide: pale pastel-tinted render, tall windows with light wooden louvred shutters folded open, a plain door on the ground floor. |
| c85f-warm-shop | The front of a two-storey row of small shops in a warm town, exactly two storeys high and two shop bays wide: wide dark shop openings under a plain light concrete canopy on the ground floor, pale pastel render with two windows with small balconies above each shop. |
| c85f-warm-low | The wall of a low apartment building in a warm city, exactly four storeys high and four window bays wide: pale pastel-tinted render, tall windows with louvred shutters, small balconies with simple iron railings on alternating storeys, every storey the same height and every bay the same width, perfectly regular. |
| c85f-warm-mid | The wall of a mid-rise apartment block in a warm city, exactly four storeys high and four bays wide: pale render with deep continuous balconies along every storey, light concrete railings, dark windows and doors behind them, perfectly regular. |
| c85f-warm-high | The wall of a residential tower in a warm humid city, exactly four storeys high and four bays wide: white concrete frame with dark windows, deep shading balconies on every storey with pale railings, perfectly regular. |
| c85f-africa-house | The side wall of a small house in an African town, exactly two storeys high and two bays wide: pale painted render over a slightly darker plinth, simple metal-framed windows with light grilles, a plain door on the ground floor. |
| c85f-africa-shop | The front of a two-storey row of small shops in an African town, exactly two storeys high and two shop bays wide: wide dark shop openings with pale steel security grilles folded open under a plain concrete overhang, pale render with two windows above each shop. |
| c85f-africa-low | The wall of a low apartment building in an African city, exactly four storeys high and four window bays wide: pale painted render, windows with light metal grilles, small concrete balconies on alternating bays, every storey the same height and every bay the same width, perfectly regular. |
| c85f-africa-mid | The wall of a mid-rise apartment block in an African city, exactly four storeys high and four bays wide: pale concrete with a regular grid of square windows set in shallow frames and thin horizontal sunshades above them, perfectly regular. |
| c85f-africa-high | The wall of a modern office or residential tower in an African city, exactly four storeys high and four bays wide: pale concrete frame and dark glass, slim vertical concrete fins between bays, perfectly regular. |

### Shared walls (6)

| Name | Subject prompt |
|---|---|
| c85f-all-glass | A glass curtain wall of a modern office tower, exactly four storeys high and four bays wide: large pale blue-grey glass panes held by thin silver mullions, a slightly darker opaque band at each floor slab, perfectly regular. |
| c85f-all-glass2 | A glass curtain wall of a skyscraper, exactly four storeys high and four bays wide: pale silver-green glass in tall narrow panes with slim vertical mullions, every second mullion a slightly deeper fin, faint lines at each floor, perfectly regular. |
| c85f-all-ribbon | The wall of a 1970s office building, exactly four storeys high and four bays wide: continuous horizontal ribbon windows of dark glass across each storey, separated by smooth pale concrete bands of equal height, thin vertical window frames dividing each bay. |
| c85f-all-stone | The wall of a stone-clad office building, exactly four storeys high and four bays wide: pale sand-coloured stone panels framing tall recessed windows of dark glass, the stone grid perfectly regular. |
| c85f-all-metal | The wall of a modern warehouse or factory, exactly two storeys high and four bays wide: vertical ribbed pale grey metal cladding with faint seams between the sheets and one thin strip of translucent windows high up near the top of the square, perfectly regular. |
| c85f-all-oldbrick | The wall of an old industrial mill in muted red-brown brick, exactly four storeys high and four bays wide: tall windows with shallow arched brick tops and small-paned steel frames, brick pilasters between the bays, a thin stone band at each floor, perfectly regular. |

(c85f-all-metal is 2 storeys by 4 bays: CTEX_SB gets `metal:[2, 4]` when the tiles are wired.)

### Regional roofs (6 regions x 2 = 12)

| Name | Subject prompt |
|---|---|
| c85r-west-flat | A flat roof of fine pale grey gravel over a membrane, faint darker patches and a few thin straight seams showing through. |
| c85r-west-pitched | A pitched roof of clay tiles in straight overlapping rows running left to right, muted terracotta to brown, slight natural variation between tiles. |
| c85r-east-flat | A flat roof of pale grey bitumen sheets with thin overlapping seams and a few small round vent caps, evenly spread. |
| c85r-east-pitched | A pitched roof of pale grey corrugated fibre-cement sheets, the corrugations running from top to bottom, faint overlaps between sheets. |
| c85r-mena-flat | A flat roof terrace of pale sand-coloured square concrete tiles with thin joints, a few small water tanks and pipes evenly spread. |
| c85r-mena-pitched | A low-pitched roof of pale sandy clay tiles in straight overlapping rows running left to right, sun-bleached, slight variation between tiles. |
| c85r-asia-flat | A flat roof of pale grey concrete with neat rows of small solar water heaters and thin pipes, evenly spread. |
| c85r-asia-pitched | A pitched roof of grey glazed clay tiles in straight curved rows running left to right, slight blue-grey variation. |
| c85r-warm-flat | A flat roof of pale weathered concrete with a few small water tanks and a low parapet-free surface, faint stains. |
| c85r-warm-pitched | A pitched roof of orange-terracotta barrel tiles in straight rows running left to right, sun-faded, slight variation. |
| c85r-africa-flat | A flat roof of pale weathered concrete with faint patches and a few small water tanks evenly spread. |
| c85r-africa-pitched | A pitched roof of corrugated metal sheets in light grey and faded rust tones, the corrugations running from top to bottom. |

### Shared roofs (3)

| Name | Subject prompt |
|---|---|
| c85r-all-plant | A flat roof of light grey membrane with small rooftop equipment: square air-conditioning units with round fans, short vent pipes and low metal ducts, small and evenly spread. |
| c85r-all-metalroof | A roof of ribbed pale grey corrugated metal sheets, the ribs running straight from top to bottom, faint overlaps between the sheets. |
| c85r-all-skylight | A flat light grey roof with rows of rectangular skylights of pale bluish frosted glass in metal frames, evenly spaced. |

(slate is folded into the regional pitched roofs; the code's `r-slate` slot takes c85r-east-pitched or c85r-west-pitched by region.)

### Point 10 (b): the crane as a Gemini picture (3)

Style: STYLE_V2 (the city building pictures' camera and light), `--ref ba-construction-2.png` (the construction picture as the style
anchor). Cut out with tools/cutout-angled.py into assets/art/bn-crane2-*.webp, packed with the tiles' sheet. Prefix `c85crane`
(STYLES['c85crane'] = STYLE_V2).

| Name | Subject prompt |
|---|---|
| c85crane-tower | A single tall yellow tower crane standing alone: a square steel lattice mast, a long horizontal lattice jib pointing to the left with a trolley and a hanging hook block on a thin steel cable, a short counter-jib to the right with grey concrete counterweight blocks, a small operator cab at the top of the mast, on a square concrete base. Nothing else in the picture. |
| c85crane-luff | A single luffing-jib construction crane standing alone: a slim red and white steel lattice mast and a long lattice jib raised steeply at about sixty degrees toward the upper left, a hook block hanging on a thin cable from its tip, a compact machinery deck and cab at the top of the mast, on a square concrete base. Nothing else in the picture. |
| c85crane-mobile | A single mobile crane truck standing alone: a yellow four-axle crane truck with its outriggers extended onto small pads and its telescopic boom raised toward the upper left, a hook block hanging on a thin cable from the boom's tip. Nothing else in the picture. |

A picture crane cannot slew: in the game it would stand still with only its hook and load swinging (code), mirrored per site.

## On the build (Cloudflare: 20,000 files, 25 MiB a file)

- Tiles prepared to **256 px (walls) and 128 px (roofs)**, made seamless where Gemini left a seam, packed with the 3 cranes in ONE lossless
  or q90 webp sheet `assets/art/c85-atlas.webp` (about 1-1.5 MB). Build: **+1 file** (today's Cloudflare build: 4,556 files), far under
  25 MiB. The sources (`assets/art-src/ba-c85*.png`, about 1.5 MB each, ~80 MB in all) are not in the build (SKIP_ASSETS art-src).
- The sheet is fetched only when the textures are on (as cb-atlas.webp is only when the picture cities are on).

## Cost (estimate; the prices in tools/gen-art.py; the real bill is in Google AI Studio)

What textures really cost: the round-3 job's 28 wall and roof tiles (assets/art-src/gen-art-log.jsonl on cities3d-1210) were estimated at
$0.017 each in a batch but logged **$0.026 to $0.062, median about $0.040**, because the model's thinking tokens count as output
(about 1,000-2,000 a tile). The check (`--review`) logged about $0.002 each.

| | pictures | each | total |
|---|---|---|---|
| tiles, one batch | 51 | about $0.042 | about $2.14 |
| cranes, same batch (one reference picture each) | 3 | about $0.045 | about $0.14 |
| the check (--review) | 54 | about $0.002 | about $0.11 |
| **total** | **54** | | **about $2.40 (range $1.50 to $3.50)** |

Balance about $9 now: about **$6.60 after** (worst case about $5.50). It does not use the balance up and stays above the $5 floor and
inside the $12 per-job stop. gen-art.py's own guard runs before the batch.

## Not in this batch

- Damage stages (burning, stage 1, stage 2, rubble): the one later job after the owner OKs the restored v85 cities (owner 02:02).
- Night window tiles: the plan's own night lights stay.

## Result (11 December: the batch was run)

54 of 54 pictures came back (51 tiles in one batch, 3 cranes in a second batch with `--ref ba-construction-2.png`), 1K square, one try each,
none redone. Sources: `assets/art-src/ba-c85*.png`, each with its `.review.txt` (the check's PASS or FLAG and reasons). The check for the
tiles is its own checklist in gen-art.py (C85_REVIEW: subject and counts, tileable, even light, no markings, original); the cranes use the
building check. Cost from `assets/art-src/gen-art-log.jsonl`: 54 pictures about $2.27 and 54 checks about $0.14, **about $2.41 in all**
(estimate in this file: $2.40). Check verdicts: 18 PASS, 36 FLAG. A FLAG is a note for the owner, not a failure; see the weak list below.

### The sheet: `assets/art/c85-atlas.webp` (+ `assets/art/c85-atlas.json`)

Built by `python3 -I tools/build-c85-atlas.py` (no API call), 1536 x 2304 px, lossy webp q90 with alpha, about 484 KB. The tiles are only shrunk
(Lanczos); no seam was repaired (blending would ghost the regular window grids), so any seam Gemini left stays.

| Block | Tiles | Size each | Position (x, y) |
|---|---|---|---|
| walls `c85f-*` | 36 (6 regions x 5, plus 6 shared), names sorted | 256 x 256 | 6 per row, row r at y = 256 r, rows 0-5 (y 0-1535) |
| roofs `c85r-*` | 15 (6 regions x 2, plus 3 shared), names sorted | 128 x 128 | 12 per row, y = 1536 and 1664 |
| cranes `c85crane-*` | 3 (luff, mobile, tower) | cut out, long side 512, centred in a 512 x 512 cell | y = 1792, x = 0, 512, 1024 |

`c85-atlas.json` is `{"sheet": "c85-atlas.webp", "w": 1536, "h": 2304, "tiles": {"<name>": [x, y, w, h], ...}}` with the full picture names
(`c85f-west-house` ...). The crane rectangles are the cut-out's own size inside its cell. The crane cut-out is `tools/c85-cutout.py` (background
and shadow cleared, pockets inside the jib cleared; the luffing crane's long cast shadow is removed by position; the mobile crane keeps a
soft translucent shadow under it). Walls are viewed 4 storeys by 4 bays unless the name says house or shop (2 by 2) or `all-metal` (2 by 4).

### Weak pictures (not redone: the owner decides)

Wrong storey or bay count (the tile repeat would not match the code's 4 x 4 or 2 x 2):
- `c85f-asia-high` (eight storeys, a mixed pattern), `c85f-asia-mid` (six), `c85f-east-mid` (six), `c85f-warm-mid` (six)
- `c85f-east-shop`, `c85f-warm-shop`, `c85f-west-shop` (three storeys, not two)
- `c85f-all-glass2` (not four bays across), `c85f-all-ribbon` (uneven bands between the window rows)

Do not tile well vertically (a door, plinth, parapet, awning or balcony cut at the top or bottom edge; the 2 x 2 houses and shops all have a
ground floor, so the door row repeats): `c85f-africa-house`, `c85f-asia-house`, `c85f-east-house`, `c85f-mena-house`, `c85f-warm-house`
(also one shutter closed), `c85f-west-house`, `c85f-africa-shop`, `c85f-asia-shop`, `c85f-mena-shop`, `c85f-africa-low`, `c85f-warm-low`,
`c85f-west-low`, `c85f-west-mid`, `c85f-africa-high`, `c85f-mena-high`.

Visible cast shadows (the multiply layer would darken them twice): `c85f-africa-mid`, `c85f-mena-mid`, `c85f-warm-high`, `c85f-all-oldbrick`
(and lightly the balconies and awnings of several of the above), `c85r-mena-flat`.

Roofs: `c85r-all-skylight` reads as a window wall rather than skylights on a roof; `c85r-all-plant`, `c85r-east-flat` (cut-off items at the
edges), `c85r-warm-flat` and `c85r-west-pitched` (faint internal seam lines) are flagged; `c85r-asia-flat` is busy.

Cranes: `c85crane-mobile` has three axles, not four, and is framed looser than the others (about 70 percent of the frame); `c85crane-tower`
and `c85crane-luff` passed.

No picture has visible text, a watermark or a drawn outline.

## Wiring (11 December: the tiles in the game)

The Gemini tiles are the default for the v85 look. No picture was redone or retouched: the code only picks which part of a tile repeats.

- **Flags.** Default (no flag): v85 buildings with the Gemini tiles. `?ctex=0`: plain v85 (the drawn window rows, as on master v85).
  `?ctex=mock`: the code mock (no picture). `?city=v88` (or `?cb=all`): today's picture cities, never textured. `?citylv=1`: v85 buildings
  with sizes by level (parked: the owner chose v85 fixed sizes). If the sheet fails to load, the towns stay plain v85.
- **Loading.** `assets/art/c85-atlas.webp` (about 484 KB) is fetched once at start; its map is inlined in index.html (`C85_ATLAS`, the
  `c85` prefix dropped), so `c85-atlas.json` is not fetched (it stays for the tools). Until the sheet is in, towns draw plain; when it
  arrives the towns already baked are baked again once.
- **Brightness.** Each tile is scaled so the brightest channel of its middle colour is 248 of 255 (hue kept, no clipping in the middle
  tones): the tiles came back at different brightness, and as a 'multiply' layer a darker tile would darken its walls. Textured walls still
  read a little darker than the plain ones (the windows and frames are darker than a plain wall).
- **Region and family.** `C85_REG` maps the 11 town styles to the 6 regions (table above); `ctexFamG` picks the wall and roof as the
  table "Families per building" says, with these details: industrial sheds `all-oldbrick` about 1 in 4 (else `all-metal`); glass towers
  15 and over `all-glass2` about half the time; offices `all-ribbon` 1 in 5 of the mid blocks, `all-stone` 1 in 4 of the high blocks;
  `r-all-plant` on half the low blocks, all glass towers and the high blocks. Domed halls and stadiums: no tile.
- **Not used:** `c85r-all-skylight` (it reads as a window wall) and `c85crane-mobile` (flagged; the tower crane was the one in the
  construction option `?cons=g`, removed 12 Dec; the luffing crane was not used either).
- **Zoom.** As the mock: the tiles come in with the roof rims (kR) and fade in with them; each tile has halved copies so a small wall
  never shimmers.

### How each wall tile is laid (`C85_CUT`, read by hand from each picture)

`C85_CUT[name] = [bays across, band top, band bottom, storeys in the band, ground-floor top (0: none)]`, in the tile's 256 px.
A wall of ns storeys and nb bays: with a ground floor, the ground floor is drawn once at the foot (one storey high) and the band repeats
over the other ns-1 storeys; without one, the whole tile repeats over all ns storeys. The band's storey count is the picture's own, so a
tile with 6 or 8 storeys (not the asked 4) still lays one picture storey per building storey; nothing is stretched.

| Tiles | Laid as |
|---|---|
| all 6 `*-house` | 2 bays; ground floor (door) once at the foot, the upper storey (y 0-128) repeated: the door row no longer repeats |
| `africa-shop`, `mena-shop`, `asia-shop` | 4 bays; shop front once, the one storey above it repeated |
| `east-shop`, `warm-shop` | 4 bays; shop front once (from y 170 and 130), the two storeys above repeated |
| `west-shop` | 4 bays; shop front once (from y 125), the two storeys above (y 0-120) repeated |
| `asia-high` | 8 storeys x 4 bays, repeated whole |
| `asia-mid`, `east-mid`, `warm-mid` | 6 storeys x 4 bays, repeated whole |
| `all-metal` | 2 storeys x 4 bays, repeated whole |
| every other wall (`*-low`, `*-mid`, `*-high`, `all-glass`, `all-glass2`, `all-oldbrick`, `all-ribbon`, `all-stone`) | 4 storeys x 4 bays, repeated whole |
| roofs (all 15 but skylight) | repeated whole (flat: one tile per 6 length units; pitched: rows along the eaves) |

Left as Gemini drew them (the owner decides on redos): the seams and cut parapets or plinths of the "do not tile well vertically" list on
the `*-low`, `*-mid` and `*-high` tiles (taking a band out of these would change their storey rhythm), the cast shadows, `all-glass2`'s bay
count and `all-ribbon`'s uneven bands. The sheet `python3 -I tools/c85-tile-cuts.py <out.jpg>` shows each tile with its band and ground
floor marked and a wall of 6 storeys by 8 bays built from it as the game does.

## Point 10: construction (decided 12 Dec; the options are gone)

The owner's words, 12 Dec: "C2, construction: keep today's stages (dirt pad, then the concrete frame going up, with today's crane), but
sharper, with more pixels. Take out the yellow ring. Drop options 1, 2, 3 and g."
- The `?cons=1|2|3|g` options and their code (the code-drawn site, the three code cranes, the Gemini crane picture's use, the trucks and
  dust) are removed. The atlas's `c85crane-*` tiles stay in the atlas, unused.
- Today's stages stay: the dug plot (bnSiteGround), then the three site pictures `bn-build-1..3` (the dug site with its crane, the frame in
  scaffolding, the bare frame) with the cross-fade and the puff of dust, and the picture crane behind a level going up.
- Sharper: the pictures are cut again from the 1024 px sources (assets/art-src/ba-construction-1..3.png) at 768 px on the long side (were
  256) by `python3 -I tools/cutout-angled.py assets/art-src assets/art ba-construction-1 ba-construction-2 ba-construction-3 --px=768
  --meta=tools/bn-meta.json --embed` (same cut, same anchors); the crane `bn-crane` at 400 px (was 160) by tools/crop-crane.py. The map's
  picture cache (bnPic) makes them at the device-pixel size, up to the file's size, so a phone at 3x no longer stretches a 256 px picture.
- The yellow progress ring is gone everywhere (the building sites, the Mercenary Outpost's and Field Hospital's sites, a level going up). The
  progress shows in the building's panel row; no new UI.
- Video of a build from dirt pad to finished: shots-cityfix-1212 (not committed).

## Round 2 (12 December, job ctex2-1212): bolder tiles that read at the play zoom

Owner, 12 Dec (C5 answer, verbatim): "C5: textured v85 wins. Make the textures stronger: bolder, more detailed walls and roofs, clearer windows,
roof tiles and regional colours, so they show at normal zoom, not only zoomed right in. This covers C3 and C4: redo every weak tile, and don't let
them come out darker than plain v85. The Gemini cost is fine, don't stop to ask."

### The new pictures (all 50 tiles the game uses; one batch, no automatic redo)

- Every wall and roof tile the game uses was drawn again (50: the 36 weak ones and the 14 that passed, which were as pale and fine-grained as
  the weak ones and did not read at the play zoom either; `c85r-all-skylight` is not used, so not redrawn; the cranes are not part of this).
  Words: tools/gen-art.py "ROUND 2" (`C85_FACADE`, `C85_FACADE_GF` for houses and shops, `C85_ROOF`, the subjects; the first round's words
  are kept there as `*_V1` and in the tables above). What changed in the words: **bold and graphic, readable at 24 px** (16 px for roofs);
  large windows (half a bay by half a storey) of very dark glass with thick light frames and sills; **one clear, medium-light regional wall
  colour** (not white, not pale grey); every storey and bay identical; for houses and shops two storeys, each exactly half the square, the
  ground floor below. Regional colours by region, for example: west warm cream, honey-buff brick, terracotta roofs in 8 rows; east ochre
  Stalin-era render, light grey panel blocks with blue or red tile bands, green standing-seam metal roofs; mena sand and limestone with
  turquoise shutters and wooden screens, roof terraces with water tanks; asia white tile cladding with air-conditioners, blue-grey glazed
  roofs, rooftop solar heaters; warm coral, apricot and turquoise render with green shutters, orange barrel tiles; africa terracotta-orange
  and pale yellow render with white grilles and blue doors, rust-and-grey corrugated roofs, black water tanks.
- Made with `python3 -I tools/gen-art.py --batch --review <C85_NAMES2>`; the new pictures sit next to the first ones as
  `assets/art-src/ba-c85*.v2.png`. **Cost: 50 pictures about $2.16 + 17 checks about $0.05 = about $2.22** (gen-art-log.jsonl). The batch was
  sent while the tool's estimate was under the $5 floor (the owner's "the Gemini cost is fine"); the owner's real balance came in afterwards
  ($25.96 after his top-up) and the guard was re-based on it, so the spend is inside it. The checks of the last 33 were not run (stopped to
  spend nothing more at the time); every tile was looked at by eye instead.
- Judged by eye (sheets in the job's shots): all 50 kept, none redrawn. The checker's flags were small stylised shadows under the sills
  (harmless with the new blend), storey counts and edges that do not tile (both solved by the cut below), `west-shop` drawn with two storeys
  over the shops (only the one above them is used).

### Each tile cut to its exact repeat (tools/c85-prep.py, no API call)

Gemini's walls are regular, but their edges rarely tile and the storey count drifts. `tools/c85-prep.py` measures each picture's own rhythm
(autocorrelation of its rows' and columns' brightness) and cuts a block of exactly **2 storeys by 2 bays** from the middle, its edges in the light
wall between window rows and between windows, so it repeats with no seam and a wall's foot is a floor line. Houses and shops: the line between
the storeys is found near the middle; the upper storey (blended top to bottom over a few rows) is the band that repeats, the ground floor is drawn
once at the foot (no repeated doors or shop fronts, as before); left and right edges blended over a narrow strip. The warehouse wall (two
storeys in the picture, too tall to measure) is used whole, edges blended. Roofs: a whole number of their rows, sheets or joints is cut from the
middle (a roof with no clear rhythm is made seamless by blending with itself shifted by half). Out: `assets/art-src/c85-prep/<name>.png` and the
notes `assets/art-src/c85-prep.json`; `tools/build-c85-atlas.py` takes the cut tiles and prints the new `C85_CUT` (walls `[2, 0, 256, 2, 0]`,
houses `[2, 0, 128, 1, 128]`, shops `[4, 0, 128, 1, 128]`, warehouse `[4, 0, 256, 2, 0]`). The sheet keeps its layout (same rectangles,
`C85_ATLAS` unchanged), one webp, about 415 KB (was 484 KB).

### How the tiles are laid now (index.html, CTEX)

- **Blend: 'hard-light' instead of 'multiply'.** Multiply can only darken, which is why the first round read darker than plain v85. Each tile is
  now a detail layer whose middle tone is brought to 0.5, where hard-light leaves the wall as it is: the town keeps its colours, its grade and
  the sun on each face, the dark glass and joints darken, the frames, sills and slabs lighten, and the tile's regional hue tints the surface
  (kept moderate: `CTEX_SAT` walls 0.6, roofs 0.5 of the picture's own colour; `CTEX_AMP` tones the lights down more than the darks, roofs
  calmer than walls).
- **Never darker than plain:** each copy of a tile is lifted (the same amount on every channel) until a mid-tone wall under it comes out
  `CTEX_LIFT` = 1.015 times as light as without it (`ctexTone`).
- **Readable at the play zoom:** the far copies (halvings) of a wall tile get more contrast the more they are shrunk (`CTEX_BOOST` 1 to 1.7:
  what averaging takes out of a window grid); where a storey would be under 4.5 bake px the window rhythm is laid twice (four times) as big
  (`CTEX_SMIN`), and a pitched roof's rows are laid at 4 of length a tile (was 1.5) and doubled where a tile would be under 22 bake px
  (`CTEX_RMIN`), so windows and roof rows stay a few px instead of greying out. Flat roofs keep their size and no extra contrast (calm).
- Unchanged: shapes, sizes, layout, levels, the families per building (`ctexFamG`), the fade-in with the roof rims (kR), `?ctex=0` (plain v85),
  `?ctex=mock`, `?city=v88`.

### Measured (12 December)

- **Brightness, textured against plain v85 (`?ctex=0`), same views** (mean luminance 0-255 of the pixels the textures change; local noon;
  desktop 1600x900 at 2x / phone): Ankara hex 100, 146.8, 240: +11.0, +12.4, +13.6 / +12.5, +12.7, +13.9; Istanbul +11.2, +12.2, +14.5 /
  +12.4, +13.6, +15.7; Brussels +12.5, +12.5, +14.1 / +13.0, +13.5, +14.8; Seoul +12.1, +12.6, +13.5 / +14.2, +10.4, +15.8; Lagos +4.0, +3.3,
  +13.0 / +9.1, +14.1, +15.7. Never darker; the whole-screen mean is also at or above plain in every view. The first round's textures were 5 to
  10 darker than plain in the same views. At the opening zoom the textures are not drawn yet (as before), so that view is unchanged.
- **Phone frame time** (emulated iPhone 14 Pro, CPU slowed 4x, Istanbul at hex 146.8, pan + redraw + 1-pixel read, 3 runs x 85 frames, run
  twice each, alternating, on a busy machine): first round 51.6 and 42.6 ms median (95%: 135 and 119 ms); round 2 45.7 and 51.0 ms (95%: 139
  and 151 ms). The same within the noise of the machine: the tiles are laid once into the town bakes, and a hard-light copy costs what a
  multiply copy did.
- Checks: golden `node tools/split-golden.js 10 12345` the same; the browser shots with no page errors; `node tools/build.js --cloudflare` passes.

## Round 1 is back; round 2 behind `?ctex=r2` (12 December, 07:10)

Owner, 12 Dec 07:10: "The round 2 city textures (ctex2-1212, live since last night) look ugly. Switch the game back to the round 1 textures: the
"before" column on shots/2026-12-12/ctex2/ctex2-istanbul-desk.jpg. Keep round 2 behind a switch; delete nothing."

- **Default = round 1:** `assets/art/c85-atlas.webp` is the round 1 sheet again, its tiles laid with 'multiply' as before (cuts `C85_CUT_R1`, roof
  rows 1.5 of length). Its map is unchanged and inlined (`C85_ATLAS`).
- **Round 2 = `?ctex=r2`:** its sheet is `assets/art/c85-atlas-r2.webp` (map `c85-atlas-r2.json`, the same layout), its cuts `C85_CUT_R2`, the
  hard-light blend (`ctexTone`, `CTEX_OP`, `CTEX_SMIN`, `CTEX_RMIN`) and its roof rows; all of it is used only with the switch.
  `?ctex=0` (plain v85), `?ctex=mock` and `?city=v88` work as before.
- Kept: the shorter shore buildings, the sharper construction without the yellow ring and the Hospital lot (cityfix), and everything else
  merged since. Deleted: nothing (prep PNGs, tools and gen-art entries stay).
- No more spending on city textures. The real fix is parked for the Mac Blender session: the city buildings as real 3D buildings with proper
  light and shadows (docs/MAC-BLENDER-QUEUE.md, row 14).

