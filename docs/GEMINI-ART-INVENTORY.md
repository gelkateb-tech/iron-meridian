# Gemini art still in the game (12 December 2026)

For the Mac Blender session (docs/MAC-BLENDER-QUEUE.md, row 13). Reading and listing only: nothing was changed, no picture was made.
Taken from origin/master at e0c98ae5. Every item below was traced from the file to the code that loads it.

How to read it:
- "Shipped" = in the public build (tools/build.js leaves out the files named in SKIP_FILES and art-src).
- Sizes are CSS px. "Phone" = same CSS px unless said (a phone screen shows them at 2x or 3x pixels).
- "Made by" is the gen-art.py dict (tools/gen-art.py, line numbers as of this commit) and the log name (assets/art-src/gen-art-log.jsonl).
- Delete nothing until its replacement is in.

## Summary

Gemini art the player sees: **about 220 shipped files, which hold about 1,400 pictures.**

| # | Group (where the player sees it) | Pictures | Shipped files |
|---|---|---|---|
| 1 | Map ground texture (the swatches inside the world texture) | 10 swatches | 8 packs (partly Gemini) |
| 2 | City wall and roof textures on every town | 36 wall + 14 roof tiles | 1 sheet |
| 3 | Map buildings (cities, countryside, construction) | 57 | 57 |
| 4 | Building pictures in the city panel and build menu (extra to 3) | 8 | 8 |
| 5 | Resources (top bar, costs, market) | 7 | 14 |
| 6 | Side buttons, jet tag, dug-in mark | 6 | 8 |
| 7 | Diplomacy relation icons | 12 | 12 |
| 8 | Doctrine emblems | 5 | 5 |
| 9 | Lobby, shop, War Cabinet | 12 icons + 8 pictures + 2 hidden | 34 |
| 10 | Victory and defeat screens | 2 | 2 |
| 11 | Research banners | 10 | 10 |
| 12 | Research pictures (categories, units, upgrades) | 103 | 4 sheets |
| 13 | Unit looks (research tree and card, mercenary card, map fallback) | 1,137 | 58 sheets |

Replace in this order (most on screen first):
1. Ground texture (every pixel of land, always on).
2. City wall and roof textures (every town, default look).
3. Map buildings, with the panel pictures (same renders).
4. Resource icons (top bar, always on screen).
5. Lobby (first screen the player sees) and the victory and defeat screens.
6. Side buttons, relation icons, doctrine emblems (one icon scene makes all of 5 to 9).
7. Research banners and research pictures.
8. Unit looks (the biggest count, the smallest on screen).

Blender scenes that cover more than one group:
- One "map camera" building scene (45 degree down, light from the top left, soft shadow to the lower right): groups 3, 4 and the construction pictures.
- One "icon studio" scene (same camera and light for all): groups 5, 6, 7, 8, 9 icons, and the research category icons.
- One "unit studio" scene fed by the Tripo models: group 13 and the unit scenes of group 12.
- The ground (group 1) and the city tiles (group 2) are material jobs, not object renders.

## 1. Map ground texture

| | |
|---|---|
| What | 10 ground swatches (forest, jungle, farmland, steppe, desert, rock, snow, tundra, marsh, town edge) laid over the real relief as fine detail. The swatch tile covers 48 km of ground. They are baked into the world texture pages. |
| Files | Source: assets/maptex-src/swatches/c-*.png (10 files, 1024 px). Shipped, with the swatch detail inside: assets/maptex/w1_25, w2_5, w5, w10, w20-1..4 (8 packs, 65 MB). |
| Code | index.html MTX_W and mtxInit / mtxLoad (line 6243 onward). Pages fetched by range; levels r 1.25, 2.5, 5, 10, 20 texels a map unit. |
| Size drawn | The whole land, every zoom. Pages are 512 px, drawn at 1 to 20 texels a map unit, clipped to the game's own coast. Same on phone (phones soften the r 20 pages once). |
| Made by | map-tex-gemini.py (calls gen-art.py's request code), log names map-tex-c-forest, -jungle, -farmland, -steppe, -desert, -rock, -snow, -tundra, -marsh, -urban. Laid in by tools/map-tex-test.py (albedo_c) and tools/map-world-pages.py. |
| Blender | Only the fine detail is Gemini. Replace the 10 swatches with seamless tileable ground (Blender material bake, albedo plus height, 1024 px, 48 km tile), then run tools/map-world-pages.py and map-world-pack.py again (needs the ETOPO and Natural Earth data folder). One scene can make all 10. |
| Not Gemini | The relief, the Blender light (tools/map-tex-blender.py), the colours and the snow line. assets/terrain.webp and landmask.png are code-baked (tools/bake-assets.js). |

## 2. City wall and roof textures (the default town look)

| | |
|---|---|
| What | Tileable wall pictures and roof pictures laid over the code-drawn town buildings, per region (west, east, mena, asia, warm, africa) plus shared ones. |
| Files | assets/art/c85-atlas.webp (1 sheet, 1536 x 2304) and c85-atlas.json. Sources: assets/art-src/ba-c85f-*.png (36 walls) and ba-c85r-*.png (15 roofs), 1024 px; cut to exact repeats by tools/c85-prep.py; packed by tools/build-c85-atlas.py. |
| Used | 36 wall tiles (5 per region x 6 regions = 30, plus glass, glass2, ribbon, stone, metal, oldbrick) and 14 roof tiles (flat and pitched x 6 regions, plus plant and metalroof). |
| Code | index.html CTEX, ctexLoad (line 12147), ctexFamG (line 12108), C85_ATLAS (line 12100), C85_CUT. On by default; off only with ?ctex=0 or ?city=v88. |
| Size drawn | A wall tile is 4 storeys by 4 bays (houses and shops 2 by 2), repeated by each building's storeys (1.7 height units) and bays (1.5 length units). A roof tile covers 6 length units. Atlas cells: walls 256 px, roofs 128 px. Same on phone (the code makes smaller copies for far zoom). |
| Made by | gen-art.py C85_FACADE and C85_ROOF (lines 4491 to 4651), log names c85f-<region>-<house, shop, low, mid, high> and c85f-all-<glass, glass2, ribbon, stone, metal, oldbrick>, c85r-<region>-<flat, pitched> and c85r-all-<plant, metalroof>. Doc: docs/CITY-TEXTURES-V85.md. |
| Blender | Render flat orthographic wall and roof materials (procedural brick, render, glass curtain wall, metal, tile, gravel) as tileable maps, light and near neutral. One scene, 6 regions as material variants. Keep the tile rules of CITY-TEXTURES-V85.md (exact 2 storeys by 2 bays repeat). |
| Made but not used | 3 crane pictures (c85crane-*) and the skylight roof (c85r-all-skylight): in the sheet, the code skips them. |

## 3. Map buildings

57 files, all assets/art/bn-*.webp, 256 px on the long side, cut from 1024 px sources (assets/art-src/ba-*.png, tools/cutout-angled.py).

| Picture | Files | Source name (assets/art-src) | gen-art.py entry | Used when |
|---|---|---|---|---|
| Army Base, levels 1-5 (bn-fac) | 5 | ba-army-hq-1..5 (level 1 is the "single-b" pick) | HQ block at line 440, ARMY_SINGLE (line 119), log army-single-b, army-hq-2..5 | city with Army Base |
| Capital HQ, 7 styles (bn-hq-western, eastern-europe, middle-east, east-asia, south-asia, africa, latin-america) | 7 | ba-ab-hq-<style>-1 | AB_HQ_STYLES (line 1812), log ab-hq-* | a capital, by nation style |
| Missile Silo 1-5 (bn-silo) | 5 | ba-ab-missile-silo-1..5 | AB_SUBJECTS (1754), AB_LEVELS (1989), log ab-missile-silo-* | silo |
| Arms Industry 1-5 (bn-arms) | 5 | ba-ab-arms-industry-1..5 | same | arms industry |
| Recruiting Office 1-5 (bn-rec) | 5 | ba-ab-recruiting-office-1..5 | same | recruiting office |
| Naval Yard 1-5 (bn-yard) and turned (bn-yardu) | 10 | ba-ab-naval-yard-1..5, ba-ab-naval-yard-up-1..5 | same | naval yard (turned one when the coast faces up the map) |
| Bunker 1-5, map view (bn-fort) | 5 | ba-ab-bunker-1..5 | same | city Bunker |
| Hospital 1-5 (bn-hospital) | 5 | ba-ab-hospital-1..5 | same | city Hospital |
| Field Hospital 1-3 (bn-fhosp) | 3 | ba-ab-field-hospital-1..3 | AB_LEVELS_PROV (2098) | countryside |
| Mercenary Outpost 1-3 (bn-merc) | 3 | ba-ab-merc-outpost-1..3 | same | countryside, mercenary games |
| Construction pictures (bn-build-1..3, 768 px wide) | 3 | ba-construction-1..3 | SUBJECTS construction-1..3 (line 131) | a new building going up |
| Tower crane (bn-crane, 337 x 400) | 1 | ba-construction-2 (cut by tools/crop-crane.py) | construction-2 | a level going up |

- Code: index.html "Buildings on the map" (line 9985 onward): BN_ART (line 10010), bnName (line 10028), bnItems (line 10061), BNMETA (line 10017, anchors), BNFOOT, BN_STG (line 10624), bnCrane (line 10660), bnYardTurn (line 10200), bn-merc (line 10821), bn-fhosp (line 10852).
- Size drawn: long side = 0.4233 x hexPx x size factor (bnF 0.66 to 1.08) x town factor (bnTk 0.60 to 0.90). At the closest zoom (hexPx about 240) that is about 40 to 100 px; at hexPx 100 about 17 to 42 px; the first picture fades in at hexPx 20. Same CSS size on phone. Source 1024 px, shipped 256 px (sharp at 2x only to about 60 px).
- Blender: render each building from the map camera (about 45 degrees down, light from the upper left, soft shadow to the lower right), transparent background, keep the shadow as a separate soft layer (the cut tool does that now), 1024 px, keep the current ground anchor and footprint rules (BNMETA, BNFOOT are re-measured by tools/cutout-angled.py and tools/bn-foot.py). 5 levels of one building must grow from one model. One scene for all of it.
- Not Gemini: the Airbase pictures bn-air-1..5 (unchanged since 26 Nov, the owner's older pictures; the Gemini Airbase was held).

## 4. Building pictures in the city panel and build menu

Same renders as group 3 (so group 3 replaces them), except these, which are separate files:

| Picture | Files | Code | Size | gen-art.py entry |
|---|---|---|---|---|
| Bunker cutaway levels 1-5 (bn-fortcut-1..5) | 5 | bnName(..., cut) used by bimg (line 10979) and csArt (line 16099) | city card 98 px square (picture 122 percent wide); build menu 54 px; lists 22 to 42 px. Source 256 px | ba-v2-fortifications-1..5 (the v2 round, cut with --v2), log v2-fortifications-1..5 |
| Mercenary Outpost cards (b-mercenary-outpost-1..3, 320 px) | 3 | bartName (line 12717), BART merc | same sizes | made from ba-ab-merc-outpost by tools/prep-merc.py |

Everything else in the panel (Army Base, HQ, Hospital and so on) loads the bn-* files of group 3 (csArt, hqArt line 10984, hqImg line 10985).
Phone: the card and menu sizes come from the same CSS; the phone media rules were not measured.
Blender: the same scene as group 3 (the cutaway needs a cut-open Bunker model; the Mercenary cards are the map render fitted into 320 px).
Not Gemini: b-city-1..5, b-airfield, b-arms-industry, b-fortifications, b-military-base, b-missile-silo, b-naval-port, b-recruiting-office are the owner's older Higgsfield pictures (tools/prep-art.py "hf"); they are only a fall-back now, or not loaded.

## 5. Resources

| | |
|---|---|
| What | Money, oil, iron, electronics, materials, rare materials, manpower. Glossy style "2" icons. |
| Files | assets/art/res-<name>.g2.webp and .g2@2x.webp: money, oil, iron, electronics, materials, rare-materials, manpower (7 x 2 = 14 files). 64 px and 128 px high; money, iron and electronics are wider (156, 161, 148 px wide at 128 high). Sources: assets/art-src/icon-g2-<name>.png, 1024 px. |
| Code | index.html RES_PIC, RES_WIDE, icon() (line 4616 to 4620); the map pin uses res-<name>@2x (bubImg line 13200). |
| Size drawn | icon(k, sz): 11 to 38 px high, mostly 12 to 28. Phone: the same px, the 128 px file is picked by the pixel ratio. |
| Made by | gen-art.py RES_SET_SUBJ / RES_SET_STYLE (lines 250 to 345), log icon-g2-money, -oil, -iron, -electronics, -materials, -rare-materials, -manpower. |
| Blender | Icon studio scene: glossy 3/4 view with a thin navy outline, transparent, 1024 px, then prep-res.py sizes. |
| Not used yet | res-gold-x.g2 (2 files): the gold icon is wired (icon('gold')) but nothing asks for it. Plain res-<name>.webp files (style 1) are unused and left out of the build. |
| Not traced | res-storage (the storage icon): not in the Gemini log; it comes from the owner's icon-storage picture. |

## 6. Side buttons, jet tag, dug-in mark

| Picture | Files | Code | Size drawn | Made by |
|---|---|---|---|---|
| Side buttons: home, notes (dispatches), advisor, relations (sb-*.webp, 208 x 232) | 4 | index.html lines 3675 to 3678 (img.sbi), CSS line 4063 to 4069 | desktop 60 x 67 (rule at line 4063); a small-screen rule at line 1560 sets 40 x 45, but the app rule may override it (not checked). Source 906 px | LOBBY_PICS lb-sb-* (lines 880 to 916), log lb-sb-home, -notes, -advisor, -relations |
| Jet tag icon (ic-air.webp 128 px, @2x 256) | 2 | AIRIMG, line 4509 to 4567: the type tag of jet and Air Superiority Fighter badges | about 16 to 24 px on the map badge | lb-ic-air (v2 pick), log lb-ic-air |
| Dug-in mark (ic-dug.webp 96 x 109, @2x 192 x 219) | 2 | DUGIMG, line 9874 to 9878 (sbmPaint) | about 12 to 20 px on a badge | lb-ic-dug |

Blender: icon studio scene (shield frame in the rail's style, painted picture inside).

## 7. Diplomacy relation icons

| | |
|---|---|
| What | War, ceasefire, peace, NAP, right of way, alliance. A framed picture for the big diamond and a bold unframed one for the list. |
| Files | assets/art/dp-<rel>-f.webp (416 x 464, 6 files) and dp-<rel>-b.webp (256 x 256, 6 files). 12 files. Sources: lb-dp-<rel>-f/-b (peace-f is lb-pe-dove), 1024 px, via tools/prep-icons-1211.py. |
| Code | dpDm, line 7737 to 7741 (DP_PIC is on unless ?dpicons=old). |
| Size drawn | Big diamond 56 px: picture 46 x 52. List diamond 36 px: picture 24 x 24. Same on phone. |
| Made by | DP_THING and DP_BOLD (lines 1025 to 1048), log lb-dp-<rel>-f, lb-dp-<rel>-b, lb-pe-dove. |
| Blender | Icon studio scene. |
| Not used | peace-opt-dove, -hand, -flag (3 files): only the test switch ?peaceIcon=. |

## 8. Doctrine emblems

| | |
|---|---|
| Files | assets/art/emb-nato, east, china, europe, export (5 files, 416 x 464). Picks: NATO A, East B, China B, Europe C, Export B of lb-em-<group>-<a, b, c>. |
| Code | rkEmb, line 16760 (RK_EMBPIC is on unless ?emb=old); called with 60 px (research card) and 34 px (lists). |
| Size drawn | 54 x 60 and 30 x 34. Same on phone. |
| Made by | EM_DESIGN (line 1004), log lb-em-<group>-<a, b, c>. |
| Blender | Icon studio scene. |
| Not Gemini | emblem-bear, -eagle, -lion, -star (the coalition emblems): the owner's own. |

## 9. Lobby, shop, War Cabinet

| Picture | Files | Code (index.html) | Size drawn | Source | gen-art.py |
|---|---|---|---|---|---|
| Menu icons (12): profile, games, shop, pass, more, stats, ranking, social, news, missions, sub, looks | 24 (lb-ic-<name>.webp 128 px and @2x 256) | lbGic / lbIco, line 18923 to 18927 | 26 px; 30 px in tabs; 80 percent of the feature-button square. "pass" and "looks" only in tabs that are hidden today | 883 px square | LOBBY_PICS lb-ic-* (line 777 on), log lb-ic-* (the "sub" War Cabinet icon is no longer shown since shop-look-1212; the code-drawn placeholder is used) |
| Main menu banner (lb-menu-banner, 1680 x 560) | 1 | LOBBY_ART menu-banner, line 18939; lbBanner at line 19052 | full width x about 10 percent of the screen | 3168 x 1344 | log lb-menu-banner |
| Map thumbnail (lb-map-world64, 512 sq) | 1 | map-world64, lines 19047, 19090 | about 17 percent of the width, square | 1024 sq | log lb-map-world64 |
| War Cabinet badge (lb-sub-badge, 256 sq) | 1 | sub-badge, lines 19054 to 19116 | 48 to 160 px | 866 sq | log lb-sub-badge (NOT SHOWN since shop-look-1212: replaced by a code-drawn neutral shield with a star, owner 12 Dec 07:20; file kept) |
| Shop banner (lb-shop-header, 1680 x 560) | 1 | shop-header, line 19107 | full width x 64 px | 3168 x 1344 | log lb-shop-header |
| News pictures 1-3 (lb-news-1..3, 800 x 450) | 3 | news-1..3, line 18950, lbPostHTML line 19069 | full width, 16:9 | 1376 x 768 | log lb-news-1..3 |
| Subscription deal popup (lb-deal-sub, 480 x 720) | 1 | deal-sub, line 18948; dealShow line 19230 | the whole deal card | 848 x 1264 | log lb-deal-sub |
| Season emblem (lb-season-emblem, 256 sq) | 1 | season-emblem, line 19052 | 13 percent of the width | 862 sq | log lb-season-emblem. HIDDEN now (LB_HIDE.pass) |
| Command Pass banner (lb-pass-banner, 1680 x 560) | 1 | pass-banner, lines 19121 and 19125 | full width x 10 percent | 3168 x 1344 | log lb-pass-banner. HIDDEN now (LB_HIDE.pass; shop tab hidden by SHOP_PH) |

Phone: the lobby is built phone first; sizes above are the phone sizes in docs/LOBBY.md section 11 (not re-measured).
Blender: banners are scene renders (Tripo units on a map table or in the war room, 3:1 crop); badge, season emblem and menu icons come from the icon studio scene; the deal popup is a 2:3 portrait scene.
Not Gemini: menu-background.webp (the war room, the owner's picture) and lb-holo.webp (built from it and from the game's earth).

## 10. Victory and defeat screens

| | |
|---|---|
| Files | assets/art/moment-victory.webp, moment-defeat.webp (1680 x 560 each). Sources 3168 x 1344. |
| Code | CSS line 3225 to 3227 (.mo-win .mo-pic, .mo-lose .mo-pic, the end-of-game popup, line 18394); lbEndband, line 19154 (Archives, 120 px band). |
| Size drawn | The popup background fills the dialog (a slow push-in, 6 s); the Archives band is full width x 120 px. Phone: same, cropped to the middle at 44 percent. |
| Made by | MOMENTS (line 701), log moment-victory, moment-defeat. |
| Blender | Two wide scene renders (3:1 safe in the middle). |
| Not used | moment-war (the war warning is a plain sheet again; no file in assets/art). |

## 11. Research banners

| | |
|---|---|
| Files | assets/art/rbs-<category>.webp, 10 categories: inf, arm, sup, aas, tac, uns, str, nav, msl, cmd (2240 x 560 each). Sources 3168 x 1344. |
| Code | index.html line 16833 (--rbs url) with .rs-ban.scene CSS (line 2623 to 2627); crop point RFY, line 16791. |
| Size drawn | Desktop: column width x 210 px high (cover, vertical centre per category). Phone (up to 820 px): full width x 84 px. |
| Made by | R_BANNERS (line 646), R_FOCUS, log rbs-*. |
| Blender | Ten wide scene renders from the Tripo units (a fixed 4:1 frame; the left half is covered by text, so keep it calm). |

## 12. Research pictures

| | |
|---|---|
| Files | 103 pictures (256 x 256), shipped in 4 lossless sheets: assets/art/ria-cat.webp (10 category icons), ria-unit.webp (24 unit unlock scenes), ria-up1.webp (35) and ria-up2.webp (34) (69 upgrade and tech scenes). The 104 single ri-*.webp files are sources and are NOT shipped. Table: assets/art-src/ri-atlas.json. Sources 1024 px. |
| Code | RI_MAN, riAttr, riSwap, riScene (line 4220 to 4240, line 16683), rKey, rkFace (line 16775), card scene (line 16930, 16946). |
| Size drawn | Tree diamond: 42 px (60 px on a wide desktop, 52 on a phone landscape) inside a rotated square, so the picture shows about 42 to 60 px. The card scene: a 3:2 box in a 412 px card (440 px on desktop), the 256 picture cropped to its middle and drawn about 1.6x (grey filter, a tint and scan lines drawn in code). |
| Made by | R_ICONS (line 1112 on), R_STYLE and R_LOOK, log ri-* (103 + the removed Interceptor one). |
| Blender | Category icons: icon studio scene. The 24 unit scenes: unit studio from the Tripo models. The 69 upgrade scenes (radar, shell, sonar, armour and so on) each need a small prop model; one scene with a prop library and one camera. |
| Not used | ri-u_int (the Interceptor left the game). |

## 13. Unit looks

| | |
|---|---|
| Files | 58 atlas sheets: assets/art/ula-<unit>-pic.webp (side views and straight-down tops, cut out) and ula-<unit>-scene.webp (card scenes 768 x 512). 29 units: art, asf, at, awacs, bomb, carr, crui, drone, frig, heli, ifv, inf, jam, jet, mar, mlrs, mpa, para, sam, sdrone, spec, stealth, sub, swarm, tank (each 5 doctrine groups x 3 looks = 15 pictures of each kind) and 4 mercenary units (mrif, mgrd, mmad, mdrn, one look each). 379 sides + 379 tops + 379 scenes = 1,137 pictures. ula-int-* (the Interceptor) is not shipped. Tables: assets/art-src/ul-atlas/*.json. |
| Where the player sees them | (a) Research tree and card: side view in the diamond, scene in the card (index.html ulArt line 16674, rkLook line 16695, rkCut line 16772, card line 16930 to 16946). (b) Mercenary hire cards: the scene (line 17573). (c) The map, only as a fallback: the straight-down top (tmArt line 9763, ulTopName line 9772) shows until the unit's Tripo sheet has loaded; every unit type now has a Tripo sheet, so a device with the sheets cached does not show them. |
| Size drawn | Tree: the side view is fitted inside the diamond (UL_FIT, tools/rk-fit.py), about 40 to 60 px. Card scene: 412 x 275 (3:2). Merc card: a small scene box. Map fallback: the unit's model length (about 10 to 40 px). Sources: tops 512 px, scenes 768 x 512. |
| Made by | unit_def and UNIT_LOOKS (line 2338 to 3300), level-1 redraws RD and RD2 (line 4000 on, swapped into the atlases by tools/ulswap.py), tank-card redraws tc-* (line 3892), log ul-<unit>-<group>-<look>-<side, scene, top> (2,771 calls), rd-*, rd2-*, tc-*, ra1 to ra3, opt1, opt2. |
| Blender | Unit studio from the same Tripo models and doctrine paints the map uses (docs/UNIT-LOOKS-PROMPTS.md names the groups): side view, top view, card scene per unit and doctrine. One scene, scripted. The three looks per unit are research stages (the unit with added kit). |
| Not Gemini | The recruit cards and the panels use u-*.webp and i-*.webp (the owner's Higgsfield pictures), not the unit looks. |

## Made by Gemini but NOT used in the game (no replacement needed)

| What | Files | Why not used |
|---|---|---|
| Rank insignia rk-01..30 (+@2x) | 60 in assets/art | Off for good (rank-insignia.js ART = false); build leaves them out |
| City look cb-<type> and cb-atlas | 36 + 1 in assets/art | Test switch only (?city=v88 or ?cb=all); the default town look is group 2 |
| bn-fortp-1..5 (province Bunker) and bn-local-1..3 (Local Industry) | 8 | No code loads them |
| lb-game-card, lb-gold-1..6, lb-deal-gold, lb-deal-starter | 9 | Slots exist but use code pictures or none |
| peace-opt-dove, -hand, -flag | 3 | Test switch only |
| res-gold-x.g2 (+@2x) | 2 | Gold icon wired, nothing shows it yet |
| Plain res-<name>.webp (style 1, with @2x) | 14 | Replaced by the g2 set, left out of the build |
| ula-int-pic, ula-int-scene, ri-u_int | 3 | The Interceptor left the game |
| Crane pictures c85crane-* and skylight roof | 4 cells in c85-atlas | The code skips them |
| Level-1 HQ, old tent camp, unpicked takes: ba-army-base-*, ba-army-single-a and -c, ba-army-hq-4b, 4c, 4d, 5b, ba-v2-* (old pictures), ba-ab-airbase-1 (held) | in assets/art-src | Candidates and rounds, not cut into the game |
| Logo and app icon rounds opt-logo-a, b, c and opt-icon-a, b, c, opt-goldstamp, opt-flag-01..20 | about 30 in assets/art-src | Rejected by the owner 12 Dec 07:04; parked for Blender (queue rows 6 and 7) |
| Option sets opt1-sam-*, opt2-mlrs-*, rd-*, rd2-*, tc-*, ra1 to ra3 (unit redraw rounds) | hundreds in assets/art-src | Only the ones swapped into the ula sheets count; the rest are unpicked takes |
| Map texture test tiles map-tex-b-* (12) | in the log, not in the repo | Test only |
| Shop "sh2" set | none in the repo | Not present |
| .v2, .round3, .grey and review files next to each source | many | Work files |

The Gemini log (assets/art-src/gen-art-log.jsonl) has 3,990 calls over 3,845 names, about $87 estimated.

## Not Gemini (so not on this list)

- Tripo 3D units: assets/units-tri (rendered with three.js, tools/tripo-render.js) and the baked assets/units m-*.webp.
- Blender renders: tools/fx-blender.py (assets/art/fxb-sheet.webp and the fire and smoke sheets), tools/map-tex-blender.py (the ground light).
- Code-drawn art: unit-type icons (tools/icons.py), all flags (npm package), rank symbols, the map terrain bake, the tutorial, the newspaper (not built), the gold packs.
- The owner's own pictures: menu-background, panel-texture, emblem-bear, -eagle, -lion, -star, fx-explosion, fx-smoke, fx-crater, earth-day, -night, -clouds, the u-*.webp and i-*.webp unit pictures, the old b-* building pictures, bn-air-1..5.

## Not traced, or only partly

- Whether a phone shows the panel pictures (group 4) at exactly the desktop CSS size: not measured.
- res-storage: no Gemini log entry; treated as the owner's.
- Which exact ri-* pictures the tree draws at a given moment: all 103 are in the sheets and reachable; each upgrade key was not followed one by one.
- The lobby icons "pass" and "looks": the code draws them in tabs that are hidden, so they may never show.
- The ground texture: the Gemini share is fine detail inside baked packs. The exact zoom levels where the swatch detail is visible were not measured.
- bn-air and the b-* provenance is read from the git history (unchanged since 26 Nov, never in the Gemini log); the log has no entry for them.
