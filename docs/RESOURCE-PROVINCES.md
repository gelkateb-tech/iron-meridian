# D18 + D19: resource provinces, Local Industry and city bubbles

## Owner's answer, 2 December

> "2. Local Industry: one look for every resource. The bubble on top shows which resource it produces. I didn't like any of the designs: make one building as good as any other building in the game, with Gemini, for all 3 levels."
> "3. Take out the capital markers."
> "Still open from the proposals: city bubbles and victory points. Send those again for my answer."

**D18 is accepted.** The 275 resource provinces, the output (10% before building; Local Industry I / II / III 50 / 100 / 200%), the new prices ($58M / $245M / $830M), health 20 / 30 / 40, the capital make-up, the computer's rule and the nations-world-only scope all stand as proposed (the first proposal's questions 1-10, 12 and 18 at my defaults). **Only the look changes (question 11).** Questions 13-17 were the D19 city-bubble questions: those are still open and asked again below. *(Corrected after review: the first version of this note said "12-18", which wrongly counted the open D19 questions as accepted.)* Nothing is built yet.

### The look of Local Industry: one building, made with Gemini

| | First proposal | Now |
|---|---|---|
| How many looks | 5, one per good (pumpjacks, headframe, quarry, pit, sheds) | **One look for every resource** |
| How you see the good | from the building | **from the resource bubble on top of it** (oil drop, iron bars and so on: today's resource icons, or the C14 ones once you pick) |
| Made how | drawn in code, option B, "plainer than city buildings" | **Gemini pictures, as good as any other building in the game** |
| Levels | 3 | **3**, each a clear step up |
| Cost | $0 | batch (c) in `docs/GEMINI-BATCHES-2026-12-02.md`: about $0.41, at most $0.71 |

**The code-drawn designs are dropped** (the five looks in `d18-local-industry-look.jpg`).

**Pictures: one Gemini picture per level, giving both the card and the map picture.** As for the Field Hospital (`ba-v2-hospital-1..5`, cut out as `bn-hospital-1..5`), each level is **one** Gemini picture. The map picture is cut out of it with `tools/cutout-angled.py`, and the build-menu card is a resized copy of the same picture. Both cost nothing. *(Corrected after review: the first version counted the card and the map picture as two Gemini pictures per level.)*

| Level | Gemini picture | Build-menu card (copy, $0) | Map picture (cut-out, $0) |
|---|---|---|---|
| I | `assets/art-src/ba-v2-local-industry-1` | `assets/art/b-local-industry-1.webp` | `assets/art/bn-local-1.webp` |
| II | `ba-v2-local-industry-2` | `b-local-industry-2.webp` | `bn-local-2.webp` |
| III | `ba-v2-local-industry-3` | `b-local-industry-3.webp` | `bn-local-3.webp` |

**The design brief** (one generic processing works, so it fits oil, ore, iron, electronics and rare earths alike):
- **Level I:** a small processing works: one steel-clad shed with a loading bay, a short conveyor to a hopper, two small storage tanks, one truck.
- **Level II:** the same site, grown: a second, larger hall, a conveyor gantry between the two, a row of tanks, a small office block.
- **Level III:** a big plant: a tall process tower with pipework, three halls, silos, and a rail siding with a few wagons.
- Neutral colours (grey cladding, pale concrete, a muted accent colour), so the resource bubble's colour is what tells the goods apart.
- Original design, no flags, emblems, logos or text.

**Style and camera:** the same as the other `bn-*` map buildings (STYLE_V2: the clean 3D model-render look, the same fixed three-quarter camera and light), at the same level of detail as the Arms Industry pictures. Made the same way: level I first (with a short style test of 2 pictures), then levels II and III as edits of level I, so the three read as one site growing. Cut out with `tools/cutout-angled.py`; `tools/bn-foot.py` writes its footprint.

**What this overrides in the art rules (ART-BIBLE "Province buildings", 27 November):** your words "as good as any other building" set aside the "plainer" line and the separate province camera **for Local Industry only**. The other province rule stays: **no ground of its own** under the picture (no pad, slab or patch), so it does not look pasted on. On the map it is drawn a little smaller than the Arms Industry of the same level, so cities stay the biggest things on the map. The ART-BIBLE table gets one line for it when it is built.

**The resource bubble on top.** Because the building looks the same for every good, the bubble must always show with it:
- From hexPx 10 to 40 the resource bubble shows as proposed (14 px, thin light rim, the gold 1-3 level badge).
- **New:** where a Local Industry stands, its bubble stays on, small, above the building at every closer zoom too (it no longer fades out at 40-60). A resource province with nothing built keeps the first proposal's fade.

### What changes in the build plan

- **Section 5 (the look) is replaced** by the above. Local Industry is no longer part of the "province buildings and hospitals" job's code drawings.
- **Order:** (1) the Gemini batch, after your OK on its cost; (2) you see level I and the full set, desktop and phone; (3) the rules and page build of section 6, unchanged, using the pictures; (4) screenshots, checks and your OK before any merge.
- `index.html`: the map draws `bn-local-<level>` (faded level I while it goes up, as for other province buildings) with the resource bubble above it; the build menu and province panel use `b-local-industry-<level>`.
- **Capitals:** your note 3 takes out the capital markers. This does not touch D18: the capital make-up is an amount of goods, not a marker.

### D19 city bubbles: still open, re-sent (short version)

Your note "take out the capital markers" changes one thing here: **capitals get no special marker.** The first proposal gave them a gold rim and a white star. That is dropped. A capital's bubble looks exactly like any other city's.

| | Default now |
|---|---|
| What a city bubble shows | A round pin over the city's point when you zoom out. Inside: the city's resource icon on a dark disc. The rim is your side colour (own green, ally blue, at war red, others grey). **The same for every city, capitals included.** |
| Size | 18 px on desktop, about 19 px on a phone; tap area at least 28 px. (The first proposal's bigger 22 px capital pin is dropped too.) |
| When | Below hexPx 14 (past the play zoom), fading out from 10 to 14. None on the globe. |
| Which cities, world view (hexPx 4.5-6) | Your own cities, cities of 8 million people or more, and capitals (they are the cities players look for). They look like the rest. |
| Which cities, hexPx 6-10 | Also cities of 2.5 million or more. Where two would overlap, the smaller is skipped. |
| Resource bubbles (D18) | Smaller (14 px), thin light rim, from hexPx 10; with a Local Industry they stay on top of the building at every closer zoom (above). |
| City VP (with D20) | In the name label, "Kabul (10)". No extra marker. |
| Old record | Bubbles are a kind of city marker, which MAP-6 and LATER.md list as removed. Your D19 request overrides that; the record is updated when it is built. |

**New mockups without any capital marker** (3 December, drawn in code at no cost): `shots/2026-12-03/proposals-1202/` on the shots branch, desktop and phone. They use the 30 November page copy with the bubbles drawn on a see-through layer over the map, and its capital point drawn like any city's. Every city bubble looks the same: the world view with your cities, cities of 8 million or more and capitals; hexPx 7 with cities of 2.5 million or more; resource bubbles at hexPx 11 with made-up Local Industry levels. They are pictures only; the game is not changed. The 30 November mockups in `shots/2026-11-30/proposals-d/` still show the old gold star.

**D19 questions (my default in brackets):**
1. Bubbles below hexPx 14, fading 10-14; world view: your cities, cities of 8 million or more and capitals; hexPx 6-10 also 2.5 million or more; none on the globe? [Yes]
2. Every city the same: resource icon and side-colour rim, **no capital marker**? [Yes]
3. Should capitals still be picked for the world view (same look), or only by size and ownership? [Still picked]
4. City VP in the name label, "Kabul (10)", once D20 is built? [Yes]
5. Resource bubbles: you already decided the bubble stays on top of every Local Industry ("The bubble on top shows which resource it produces"). Only the zoom range is open: resource bubbles from hexPx 10, fading out from 40 to 60 where nothing is built? [Yes]
6. Replace today's small oil-drop marker with the resource bubble? [Yes]
7. Record that D19 overrides "City markers ... do not bring back" (MAP-6 and LATER.md) when it is built? [Yes]

---

# The first proposal (30 November 2026), kept for reference

Where it differs from "Owner's answer, 2 December" above, the answer wins.

Owner notes of 30 November 2026, section D, items 18 and 19. **Proposal only. Nothing in the game was changed.**
Every number below was measured on master c1f6c3a. The rules ran headless on in-memory copies, and the pictures come from the game's own page
with the planned bubbles drawn on a see-through layer over the map.

Pictures (all in `/tmp/claude-0/-home-user-iron-meridian/7fd07611-91e4-5b00-ba43-06c622a65904/scratchpad/d30/`, not in the repository):

| Picture | What it shows |
|---|---|
| `d18-map-world.jpg` | the map sketch: every planned resource province, as a coloured dot on the world view |
| `d18-map-americas.jpg`, `d18-map-europe-mideast.jpg`, `d18-map-asia.jpg` | the same, region by region (hexPx 6.5-7.5) |
| `d18-res-bubbles-brazil.jpg`, `d18-res-bubbles-gulf.jpg` | resource bubbles at hexPx 11. The small gold number is a Local Industry level (made-up levels, to show the badge) |
| `d18-local-industry-look.jpg` | the Local Industry drawn in code: 5 looks x 3 levels, next to the city Arms Industry for scale |
| `d19-world-before.jpg` / `d19-world-city-bubbles.jpg` | the world view today, and with city bubbles |
| `d19-hex7-before.jpg` / `d19-hex7-city-bubbles.jpg` | hexPx 7, today and with city bubbles |
| `d19-hex7-city-and-res-bubbles-brazil.jpg` | both kinds of bubble together at hexPx 7 (the first draft's zooms; too busy, see D19) |
| `d19-phone-before.jpg` / `d19-phone-city-bubbles.jpg` | phone, Europe and Africa (like your picture 5), today and with city bubbles |
| `d19-phone-city-and-res-bubbles-brazil.jpg` | phone, Brazil at hexPx 9, both kinds of bubble |

The pictures are mockups. The bubbles are drawn over everything, so a few sit on top of the mini map and the right-hand buttons. In the game they would sit under the HUD. They were made before this review: the city bubbles do not yet show a VP number, and the Brazil hexPx 7 picture still has resource bubbles, which the new default starts only at hexPx 10.

---

## Short version

- **275 resource provinces** (12% of the 2,359 countryside provinces). Each has one good: oil, materials, iron, rare materials or electronics.
  151 sit on real deposits (Ghawar, West Siberia, Carajás, Pilbara, Atacama, Mountain Pass and so on). 124 are "country's needs" sites, so every nation gets **at least 3, or every countryside province if it has fewer** (10 nations have only 2 countryside provinces and Israel 1).
- **Output, as you set it:** 10% of the country's city of that good before anything is built. Local Industry I gives 50%, II gives 100%, III gives 200%.
  With the average city that is 860 / 4,300 / 8,600 / 17,200 oil a day.
- **Price: the big question.** At the first draft's prices ($58M / $116M / $301M for levels I / II / III), Local Industry II and III were 2 to 9 times better value than the city Arms Industry II to V. They would have replaced the Arms Industry as the main economy building, for you and for the computer.
  **My new default raises II and III** so each level pays back about as fast as the Arms Industry level at the same step: **I $58M (5 days, like Arms Industry I), II $245M (18 days, like Arms Industry II), III $830M (30 days, like Arms Industry III)**, all for oil. Question 5 offers the first draft's prices, with the plain consequence.
- **Health: a bit more per level, CoN-like:** 20 / 30 / 40. Level I falls to one hit, II and III to two.
- **One catch:** today's countryside gives more oil than 10% of a city. Russia would lose 30% of its goods on day 1, the USA 18%, Brazil 11%.
  My default makes it up in the capital's state industry, so no nation starts poorer.
- **The computer**, with the rule proposed here (the Arms Industry's own payback limits, the capital make-up on, the new prices): first builds on day 3 to 7; about 64 levels by day 30 and 98 by day 60 (out of 825 possible), all of them level I; 26 of 68 nations had built none by day 60. World goods +6% by day 60, prices 2 to 7% lower, units the same.
  The first draft's "150 levels by day 30" came from a looser test rule than the one proposed; both earlier runs are now reported beside the new one.
- **Look:** drawn in code, plainer than city buildings (your province rule). Pumpjacks, a headframe, a quarry, a small pit, low sheds.
  It is built inside the pending "province buildings and hospitals" job. No Gemini cost.
- **City bubbles (D19):** a pin above every city once you zoom out past the play zoom (below hexPx 14). It shows the city's resource and your side colour; a capital gets a gold rim and a star. The city's VP can show in its name, "Kabul (6)", as CoN does.
  At the world view only capitals, your own cities and the big ones show. **This brings back a kind of city marker, which LATER.md lists as removed (MAP-6). Your request overrides that, and the decision record would be updated.**

---

# D18. Resource provinces and Local Industry

## 1. How Conflict of Nations does it

The wiki sites (conflictofnations.wiki.gg, conflictnations.fandom.com, the CoN forum, conflictnations-wiki.pages.dev) are blocked from this session's network, and from the reviewer's too, so neither of us could open them.
Only your pictures are certain. **Everything else below comes from search-engine summaries of those pages and was not checked against the pages themselves.** The summaries disagree on the Local Industry numbers.

| Point | What CoN does | Where it comes from |
|---|---|---|
| Bubbles on the map | Pins over provinces **and over cities** on a zoomed-out view: fuel can, gear, components and so on. A city's name carries its VP: "Kabul(6)", "Multan(5)". | **Certain: your picture 3** |
| Which provinces | Two kinds of zone: provinces (open land) and cities. Some provinces hold resources you harvest by building a Local Industry. Placed at random when a new game is made. | From search summaries, not checked ([CoN wiki: Base Production](https://conflictofnations.wiki.gg/wiki/Base_Production), [conflictnations-wiki: Provinces](https://conflictnations-wiki.pages.dev/Provinces.html)) |
| How much | Provinces produce at 50% at most. Homeland cities 100%, annexed cities 50%, occupied 25%. | From search summaries, not checked ([Production](https://conflictnations-wiki.pages.dev/Production.html), [Fuel](https://conflictofnations.wiki.gg/wiki/Fuel)) |
| Local Industry | Raises resource output in a province that is not a city; not money or manpower. 3 levels. Build time 12 h, 21 h, 1 day 6 h. Hit points 10, 15, 20. Bonus +25%, +50%, +100%. | From search summaries, not checked ([Fandom: Local Industry](https://conflictnations.fandom.com/wiki/Local_Industry)) |
| Disagreement | A 2021 forum post says level II gives +150% and level III +200%. The Turkey page says level I "doubles" the province's output. | From search summaries, not checked ([forum thread 10277](https://forum.conflictnations.com/index.php?thread/10277-is-it-worth-it-to-upgrade-local-industry-in-provinces/), [Fandom: Turkey](https://conflictnations.fandom.com/wiki/Turkey_(World_War_III))) |
| Morale | Province morale scales its output. | From search summaries, not checked |

**How ours compares.** Your numbers (10% base, then 50/100/200% of a city) are bolder than CoN's. In CoN a Local Industry III doubles a province's small output. In ours a level III province makes **twice a whole city**.
That is fine, but it means the price, the number of resource provinces and the computer's habits matter more. They are set below with that in mind.

## 2. Which of our provinces get a resource

### The rule

1. **One good per resource province:** oil, materials, iron, rare materials or electronics. **No money and no manpower provinces**, as in CoN, where Local Industry does not touch either.
2. **Real deposits first.** A hand-made list of about 110 real regions, each with how many provinces it gets. Examples: Saudi Eastern Province (Ghawar), Basra and Kuwait, Khuzestan, West Siberia, Volga-Ural, Tengiz, Permian, Alberta oil sands, Maracaibo and Orinoco, Campos and Santos basins (coast only), Niger Delta, Daqing; Pilbara, Carajás, Minas Gerais, Kursk, Kryvyi Rih, Kiruna, Mesabi, Odisha; Atacama and Andes copper, the Copperbelt, Norilsk, Boké bauxite, Swedish and Siberian timber.
   Rare materials use the rare-earth districts the map already has: Bayan Obo, Mountain Pass, Kola, Araxá and Catalão, Mount Weld and others.
3. **Country's needs.** Every playable nation gets **at least 3 resource provinces, or every countryside province if it has fewer than 3**, or 1 per 15 countryside provinces if that is more. The extra ones go to the goods its cities make least of.
   Each goes in the busiest countryside province next to one of its own cities of that good. Electronics only come this way, as an "industrial park" beside an electronics city.
   These are industrial sites (a refinery, a steelworks, a recycling plant), not mines, and the province panel says so.
4. **Caps per nation**, so no country gets a pile of one good: oil 5, materials 3, iron 3, rare 3, electronics 2.
5. **Fixed by the map**, like each city's resource (ECO-1). The list is not random and is not stored in saves.

The map's present flags stay as they are: 103 oil fields, 159 ore deposits and 98 iron hills in the countryside, all placed by dice. Today they decide each city's main resource, which ECO-1 and ECO-2 rely on.
The new list is a separate table, so no city's resource changes.

### Counts

| | Oil | Materials | Iron | Rare | Electronics | **Total** |
|---|---|---|---|---|---|---|
| Whole world | 87 | 57 | 55 | 41 | 35 | **275** |
| Real deposits | | | | | | 151 |
| Country's needs | | | | | | 124 |
| On independent land (Qatar, Kuwait, the Emirates, Oman, Turkmenistan, Zambia, Guinea and others) | | | | | | 24 |

| Nation | Provinces at start | Countryside | **Resource provinces** | Oil | Mat. | Iron | Rare | Elec. | On real deposits |
|---|---|---|---|---|---|---|---|---|---|
| Russia | 287 | 273 | **16** | 5 | 3 | 3 | 3 | 2 | 14 |
| China | 248 | 234 | **16** | 5 | 3 | 3 | 3 | 2 | 12 |
| United States | 230 | 216 | **14** | 5 | 3 | 2 | 3 | 1 | 12 |
| Brazil | 119 | 105 | **8** | 2 | 1 | 3 | 2 | 0 | 8 |
| India | 127 | 113 | **8** | 2 | 2 | 3 | 1 | 0 | 6 |
| Canada | 122 | 110 | **7** | 3 | 2 | 1 | 1 | 0 | 7 |
| Australia | 60 | 49 | **7** | 2 | 2 | 1 | 2 | 0 | 7 |
| Iran, Venezuela, Mexico, Kazakhstan, Indonesia | 21-57 | | **4** each | | | | | | |
| Saudi Arabia | 26 | 16 | **3** | 2 | 0 | 0 | 0 | 1 | 2 |
| Germany | 22 | 11 | **3** | 1 | 1 | 0 | 1 | 0 | 1 |
| Japan | 37 | 25 | **3** | 0 | 1 | 1 | 0 | 1 | 0 |
| Cuba | 12 | 4 | **3** | 0 | 1 | 1 | 0 | 1 | 0 |
| 46 other nations | | | **3** | | | | | | |
| South Korea, North Korea, Syria, Uzbekistan, Kenya, Finland, Malaysia, Mozambique, Cameroon, Bangladesh | 9-11 | **2** | **2** (all their countryside) | | | | | | |
| Israel | 8 | **1** | **1** (all its countryside) | | | | | | |

Examples by name:

- **Brazil:** Campos (oil, Campos Basin), São José dos Campos (oil, Santos Basin), Marabá (iron, Carajás), Ipatinga and Curvelo (iron, Minas Gerais), Altamira (materials, Pará bauxite), Catalão and Paracatu (rare).
- **Saudi Arabia:** Al Ubaylah and Layla (oil, Ghawar and the Eastern Province), Al Muwayh (electronics, country's needs).
  Its two oil cities, Hofuf and Hafar al Batin, already sit in the oil region, and the box found only two free countryside provinces. See question 8.
- **Germany:** Bonn (materials, Rhineland quarries), Sachsen-Anhalt (rare, needs), Hanover (oil, needs).
- **Russia:** Surgut, North Khanty-Mansiysk, Noyabrsk (oil, West Siberia), Tuymazy and Naberezhnye Chelny (oil, Volga-Ural), Belgorod (iron, Kursk), Pyaozersky (iron, Karelia), Zlatoust (iron, Urals), Norilsk, Chelyabinsk and Tayshet (materials), Apatity, Lower Sakha and Zima (rare), Kemerovo and Barnaul (electronics, needs).
- **USA:** San Antonio, Eagle Pass, Waco (oil, Texas), Baton Rouge, Oklahoma City (oil), Virginia MN (iron, Mesabi), Flagstaff and St. George (copper), Portland (timber), Barstow (rare, Mountain Pass), Gillette (rare, Bear Lodge), Juneau (rare, Bokan), San Jose (electronics, needs), Grand Rapids (iron, needs).
- **Japan, Cuba, Israel:** needs only (Japan: Tokushima materials, Shizuoka electronics, Kumamoto iron).

### Known faults in the list (to fix in the build)

The fixes belong in the deposit list in `tools/build-nations.js`, which writes `nations.js`, never in hand edits of `nations.js` (MAP-3).

| Province | Size | People | Picked as | Problem | Fix |
|---|---|---|---|---|---|
| Navassa Island (US Minor Outlying Islands, independent land, in the Caribbean) | 1 map cell | 3,000 | materials, "Moa nickel" | Moa nickel is Cuba's deposit; the box around it caught this islet | Tighten the Moa box to Cuba. Moa lies in Holguín, which is a city on our map, so the deposit is dropped unless a Cuban countryside province lies in the box |
| Kermadec Islands (New Zealand) | 1 map cell | 3,000 | electronics, "industrial park" | Breaks the "busiest countryside province next to a city" rule | New Zealand's only electronics city is Auckland, and no busy countryside province borders it. Use the busiest countryside province instead (Southland or West Coast, about 120,000 people each), or give that slot another good |
| Eilat (Israel) | 1 map cell | 126,000 | materials, "needs" | Small, but a real town and Israel's only countryside province | Acceptable; no change |
| Weipa (Australia) and Kujalleq (Greenland, independent) | 23 and 39 cells | 38,000 and 1,000 | real bauxite and rare-earth deposits | Nearly empty land, but a real deposit is the point | Acceptable; no change |

Also, seven real regions got nothing because the nation's cap was already full or no province lay near: Sakhalin, the North Slope, Komi, East Siberia, the Norwegian North Sea, Sirte and Sichuan gas.

### Map sketch

`d18-map-world.jpg` shows the whole world. The region pictures show it closer. Dot colours: oil red, materials brown, iron blue-grey, rare purple, electronics yellow.
A dark ring means a real deposit. A white dashed ring means a country's-needs site.

## 3. The numbers

### Which city is "a city with the same resource in that country"

| Option | What it means | Range (oil) | Verdict |
|---|---|---|---|
| **Average (recommended)** | the average of the country's starting cities of that good | 7,628 - 11,280 a day | fair; one number per country and good; does not jump when a city is lost |
| Best | the country's biggest city of that good | up to 11,280 | rewards countries that have one huge city |
| Nearest | the closest city of that good | varies | confusing: changes when cities change hands |

Details of the recommendation:
- Use each city's **base** output: no Arms Industry, full morale, homeland. Otherwise an Arms Industry would raise every Local Industry too.
- **Fix it at game start.** "The country" means the province's home nation at the start.
- Land of no nation, and a nation with no city of that good, use the world average.
- After that, the province's usual factors apply, as for any province: morale, occupied 25%, annexed 50%, blockade, a sunk convoy, the administration factor and the tier catch-up (see "Payback by country size" below).

World averages and ranges of the reference city (a day, full morale, before the administration factor):

| Good | Lowest country | Average | Highest country |
|---|---|---|---|
| Oil | 7,628 | 8,600 | 11,280 |
| Materials | 6,564 | 7,397 | 9,840 |
| Iron | 6,120 | 7,010 | 9,120 |
| Electronics | 2,670 | 3,184 | 3,960 |
| Rare materials | 3,805 | 4,268 | 5,640 |

### Output per level (with the average city, a day, full morale)

"50%, 100%, 200%" is read as the province's **whole** output, not something added on top of the 10% (question 4).

| | Before building (10%) | Local Industry I (50%) | II (100%) | III (200%) | Today's countryside, for comparison |
|---|---|---|---|---|---|
| Oil | 860 | 4,300 | 8,600 | 17,200 | an oil field gives 2,400 (28% of a city) |
| Materials | 740 | 3,700 | 7,400 | 14,800 | an ore deposit gives 800 (11%) |
| Iron | 700 | 3,500 | 7,000 | 14,000 | ore 500, iron hills 600 (7-9%) |
| Electronics | 320 | 1,590 | 3,180 | 6,370 | a trace from population |
| Rare materials | 430 | 2,130 | 4,270 | 8,540 | none in the countryside |

### Price against the Arms Industry (the main question)

The city's Arms Industry raises a city's main good by 25% of the city a level. Its price rises 1.6 times a level (level I at half price), and levels IV and V also need electronics. Local Industry raises a province from 10% to 50% (I), 100% (II) and 200% (III) of a city.

Price of each step, at base Market prices, and days to pay for itself in an average **oil** city (the first one a nation builds):

| Step | Arms Industry (city) | Local Industry, first draft | **Local Industry, new default** |
|---|---|---|---|
| I | $41M for +25% of a city: **6 days** | $58M for +40%: **5 days** | $58M for +40%: **5 days** |
| II | $132M for +25%: **19 days** | $116M for +50%: **8 days** | **$245M** for +50%: **18 days** |
| III | $209M for +25%: **30 days** | $301M for +100%: **11 days** | **$830M** for +100%: **30 days** |
| IV | $404M for +25%: **59 days** | | |
| V | $647M for +25%: **94 days** | | |

Put another way, the price of adding a whole city's output: Arms Industry II $526M, III $838M, IV $1,615M, V $2,586M; Local Industry first draft II $232M, III $301M. **At the first draft's prices, Local Industry II and III are 2 to 9 times better value than Arms Industry II to V.**

What that would mean:
- **For players:** once level I is built in the cities, every next step would go into Local Industry first. The Arms Industry II to V would become a poor buy until all resource provinces are at III.
- **For the computer:** it picks economy buildings by payback (section 4), so it would do the same: Local Industry everywhere before any Arms Industry II.
- It also cuts against "big countries are bigger, not much richer" (NAT-3), because big countries have the most resource provinces.

**My new default** sets each Local Industry step to pay back about as fast as the Arms Industry step beside it. Then a player chooses by place and good, not because one building is simply better.

| Level | Price (new default) | Value at base prices | Build time | Health |
|---|---|---|---|---|
| I | $30M, 8k materials, 4k iron | $58M | 18 hours | 20 |
| II | $140M, 30k materials, 15k iron | $245M | 1 day 6 hours | 30 |
| III | $500M, 80k materials, 40k iron, 12k electronics | $830M | 2 days | 40 |
| **all three** | $670M, 118k materials, 59k iron, 12k electronics | **$1,133M** | 4 days | |

(The first draft: I $58M, II $116M, III $301M, $475M in all, about the value of a full Bunker. The new default costs more than a full Bunker, $496M, but a level III resource province makes twice a whole city.)

**Days to pay for itself** (the first Local Industry, average city, base Market prices, before the administration factor):

| Level | Oil | Materials | Iron | Electronics | Rare |
|---|---|---|---|---|---|
| I | 5.3 | 8.2 | 9.4 | 10.8 | 5.2 |
| II, new default | 17.8 | 27.6 | 31.8 | 36.6 | 17.7 |
| III, new default | 30.2 | 46.8 | 53.8 | 62.1 | 29.9 |
| II, first draft | 8.4 | 13.1 | 15.0 | 17.3 | 8.4 |
| III, first draft | 10.9 | 17.0 | 19.5 | 22.5 | 10.9 |
| Arms Industry II, for comparison | 19.1 | 29.7 | 34.1 | 39.4 | 19.0 |
| Arms Industry III, for comparison | 30.4 | 47.2 | 54.3 | 62.6 | 30.2 |

**It costs more the more you own,** like the Arms Industry (BLD-2, +40% each): +20% for each other Local Industry the nation already owns. The 2nd costs x1.2, the 4th x1.6, the 8th x2.4, the 16th x4.0.
Russia's 16th, at level I, pays back in about 21 days (before the factor below), so big countries cannot max everything cheaply. A small country's 3 cost x1.0, x1.2 and x1.4.

**Payback by country size.** All the payback days above are worked out before the nation's administration factor (between 0.6 for a big empire and 1.6 for a small nation, `rules/economy.js`) and the tier catch-up. Both apply to every good, so they change Local Industry and the Arms Industry alike, and the comparison above holds. In real days: **Russia's or the USA's Local Industry I pays back in about 9 days, not 5; Germany's in about 4; Israel's in about 2.** The tables "if every resource province were built" below are also before this factor.

**Health ("each level adds a bit of HP"),** on the Bunker's scale, where one hit takes 20:
- **New default, 20 / 30 / 40:** level I falls to one hit, as every building does today; levels II and III fall to two (the first hit drops them a level). These are CoN's steps (10 / 15 / 20 in the search summaries, 1 : 1.5 : 2), doubled to our hit size.
- The first draft had 20 / 45 / 70. That is 1 : 2.25 : 3.5, not CoN's steps, and level III took 4 hits: more than "a bit". It is the other choice in question 6.
- It repairs 2.5 health an hour, like the Bunker (8 hours per hit). A province Bunker still shields it at level-1 strength.
- If you meant extra defence for the province's garrison, see question 6.

### What it does to a nation's goods (day 1, all goods valued at base market prices)

**The catch.** Today every random oil field gives 2,400 oil, 28% of an oil city. Your 10% base gives about 860. Nations with many oil fields in the countryside would start poorer:

| Nation | Resource provinces | Goods today ($M a day) | New rule, nothing built, **no make-up** | Make-up added to the capital |
|---|---|---|---|---|
| Russia | 16 | 261 | 184 (**-30%**) | oil 16.2k, materials 6.5k, iron 6.7k |
| United States | 14 | 232 | 191 (-18%) | oil 7.2k, materials 5.3k, iron 6.4k |
| China | 16 | 187 | 161 (-14%) | oil 7.2k, materials 1.4k, iron 3.1k |
| Brazil | 8 | 226 | 201 (-11%) | oil 6.0k, materials 2.0k, iron 2.3k |
| Japan | 3 | 277 | 261 (-6%) | oil 3.3k, materials 2.8k, iron 1.5k |
| Saudi Arabia | 3 | 308 | 294 (-4%) | oil 6.4k |
| Germany | 3 | 297 | 292 (-2%) | oil 3.0k |
| Cuba | 3 | 310 | 317 (+2%) | oil 1.1k |
| Israel | 1 | 327 | 331 (+1%) | none |

**My default (question 7):** the capital's state industry makes up what each nation loses, good by good. It is worked out once at game start and is fixed after that.
Then no nation starts poorer, and the starting balance that the starting-armies and economy checks were tuned on still holds. The world's make-up is about $690M a day of goods, 3.5% of all goods.
Like the rest of the state industry, it moves with the capital.

**A side effect of the make-up:** it moves oil from capturable fields into the capital. So taking a nation's oil country hurts it less than today, and taking its capital hurts it more.

**With the make-up, if every resource province were built to one level** (the most a nation could ever get; before the administration factor; the rising price makes this slow for big countries):

| Nation | Today | Day 1 (new rule + make-up) | All at I | All at II | All at III |
|---|---|---|---|---|---|
| Brazil | 226 | 230 (+1%) | 272 (+20%) | 325 (+44%) | 431 (+90%) |
| Germany | 297 | 302 (+2%) | 335 (+13%) | 375 (+26%) | 456 (+53%) |
| Saudi Arabia | 308 | 315 (+2%) | 347 (+13%) | 388 (+26%) | 468 (+52%) |
| Russia | 261 | 266 (+2%) | 333 (+28%) | 416 (+60%) | 583 (+124%) |
| United States | 232 | 241 (+4%) | 309 (+33%) | 393 (+70%) | 563 (+143%) |
| Japan | 277 | 282 (+2%) | 298 (+8%) | 319 (+15%) | 360 (+30%) |
| Cuba (small) | 310 | 321 (+4%) | 351 (+13%) | 390 (+26%) | 466 (+50%) |
| Israel (smallest) | 327 | 331 (+1%) | 344 (+5%) | 362 (+11%) | 397 (+21%) |

Money ($M a day) is not touched: resource provinces make goods only.

Big countries gain the most if they max everything. That cuts against "big countries are bigger, not much richer" (NAT-3). Four things hold it back:
- the administration factor (a big empire gets 0.6 of it, a small nation up to 1.6);
- the +20% price rise per Local Industry;
- the new prices of II and III (a month to pay back level III);
- the computer's payback limit (section 4).

### What it does to the market (more supply, lower prices)

World goods a day if every resource province reached a level, with the make-up:

| | Oil | Materials | Iron | Electronics | Rare |
|---|---|---|---|---|---|
| Today | 1,687k | 1,886k | 1,348k | 519k | 721k |
| Day 1, new rule | +2% | +1% | +1% | +3% | +4% |
| All at I | +16% | +10% | +13% | +13% | +12% |
| All at II | +35% | +21% | +28% | +26% | +23% |
| All at III | +73% | +42% | +57% | +53% | +45% |

### Headless test: what the computer builds by day 30 and day 60

68 computer nations, the nations world, two seeds (12345 and 7), averaged. All runs on in-memory copies of the rules.

Five ways were run. The first draft reported only the "loose" run; the reviewer pointed out that it did not use the rule of section 4. Both earlier runs are kept here, next to the rule actually proposed:

| Run | Computer rule | Capital make-up | Local Industry levels by day 10 / 30 / 60 (world, of 825 possible) | Started by day 60: level I / II / III | Nations with none, day 30 / day 60 | World goods, day 60 (today = 24,797, $M a day) | Units, day 60 (today = 6,515) |
|---|---|---|---|---|---|---|---|
| today (master) | | | - | - | - | 24,797 | 6,515 |
| new rule, nothing built | | no | 0 / 0 / 0 | - | 68 / 68 | 24,403 (-2%) | 6,472 |
| "li": strict test | pays back in 12 days or less; cash above price + $150M + its savings; 20k of each good to spare | no | 1 / 4 / 32 | 24 / 8.5 / 1 | 65 / 49 | 25,095 (+1%) | 6,474 |
| "li2": loose test (the first draft's numbers) | 20 days or less; cash above price + $90M; no goods reserve | no | 35 / 150 / 220 | 164 / 55 / 3.5 | 8 / 0.5 | 27,352 (+10%) | 6,395 (-2%) |
| **proposed rule, first-draft prices** | section 4: 40 days when the good is short, 20 days with more than $200M, 60% of that at war; cash above price + $90M | **yes** | 5 / 60 / 98 | 82.5 / 17.5 / 2.5 | 37.5 / 22.5 | 26,576 (+7%) | 6,399 (-2%) |
| **proposed rule, new default prices** | the same | **yes** | 5 / 64 / 98 | 99 / 0 / 0 | 41.5 / 26 | 26,272 (+6%) | 6,502 (0%) |

What the proposed rule does, with the new default prices:
- First builds on day 3 to 7, mostly oil and rare materials (oil 40-47, rare 17-19, materials 14-19, iron 12-13, electronics 7-10 by day 60).
- About 100 resource provinces at level I by day 60. **No level II or III in the first 60 days:** at $245M and more, with the +20% rise, they rarely pay back within 20 days, and the computer seldom has the cash when a good is short. That matches how it treats Arms Industry II and above.
- The 26 nations with none by day 60 are mostly B and C nations (Africa, the Middle East, parts of Europe and South America; the UK and Mexico too): their sites did not pay back within the limits, or their cash stayed low.
- The make-up works: on day 1 the world's goods are 2% above today (a nation that gains in one good keeps it, a nation that loses is made up), and no nation starts poorer.

Goods a day ($M at base prices) for some nations, proposed rule with the new default prices:

| Nation | Day 30 today | Day 30 proposed | Its levels | Day 60 today | Day 60 proposed | Its levels |
|---|---|---|---|---|---|---|
| Brazil | 271 | 283 (+4%) | 2.0 | 273 | 289 (+6%) | 2.5 |
| Germany | 367 | 403 (+10%) | 2.5 | 372 | 409 (+10%) | 2.5 |
| Saudi Arabia | 394 | 409 (+4%) | 1.5 | 401 | 424 (+6%) | 2.5 |
| Russia | 294 | 317 (+8%) | 3.5 | 297 | 320 (+8%) | 3.5 |
| United States | 264 | 288 (+9%) | 3.5 | 268 | 298 (+11%) | 4.5 |
| Japan | 346 | 354 (+2%) | 2.0 | 348 | 357 (+3%) | 2.0 |
| Cuba (small) | 397 | 410 (+3%) | 1.5 | 399 | 425 (+7%) | 1.5 |
| Israel (smallest) | 432 | 427 (-1%) | 0 | 444 | 438 (-1%) | 0.5 |

World prices ($M per 1,000; base: oil 3.20, materials 2.40, iron 2.20, electronics 4.20, rare 6.50):

| Day | Way | Oil | Materials | Iron | Electronics | Rare |
|---|---|---|---|---|---|---|
| 30 | today | 3.35 | 2.57 | 2.25 | 3.85 | 5.68 |
| 30 | proposed, new prices | 3.20 (-4%) | 2.54 (-1%) | 2.35 (+4%) | 3.86 (0%) | 5.55 (-2%) |
| 60 | today | 4.74 | 1.89 | 2.37 | 4.12 | 5.69 |
| 60 | proposed, new prices | 4.42 (-7%) | 1.82 (-4%) | 2.30 (-3%) | 4.02 (-2%) | 5.48 (-4%) |

So Local Industry adds about **2 to 11%** to a nation's goods by day 30 to 60 (world +4% on day 30, +6% on day 60), and prices fall by up to 7%.

## 4. The computer's build logic

It fits into the computer's existing economy step (`rules/ai.js`, the Arms Industry block), so there is no new habit to tune separately.

- **When.** In the same turn step where it now picks one Arms Industry project, or 2 for a power over 150 provinces, or 3 when rich.
  For each good it needs, it compares the best Arms Industry level with the best Local Industry level and builds whichever pays back sooner.
- **Same limits as the Arms Industry:** 40 days when the good is really short (`AI_PAY_NEED`). 20 days as a plain investment, with more than $200M in the bank (`AI_PAY_FREE`).
  At war, units come first: the limit is cut to 60%.
- **Where:**
  - only its own resource provinces, homeland first (annexed land counts at half, occupied at a quarter, as their output does);
  - not on a front line: no province bordering a nation it is at war with, and no enemy forces within 2 provinces;
  - morale 50 or more;
  - not while that province's convoy is being sunk.
- **What order.** By payback, so level I goes almost everywhere first, oil and rare first. With the new prices, level II comes only where the good is short (it pays back in 18 to 37 days) and level III almost never in the first two months.
- **It pays like a player:** money and goods from its stock. If it lacks materials or iron, it buys them on the Market the way it does for the Arms Industry.
- **Captured Local Industry** keeps working at the captor's occupied or annexed rate. The computer only builds on it if the province is annexed.

The test of this rule (section 3, last table) used a simpler form: Local Industry as its own project next to the Arms Industry (one at a time per nation), homeland only, goods from stock only (no Market buying), no front-line forces check. The build would put it inside the Arms Industry step as described here, so the real computer may build a little less Local Industry (it shares the project slot) or a little more (it can buy goods).

## 5. The look (drawn in code, province rule)

`d18-local-industry-look.jpg`:

- **Drawn in code in the option B style,** like the Field Hospital, the province Bunker and the building site that you OK'd on 28 November. **No new pictures, $0 Gemini.**
- **Plainer than city buildings** (ART-BIBLE "Province buildings"): earth, timber and grey sheet colours. No paved yard, fence, tower or crowd of vehicles.
  Even level III stays smaller than the city Arms Industry I.
- **Five looks, one per good. Each level adds one part:**
  - oil: pumpjacks and round tanks;
  - iron: a headframe, spoil heaps, a shed, then a rail spur;
  - materials: a quarry, timber stacks, then a second pit and a rail spur;
  - rare materials: a small terraced pit with settling ponds;
  - electronics: low grey workshops (not the city's sawtooth halls).
- **Going up:** the level I look shown faded, never the city crane, as the province rule says. **Damaged:** the same smoke wisp as other buildings.
- **Fit into the pending job:**
  - Local Industry joins **PROVINCE BUILDINGS AND HOSPITALS** (docs/QUEUE.md) as its fourth province item, after the Field Hospital, the province Bunker and the building site. (The Logistics depot is not part of that job: it is its own LOGISTICS build.)
  - It uses the same code-drawn path and the same province layout, so several province buildings can stand in one province.
  - **One thing is built at a time in a province** (LOGISTICS-PROPOSAL question 7: "the province's one building slot", default "share it, as today"). While a Local Industry is going up, no Bunker or Field Hospital can be started there, and the other way round.
  - The build menu of a countryside province shows it only where the province has a resource.
  - It adds one line to the ART-BIBLE's "What this covers" list.

## 6. Rules change, checks, old saves

| Part | Change |
|---|---|
| `tools/build-nations.js` -> `nations.js` | the resource-province table (province -> good, for the nations world's map), generated like the cities' resources (MAP-3: never by hand); the deposit-list fixes above |
| `rules/data.js` | Local Industry in `BUILD` (key `li`, countryside only, 3 levels from its own table: prices, times, health); `RP_SHARE = [0.10, 0.50, 1.00, 2.00]`; the +20% rise |
| `rules/state.js` | at game start: each nation's reference output per good (`N.rref`) and the capital make-up (`N.mkup`); `S.rp = 1` marks a game with resource provinces |
| `rules/economy.js` | `provYield`: a resource province gives `ref x share(level)` of its good; other countryside keeps money, manpower and the electronics trace but no longer the oil, ore or iron trickle; `income0` adds `N.mkup` at the capital |
| `rules/production.js`, `rules/combat.js` | the price and rise; Local Industry health and repair like the Bunker (`bldHit`) |
| `rules/ai.js` | section 4; its two target-value lines and `rules/territory.js` (land value) and `rules/trade.js` (`neuGood`) read the resource table instead of the old oil flag |
| `index.html` | build menu and province panel ("Resource: Oil, Campos Basin, 875 a day; Local Industry I: 4,373"), the code-drawn building, resource bubbles; the small oil-drop marker drawn today on oil provinces from hexPx 8 (`index.html` line 11969) is replaced by the bubble |

- **ECO-5 changes.** New wording: "Countryside gives money and manpower; resource provinces give 10% of the country's average city of that good, Local Industry I/II/III 50/100/200%; the capital makes up the old countryside trickle (fixed at game start)."
  BLD gets a new line for Local Industry, and BLD-4 (Arms Industry: +25% a level, level I half price) gets a note that Local Industry is priced to match it step by step. ECO-1 and ECO-2 do not change: no city's resource moves.
- **Nations world only** (my default, question 9). The classic world (kept only for old saves) keeps today's countryside, so `tools/golden-12345.txt` stays the same.
  That file is played on the classic world (`tools/split-golden.js`), and so is `node tools/headless.js --check`.
  If you want it in the classic world too, the golden file must be re-recorded in the same commit, and the commit must say so.
- **Re-recorded or re-run for the nations world:**
  - `node tools/eco-check.js` (day-1 floors: more than 4,000 oil, materials and iron for every nation; this holds with the make-up);
  - `node tools/nations-balance.js`;
  - the T6 long game, the starting-armies balance and `.test/nat-oldsave.js`.
- **Old saves.** A save without `S.rp` keeps today's countryside and has no Local Industry, the same way saves with the old Economy research keep their bonus (ECO-12).
  New games get resource provinces. Nothing to refund.

---

# D19. City bubbles

## What they show

| | City bubble | Resource bubble (D18) |
|---|---|---|
| Shape | a round pin whose tip touches the city's point | a **smaller** round pin over the province's centre |
| Size | 18 px desktop, capital 22 px; about 19 / 23 px on a phone; tap area at least 28 px | **14 px** (16 px on a phone) |
| Rim | **thick, in your side colour**: own green, ally blue, at war red, others grey (colour-blind palette as for the counters) | **thin and light**, the same for everyone |
| Inside | the city's resource icon on a dark disc | the province's resource icon on a dark disc |
| Capital | gold rim, side-colour disc, white star (every capital makes money, so the icon would always be the same) | - |
| Extra | - | a small gold 1-3 badge when a Local Industry is built |
| Name | not in the bubble; names follow the label rules (B4). With D20, the name can carry the VP, "Kabul (6)" (question 14) | none |
| Tap | opens the city, as a tap on the city does | opens the province |

**How the two are told apart.** Three ways at once: size (18 against 14 px), rim (a thick side-colour ring against a thin light one) and, mostly, **zoom**: in the new default the two kinds only share hexPx 10 to 14, where the city bubbles are already fading out. In CoN (your picture 3) the two look the same and only the city's name tells them apart.

## From which zoom

Our zoom is measured in hexPx (screen pixels per old map hex):
- the whole world fits at about 4.5 on a phone and 4.7 on a desktop (the furthest flat-map zoom); past that, the game turns into the globe;
- the play zoom is 24-40, about 28 by default;
- the closest is 240.

Today, capital names show from hexPx 4, other city names from 8 and province names from 9. Free countries' names show at 3.2-15.

| Zoom (hexPx) | City bubbles | Resource bubbles |
|---|---|---|
| Globe (past the furthest zoom) | **none** (the globe is the overview for turning the world; it keeps its look) | none |
| 4.5 - 6 (world, continent) | capitals, your own cities and cities of 8 million people or more (the map's own "big city", the 6-VP band of D20); a smaller one is skipped where it would overlap | hidden |
| 6 - 10 | capitals, your own cities and cities of 2.5 million or more (the map's middle size; 374 of the 714 cities); a smaller one is skipped where two would overlap | **hidden** (first draft: shown) |
| 10 - 14 | fading out as the city names and city art take over | shown; a smaller one is skipped where two would overlap |
| 14 - 40 (play zoom) | hidden | shown |
| 40 - 60 | hidden | fading out; the Local Industry drawing itself shows |

**How many pins a view holds** (counted on the mockups, desktop 1600 x 900 unless said):

| View | First draft | New default |
|---|---|---|
| Whole world, desktop (hexPx 4.7) | 71 city pins | 71 (unchanged) |
| Whole world, phone (hexPx 4.5) | 41 city pins | 41 (unchanged) |
| Europe, hexPx 7 | 178 city pins | about half (cities under 2.5 million drop out): roughly 90 (estimate) |
| Brazil and South America, hexPx 7 (`d19-hex7-city-and-res-bubbles-brazil.jpg`) | 136 city + 17 resource = **153 pins**: too busy, against your B3 note "too crowded" | about 70 city pins, no resource pins (estimate) |
| Phone, Brazil, hexPx 9 | 27 city + 6 resource = 33 | about 15 city pins, no resource pins (estimate) |
| The Gulf, hexPx 11 | 122 resource pins (Qatar, Kuwait, the Emirates and Iran's oil all in one view) | the same view, with overlapping pins skipped: fewer, not counted yet |

The "estimate" rows follow from the share of cities over 2.5 million; the build would re-count them on real screenshots.

## Keeping it uncluttered with B4 and B8

- **B4 (country names when zoomed out)** are large, pale, spaced letters. They are drawn first and the bubbles go on top.
  The bubbles have dark discs, so both stay readable. A country name moves to a free spot when it would cover more than one bubble; it already does this for counters.
- **B8 (far unit marker: a white diamond in a side-colour square)**: the unit square takes the city's point.
  The city bubble is lifted by the square's height, so its tip touches the top of the square and the two read as one stack. You can see the clash this solves at Brasília in `d19-phone-city-and-res-bubbles-brazil.jpg`.
- **B3 (province names only on tap)** frees most of the room the bubbles need. **B7 (smaller map flags)** helps too.
- **The resource icons** are today's top-bar icons. If C14 remakes them, the bubbles use the new ones.
- **Speed:** each bubble is a ready-made small picture (about 60 kinds), at most about 250 on screen, redrawn only when the view moves. The Battery saver is not affected.
  Checks: `.test/battery.js` and the pan frame-rate test.

## This brings back a city marker

LATER.md "Removed features (do not bring back)" lists **"City markers, city levels, hatching, free neighbouring-province vision and city radar"**, and DECISIONS.md MAP-6 says "City markers removed".
City bubbles are a kind of city marker, at far zoom only. **Your D19 request overrides that line.**

When this is built, MAP-6 and the LATER.md line would change to: "City markers came back as city bubbles at far zoom (owner D19, 30 November 2026); city levels, hatching, free neighbouring-province vision and city radar stay removed."

---

# How this fits with D17 and D20

- **Game speed and length.** All payback days here are game days. D20 expects a strong player to need about 60 to 170 game days for a win (set by your playtest, D20 question 1), and D17 plans 1 game day = 1 real day. With the new prices, Local Industry I pays back in about a week, II in about 3 weeks and III in about a month: III is a mid-game item in such a game. (At the first draft's prices, III paid back in 11 to 23 days.)
- **Incomes.** Local Industry adds about 2 to 11% (world +4% on day 30, +6% on day 60) of goods by day 30 to 60 in the test (much more if every province reached III). D17 lets a payer add speed-ups, a supply pack and a second queue slot. Both make conquest a little faster; D20's playtest measures the pace with them.
- **"Big city"** is 8 million people in both D19 (bubbles at the world view) and D20 (the 6-VP band): the map's own size.
- **Gold (D17):** Local Industry is an ordinary building, so a gold speed-up for buildings also covers it. Nothing extra is needed.
- **No launch-plan document exists.** "What players buy" is only in LATER.md's Gold, Premium pass and Daily rewards sections, which JOB-11 keeps as plans. Nothing here touches them.
- **Sources.** None of the three proposals could open a CoN page. Every CoN number not in your pictures is marked "from search summaries, not checked".

# Notes

The test scripts are in `/tmp/claude-0/-home-user-iron-meridian/7fd07611-91e4-5b00-ba43-06c622a65904/scratchpad/d30/`:
- `rp/select.js` (the deposit list and the selection) and `rp/rp.json` (the 275 provinces);
- `rp/ref.js` (reference cities); `rp/natinc2.js` (the day-1 tables);
- `rp/sim.js` with `rp/rpatch.js` (the first runs "li" and "li2") and `rp/report.js`;
- `rp3/sim3.js` with `rp3/rpatch3.js` (the proposed rule with the make-up, both price sets), `rp3/report3.js`, `rp3/pay.js` (the Arms Industry comparison);
- `rev/rpf.js` (the islet and empty-province check);
- `rp/shot.js` (the map pictures) and `rp/li-sheet.html` (the look sheet).

# Questions (my default in brackets)

1. Resource goods: oil, materials, iron and rare from real deposits; electronics only as "industrial parks" by country's needs; no money or manpower provinces? [Yes]
2. How many: about 275 resource provinces, 12% of the countryside, at least 3 per nation (or all its countryside if it has fewer), at most 5 oil and 3 of each other good (2 electronics)? Or denser, like CoN (about 1 in 5)? [275, as proposed]
3. "A city with the same resource in that country": the average of the country's starting cities of that good, base output, fixed at game start? [Average]
4. Levels: 50%, 100% and 200% are the province's whole output, not added on top of the 10%? [Whole output]
5. **Prices.** (a) New default: I $58M, II $245M, III $830M (each step pays back about as fast as the Arms Industry step beside it: 5, 18 and 30 days for oil). (b) First draft: I $58M, II $116M, III $301M; then Local Industry II and III are 2 to 9 times better value than Arms Industry II to V, and the Arms Industry above level I becomes a poor buy for players and the computer. Times 18 h / 30 h / 48 h and +20% for each other Local Industry owned either way. [(a)]
6. "A bit of HP": the building's own health on the Bunker's scale. (a) 20 / 30 / 40, CoN's steps: level I falls to one hit, II and III to two. (b) The first draft's 20 / 45 / 70: level III takes 4 hits. (c) Extra defence for the garrison in that province instead. [(a)]
7. Day-1 loss for countries with many oil fields (Russia -30%, USA -18%, Brazil -11%): make it up in the capital, keep the old countryside trickle on top, or let them start leaner? [Make it up in the capital; taking a nation's capital then hurts it more, its oil country less]
8. Saudi Arabia has only 2 oil provinces, because its two oil cities (Hofuf, Hafar al Batin) take up most of its oil region. Add a third at Shaybah in the Rub' al Khali? [Yes, add Shaybah]
9. Nations world only, so the classic world, old saves and the golden fingerprint stay as they are? [Yes]
10. The computer: Local Industry and Arms Industry in one economy step, compared by payback with the Arms Industry's limits (40 days when short, 20 days with more than $200M, 60% of that at war), never on a front line? [Yes]
11. The look: drawn in code, 5 looks x 3 levels, built inside the province buildings and hospitals job, no Gemini? [Yes]
12. Captured Local Industry keeps working at the occupied or annexed rate? [Yes]
13. City bubbles: shown below hexPx 14, fading out from 10 to 14; at the world view only capitals, your cities and cities of 8 million or more; from hexPx 6 to 10 also cities of 2.5 million or more; none on the globe? [Yes]
14. City bubble content: the city's resource icon with your side colour as the rim; capitals with a gold rim and a star. And with D20: show the city's VP in its name label, "Kabul (6)", as CoN does in your picture 3? Or a VP number under the bubble, or no VP at all? [Resource icon and side colour; VP in the name label once D20 is built]
15. Resource bubbles from hexPx 10 to 40 (first draft: from 6), fading out to 60, smaller and with a thin light rim, with the Local Industry level as a gold badge? [Yes]
16. Replace today's small oil-drop marker with the resource bubble? [Yes]
17. Record that D19 overrides "City markers ... do not bring back" (MAP-6 and LATER.md) when it is built? [Yes]
18. Fix the deposit list in `tools/build-nations.js`: Navassa Island out (the Moa box tightened to Cuba), Kermadec Islands replaced by New Zealand's busiest countryside province (Southland or West Coast)? [Yes]

---

## Review (3 December 2026)

An independent review of the 2 December answer section. What changed after it:

- **Accepted questions corrected:** D18's accepted questions are 1-10, 12 and 18. Questions 13-17 were the D19 city-bubble questions, which are still open; the note had wrongly said "12-18".
- **D19 question 5:** no longer asks again whether the resource bubble stays on top of every Local Industry. You decided that. Only the zoom range is asked.
- **New D19 mockups without any capital marker**, desktop and phone, drawn in code at no cost: `shots/2026-12-03/proposals-1202/`.
- **Pictures:** one Gemini picture per Local Industry level, with the card and the map picture made from it at no cost. Batch (c) is 5 pictures, about $0.41, at most $0.71 (was 8 pictures, $0.55 / $0.90).
