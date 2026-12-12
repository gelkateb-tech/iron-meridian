# Hospitals (job hospitals-1211)

Branch `hospitals-1211`. This is an owner-approved rules change. It is not merged, and the owner sees it before any Dev Build.

The owner's words, 11 December 2026, verbatim:

> 4. HOSPITALS: build them now, from LATER.md, with the Gemini pictures already made (assets/art-src/ba-ab-hospital-*, ba-ab-field-hospital-*).
> - Hospital in cities, 5 levels, like CoN's Military Hospital: mainly healing. Level 5 heals troops 6 HP a day, with the lower levels scaled like CoN's. Use the hospitalF(p) hook.
> - Plus a small city-growth boost like CoN's (see part 2, point 11).
> - Field Hospital, buildable near the front, heals slower than a city Hospital.
> - Show me before it goes on a Dev Build.

> 11. HOSPITAL GROWTH: match CoN's growth boost. I remember it as about 0.6; check what's known and propose the number.

> 3. CITY GROWTH: 1% a day is OK.

## 1. What is known about CoN's hospitals

Found by web search, standard mode. The two CoN wiki sites could not be opened from here: both hosts are outside this session's network, so I read only the search engine's summaries of them. Treat every number below as second-hand.

| Fact | What the sources say | Confidence |
|---|---|---|
| City healing, no hospital | +1 HP a day per unit in a city | Medium: one wiki's Combat page |
| Military Hospital, levels 1-5 | adds +1 HP a day per level, so +1 ... +5 | Medium: the same page |
| Military Hospital level 5, total | "troops heal 6 hitpoints a day, or 0.25 hitpoints every 1 hour" | Medium-high: the other wiki's Military Hospital page. It agrees with 1 + 5 from the first, and with the owner's "6 HP" |
| Countryside healing, no hospital | +0 HP a day in a province ("provinces" in CoN means the countryside) | Medium |
| Field Hospital, levels 1-3 | +1 / +2 / +3 HP a day. A unit heals anywhere inside the province's borders, not only at its centre | Medium |
| Population growth | Hospitals "significantly boost" population growth in their city. A 2019 update made "a more noticeable benefit to unit healing and population growth" | Medium for the fact. **No number found** |
| Costs and build times | Not found for either building | None |
| "Near the front" for the Field Hospital | Not found. As far as the summaries go, CoN lets it be built in any province of your own | Low |

Sources:
- [Conflict of Nations wiki (wiki.gg), Military Hospital](https://conflictofnations.wiki.gg/wiki/Military_Hospital)
- [Conflict of Nations wiki (pages.dev), Combat](https://conflictnations-wiki.pages.dev/Combat.html)
- [Conflict of Nations wiki (pages.dev), Provinces](https://conflictnations-wiki.pages.dev/Provinces.html)

## 2. How CoN's numbers map onto ours

Our healing works differently from CoN's:
- CoN heals a fixed number of HP a day per unit.
- We heal a share of each unit's health a day: 25% in your own city, 10% elsewhere when supplied.

Our Motorized Infantry has 10 health, so our plain city already heals it 2.5 HP a day. CoN's plain city heals 1.

So CoN's totals (2, 3, 4, 5, 6 HP for levels 1-5) can't be copied as they are. Levels 1 and 2 would heal *slower* than our city does with no hospital at all.

What I built keeps CoN's shape:
- Each level adds the same step.
- Level 5 is the owner's 6 HP a day, on our standard 10-health infantry.
- The steps start from our own city rate.

That gives an equal step of 0.7 HP a day per level: (6 - 2.5) / 5 = 0.7. In the rules this is one number per level, multiplied into today's rate through `hospitalF(p)`:

| Hospital level | City rate | × factor | Infantry (10 health) | Tank (14 health) | CoN, same level |
|---|---|---|---|---|---|
| none | 25% | 1 | 2.5 HP a day | 3.5 | 1 |
| I | 32% | 1.28 | 3.2 | 4.5 | 2 |
| II | 39% | 1.56 | 3.9 | 5.5 | 3 |
| III | 46% | 1.84 | 4.6 | 6.4 | 4 |
| IV | 53% | 2.12 | 5.3 | 7.4 | 5 |
| V | **60%** | 2.40 | **6.0** | 8.4 | 6 |

CoN's Field Hospital adds the same +1 per level as its Military Hospital, so ours does too: +0.7 HP a day per level on 10-health infantry, starting from our 10% field rate.

| Field Hospital level | Province rate | × factor | Infantry | CoN |
|---|---|---|---|---|
| none | 10% | 1 | 1.0 | 0 |
| I | 17% | 1.7 | 1.7 | 1 |
| II | 24% | 2.4 | 2.4 | 2 |
| III | **31%** | 3.1 | 3.1 | 3 |

- The Field Hospital is always slower than a city Hospital: level III (31%) is below Hospital I (32%), as the owner asked. In CoN, a Field Hospital III (3 HP) actually beats a Military Hospital I (2 HP).
- A Field Hospital III does beat a plain own city with no Hospital (31% against 25%). CoN's does the same (3 HP against 1).

Rules for both buildings:
- **Who heals:** ground forces only. Ships keep the Naval Yard's repair and aircraft their maintenance. CoN's "troops".
- **Where:** your own forces, standing still in the province, supplied and out of battle, as for all healing today. An ally's hospital does not help you.
- **Knocked out:** a knocked-out hospital does nothing until it works again.
- **Gas and radiation:** no healing in a gas or radiation zone, hospital or not.
- **Logistician:** the Logistician commander still multiplies the rate (x1.5 per rank), as it does today.

## 3. The growth boost: 0.6

What "about 0.6" means in CoN terms: I could not confirm it. The search found the boost described but no number. The most natural reading of the owner's memory is a tooltip line of about +0.6 (percent, or percentage points, of growth a day) at the top level.

With our growth of 1% a day (owner: "1% a day is OK"), I read it as **+0.6 percentage points a day at Hospital V**, with equal steps like the healing:

| Hospital level | City growth a day (morale over 70) | While under its starting size |
|---|---|---|
| none | 1% | 3% |
| I | 1.12% | 3.12% |
| II | 1.24% | 3.24% |
| III | 1.36% | 3.36% |
| IV | 1.48% | 3.48% |
| V | **1.60%** | 3.60% |

- **The ceiling does not move.** A city still grows only to the floor of its next level, at least 25% over its start (`cityPopCap`). The Hospital only gets it there sooner. At 1% a day, +25% takes 22.4 days; at 1.6% it takes 14.1 days.
- **Is it "small"?** It is +60% on the pace. If the owner meant a smaller boost, the per-level number is one constant (`HOSP_LV[l].grow`).

## 4. Prices and build times

CoN's prices were not found, so these follow our own buildings. Each level costs more than the one before. There is no upkeep.

The table shows the raw table values; the game scales materials, iron and electronics by RES_K, as it does for every building.

| | Level | Money | Materials | Iron | Electronics | Days |
|---|---|---|---|---|---|---|
| Hospital | I | $30M | 5 | | | 2 |
| | II | $50M | 8 | 4 | | 2 |
| | III | $80M | 14 | 8 | | 3 |
| | IV | $120M | 20 | 12 | 4 | 3 |
| | V | $170M | 28 | 16 | 8 | 4 |
| Field Hospital | I | $20M | 4 | | | 1 |
| | II | $35M | 6 | 3 | | 1 |
| | III | $55M | 10 | 5 | | 1.5 |

For comparison:
- A whole Hospital (I-V) costs $450M. A whole Bunker costs $496M; a Recruiting Office I costs $40M; a Bunker I costs $36M.
- A whole Field Hospital costs $110M.
- These are the prices of the 27 November proposal (docs/PROVINCE-HOSPITALS-PROPOSAL.md), which the owner never answered. They are reused here because they sit well with our other buildings.

## 5. Where they stand

- **Hospital:** cities only, one per city, key `hosp`.
- **Field Hospital:** key `fhosp`. A countryside province of your own (a city has the Hospital), at war, with land of a nation you are at war with within **3 provinces** (steps over land).
  - Once built it keeps working, and can still be raised, when the front moves away.
  - CoN's rule for "near the front" was not found, so this is a proposal (question H2).
- Both can be bombed, hit by missiles or sabotaged, and go with the land when it is captured, like the other buildings. As strike targets they rank low (1.5 and 0.5, against the Bunker's 1.5 and the Army Base's 4).

## 6. The computer

- **Hospital, at war** (a quarter of its turns):
  - It builds in a city with an Army Base (or its capital) that has enemy land within 3 provinces or holds its wounded forces, with no enemy in the city.
  - At most one per 10 cities (at least 1, at most 4), keeping $200M over its reserve.
  - It raises one to level II-III only while wounded forces stand there ($300M kept over).
- **Hospital, rich at peace** (cash over $900M, a tenth of its turns): its capital's, then its biggest still-growing city's, for the growth. At most 2.
- **Field Hospital, at war** (a quarter of its turns):
  - It builds where at least 2 units of its wounded ground forces stand still in its own countryside near the front, never within 2 steps of another of its own. At most 2.
  - It raises one to II-III while wounded forces use it.
- **Wounded forces:** the computer's badly hurt units (under 45%) now go to the place within 4 provinces that heals them fastest counting the trip (rate over 1 + 0.25 per step): a Hospital city, a plain city, or a Field Hospital's province. They stay put if they already stand at a Field Hospital that heals faster than going.
  - With no hospitals this picks exactly the nearest city, as before.

## 7. Measured

Measured with `node tools/hosp-check.js` (the world64 game, the computer playing every nation; not recorded in any golden).

**Growth and world VP** (`hosp-check.js vp 30`): seeds 1001-1003, no win, wars provoked (4 per 5 days). Three ways:
- **built:** the rules as built.
- **nogrow:** the same, with the Hospital's growth boost off.
- **allV:** every city given a Hospital V on day 1. This is the most the boost can ever do.

| World VP (mean of 3 seeds) | Day 0 | Day 25 | Day 30 | Best nation, day 30 |
|---|---|---|---|---|
| nogrow | 4107 | 4603 | 4646 | 309-329 |
| built | 4107 | 4603 (+0) | 4648 (+2, +0.05%) | 309-329 |
| allV | 4107 | 4705 (+102, +2.2%) | 4772 (+126, +2.7%) | 322-331 |

- **As built, the computer adds about nothing to world VP by day 25-30.** It has only 3-5 Hospital cities by day 30, mostly at level I. It builds them for healing near its fronts, not for growth.
- **The ceiling:** with every city on Hospital V, world VP grows about 20-23% faster than without hospitals (+598 against +496 by day 25), which is +2-3% of world VP by day 25-30.
  - For one nation, the most is about +0.6 pt a day on each city that has a Hospital V. A city at 1.01 a day grows to 1.016: about +16% more population after 25 days than without one (1.016^25 = 1.49 against 1.01^25 = 1.28).
  - A city's VP is its level, so this shows only when a city crosses a level band. The city's cap (the next level's floor) still holds.
- **For the win-limits job:** the boost is **+0.12 percentage points a day per level, +0.6 at level V** (CoN-like; see section 3). Count on **world VP by day 25-30 to be at most +2-3% higher** than without hospitals, and about the same in a normal computer game.

**What the computer builds** (`hosp-check.js wars 60`): seeds 12345 and 7, 60 days, wars provoked (3 per 10 days).

| Seed | Day | Nation pairs at war | Hospitals (all level I) | Field Hospitals (all level I) | Spent |
|---|---|---|---|---|---|
| 12345 | 20 | 6 | 1 | 1 | $50M |
| 12345 | 40 | 13 | 1 | 1 | $80M |
| 12345 | 60 | 15 | 2 | 1 | $80M |
| 7 | 20 | 6 | 2 | 0 | $60M |
| 7 | 40 | 12 | 2 | 1 | $80M |
| 7 | 60 | 16 | 4 | 2 | $160M |

- Seed 12345 on day 40 had 2 Hospital orders but 1 standing: the other was still being built or was lost with its city.
- **The computer is careful with hospitals.** It built a few, one per nation at war, and spent little: at most $160M across the world in 60 days. None were raised above level I in these runs.
- Whether it should build more is a matter of taste: see question H6.

## 8. Pictures

- **Wired from the existing pictures, $0, no Gemini:**
  - The Hospital: `bn-hospital-1..5`, cut from `ba-ab-hospital-1..5`.
  - The Field Hospital: `bn-fhosp-1..3`, cut from `ba-ab-field-hospital-1..3`.
  - Both cut-outs and their layout data (BNMETA, BNFOOT) were already in the game.
- **Used in:** the city sheet's cards, the BUILD list, and the province details.
- **On the map:**
  - **The Field Hospital is drawn.** It is drawn the way the Mercenary Outpost is: on the province's point above its name, smaller than a city's Army Base I. While going up it shows its faded level-I picture with the progress ring, never the city crane. It sits beside an outpost if the province has one.
  - **The city Hospital is not on the map yet.** Every town building stands on its own lot in the town plan, and the owner's rule is "no pasted-on buildings". A Hospital lot changes the town plan, the neighbours' lots and the growth rows. That is the queued "map drawings of the Hospital, Field Hospital, Local Industry and province Bunker" job, and the town look itself is being reworked now (cities-v85-1211). Doing it here would mean doing it twice. Question H4.
- **Nothing missing:** all 8 pictures exist.
- **Review flags** (ART-5: flags only, no redo asked):
  - Hospital 1: "soldier figures near the entrance". The owner kept the tiny soldiers, 4 December.
  - Hospital 5: "off-centre".
  - Field Hospital 2-3: "side tents smaller than asked".
- **Small symbols** (a building with a cross, a tent with a cross) are drawn in code for the build menu while the pictures load. They are plain white on dark, never a red cross.

## 9. The golden

`bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints **GOLDEN same**.
- The golden game is the classic world with no wars in its 10 days, so nobody builds a hospital.
- A building at level 0 is not written into the save.
- The computer's new hospital steps draw no dice at peace unless a nation has over $900M.

The nations world's 10-day headless hash (`node tools/headless.js --days 10 --nations`) is also unchanged: 1133b77bee0f6ce7 before and after.

The rules do change once there is a war or a rich nation:
- Games with wars (tools/hosp-check.js) play differently from the first Hospital or Field Hospital on.
- The healing and growth change only where one stands.

If a later change makes the golden differ, re-record it after the owner's OK, with `node tools/split-golden.js 10 12345 > /tmp/g.txt` and the day lines copied into `tools/golden-12345.txt`. That is not needed now.

## 10. Questions for the owner (built with the default in brackets; each is one constant)

- **H1. Healing scale.** Level V heals 6 health a day on Motorized Infantry (60%), each level +0.7, from our city's 2.5 (25%). CoN's exact totals (2, 3, 4, 5, 6 HP) would need our plain city healing cut from 25% to 10%. [Keep our 25% city rate, equal steps to 6 at level V.]
- **H2. "Near the front"** for the Field Hospital. [Countryside of your own, at war, within 3 provinces of an enemy nation's land. Built ones keep working.] CoN seems to allow any own province.
- **H3. Growth boost.** +0.6 percentage points a day at level V (1% to 1.6%), +0.12 a level; the ceiling unchanged. [As built.]
- **H4. The city Hospital on the map** needs its own lot in the town plan. [Do it in the queued map-drawings job, after the cities job settles the town look.]
  - **Done 12 Dec (cityfix-1212).** The v85 town plan keeps up to 10 hospital blocks (cityPlanGen's `HB`: built-up blocks inside the town, no park, tower or landmark); cityGrowPrep picks the first no lot, road, river or growth building takes, leaves its ordinary buildings out and draws the Hospital there as the town's growth rows (kind `hosp`, from the city's `hosp` level, in cityGrowSig): a white main building with a green cross on its roof (level I), then a wing (II), a second wing (III), a ward tower (IV) and a third wing (V), a few trees at its front. Code-drawn in the plan's own light (c3Hosp, building type 6). The cross is green, not red: the standing rule "never a red cross on white; medical crosses are green". While a Hospital goes up, nothing is drawn on the lot.
- **H5. Prices.** Hospital $30-170M a level ($450M in all), Field Hospital $20-55M; no upkeep. [As built.]
- **H6. How keen the computer is.** In 60-day test games it builds about one Hospital per nation at war, and Field Hospitals rarely. It seldom raises either above level I. [As built: careful. One constant set, `HOSP.ai*` in rules/data.js.]
