# D-note 2. Mercenaries and the Mercenary Outpost: a proposal (nothing built, waiting for your OK)

Owner's note D2 (2 December 2026), verbatim:

> "Mercenary units (proposal with numbers first, then wait for my OK):
> - A new building, the Mercenary Outpost. Mercenary units can only be made once you've built one.
> - Mercenaries cost manpower, and the outpost is expensive to build in cash and manpower.
> - Propose the mercenary units, their stats and costs, where the outpost can be built (city or province), its levels, and how the computer uses it.
> - It needs a Gemini design for the outpost and the units."

This is a proposal only. The game is not changed. All prices and incomes below were measured on master 0a22d6b (Dev Build v78) with the rules run headless on in-memory copies.

**Conflict of Nations:** our docs record no CoN feature like this, and the CoN wiki is blocked from this session, so I did not look further. Nothing here copies CoN's names or art. The unit names are plain descriptive words.

---

## The short version

- **Why mercenaries make sense in our game:** manpower piles up unused. In a 60-day all-computer test, **65 of the 68 nations sat at their manpower storage cap** (median 790k) while money was the thing they ran short of. Mercenaries turn that idle manpower into units.
- **The Mercenary Outpost:** a **countryside** building (not a city), on your own homeland, **one per nation**, 3 levels. Expensive: **$640M, 95k materials, 60k iron, 10k electronics and 380k manpower** for all three levels, about **3 times** the first three levels of the Army Base, Arms Industry or Recruiting Office, plus the manpower.
- **4 mercenary units**, one look for every nation, no research needed:

| Unit | Outpost level | Role | Cost | Upkeep a day |
|---|---|---|---|---|
| Contract Riflemen | I | veteran line infantry, a little better than Motorized Infantry | $12M, 2k materials, **30k manpower** | $1M + 1.5k manpower |
| Technicals | I | fast raiders in armed pickups: weak in a fight, good against artillery and SAMs | $10M, 1k oil, 1k materials, **20k manpower** | $1M + 1k manpower, 250 oil |
| Contract Air Defence | II | a shoulder-launcher team: cheap cover against helicopters and drones | $16M, 2k materials, 3k electronics, **25k manpower** | $1.5M + 1k manpower |
| Contract Drone Team | III | a ground team with small attack drones: good against armour | $20M, 3k materials, 4k electronics, **30k manpower** | $2M + 1.5k manpower |

- **Limits:** a contract cap of **4 / 8 / 12** mercenaries alive at once by outpost level. They get no research upgrades, so they fade in the late game. If your money or manpower runs out at the day change, **one mercenary unit leaves each day**.
- **The computer** builds an outpost only **at war**, from day 20, with 250k manpower and $200M to spare. Today computer nations start no wars by themselves, so in practice it is **a defence against you**: a nation you attack hires mercenaries with the manpower it has been storing. With wars forced in a test, 18 of 68 nations would have built one by day 90.
- **Gemini:** 20 pictures (outpost card and map picture for 3 levels, a style test, and 3 pictures for each unit): about **$1.10**, at most **$1.60** (batch d in `docs/GEMINI-BATCHES-2026-12-02.md`). Only after your OK on this proposal.

---

## 1. Why: manpower piles up today

Headless, nations world, all 68 nations computer-run, no rules changed (2 seeds, 90 days):

| Day | Median manpower | Nations at their manpower cap | Median money | Median units |
|---|---|---|---|---|
| 0 | 90k | 0 | $220M | 8 |
| 10 | 375k-402k | 0 | $214M-219M | 28-29 |
| 20 | 662k-676k | 20-26 | $188M-202M | 48-51 |
| 30 | 790k-805k | 54-55 | $152M-155M | 66-72 |
| 60 | 790k-805k | 65 | $118M-122M | 95-98 |
| 90 | 790k-820k | 67 | $155M-156M | 95-99 |

- Day-1 manpower income is 48k to 60k a day for every nation (Belarus lowest, Russia highest). A Motorized Infantry needs 10k, a Main Battle Tank 12k.
- **Money is what runs short:** net money income falls from about $179M a day at the start to about $64M by day 60 as upkeep grows.
- So the owner's "mercenaries cost manpower" gives manpower a real use. That is the main idea of this proposal.

## 2. The Mercenary Outpost

### 2.1 Where: a countryside province (my default)

| | **Countryside province (default)** | City |
|---|---|---|
| Building slot | Uses an empty province slot. A city keeps its one slot for the Army Base, Arms Industry and so on. | Competes with the city's economy and base buildings |
| Feel | A contractors' compound outside town | One more city building |
| Risk | A second place where units appear, closer to a front | None new |
| Target | Something in the countryside worth defending and raiding | |

**Rules for the place:**
- **Your own homeland** only (not occupied or annexed land).
- **Not next to a nation you are at war with** when you start it (no province that borders one of its provinces), and not where enemy forces stand. Once built, it stays even if the front comes near.
- **One per nation.**
- **One construction at a time in a province**, shared with a Bunker, Local Industry (D18) or Field Hospital there.
- **Visible to everyone**, like every building except the Bunker (BLD-10).
- **If the province changes hands** (capture, treaty or sale), the outpost is **wrecked**, not taken over: contractors do not work for the conqueror. Mercenaries already hired stay with their nation.

### 2.2 Levels

| Level | Unlocks | Contract cap (alive at once) | Training | Health | Build time |
|---|---|---|---|---|---|
| I | Contract Riflemen, Technicals | 4 | normal | 20 | 2 days |
| II | + Contract Air Defence | 8 | normal | 30 | 3 days |
| III | + Contract Drone Team | 12 | 20% faster | 40 | 4 days |

- **Health 20 / 30 / 40** on the Bunker's scale (one hit takes 20): level I falls to one hit; II and III to two. It repairs 2.5 health an hour, like the Bunker. A Bunker in the same province shields it, as for any building. These are the same steps as D18's Local Industry.
- **The contract cap** counts every mercenary unit you have alive, wherever it is. If the outpost loses a level or is wrecked, your mercenaries stay, but you hire no more until you are under the new cap.

### 2.3 Price: "expensive in cash and manpower"

| Level | Money | Materials | Iron | Electronics | **Manpower** | Value at base Market prices (without manpower) |
|---|---|---|---|---|---|---|
| I | $120M | 20k | 10k | | **80k** | $190M |
| II | $200M | 30k | 20k | | **120k** | $316M |
| III | $320M | 45k | 30k | 10k | **180k** | $536M |
| **All three** | **$640M** | **95k** | **60k** | **10k** | **380k** | **$1,042M** |

Set against the buildings you named (`rules/production.js` `buildCost`, base price, before the +40% rise for other provinces):

| Building | Level I | Level II | Level III | I to III | All five levels | Manpower |
|---|---|---|---|---|---|---|
| Army Base | $19M | $127M | $207M | $353M | $1,456M | none |
| Arms Industry | $41M | $132M | $209M | $382M | $1,433M | none |
| Recruiting Office | $40M | $99M | $200M | $339M | $1,308M | none |
| **Mercenary Outpost** | **$190M** | **$316M** | **$536M** | **$1,042M** | (3 levels only) | **380k** |

- **Level I alone costs about as much as level III of any of the three** ($190M against $200M-209M), and needs 80k manpower besides.
- **The three levels cost about 3 times** the first three levels of each, and about three quarters of all five of their levels.
- **No other building costs manpower** today; only Annex City does (10k to 40k). 380k is about 7 days of a nation's manpower income.
- In days of money: level I is about 1 day of a nation's net money on day 1, about 2 days by day 30.
- It does **not** rise in price for other provinces (there is only one).

## 3. The mercenary units

### 3.1 Full stats (in the fields of `rules/data.js` `UNITS`)

| Key | Name | Short | Class | Money | Oil | Materials | Iron | Elec. | Rare | **Manpower** | Attack | Defence | Health | Speed | Training | Upkeep | Fuel a day | Needs | Research |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `mrif` | Contract Riflemen | CRF | soft | $12M | | 2k | | | | **30k** | 4 | 3.5 | 10 | 4 | 16 h | $1M + 1.5k mp | | Outpost I | none |
| `mtec` | Technicals | TEC | soft | $10M | 1k | 1k | | | | **20k** | 3 | 1.5 | 7 | 8 | 12 h | $1M + 1k mp | 250 oil | Outpost I | none |
| `mmad` | Contract Air Defence | CAD | soft | $16M | | 2k | | 3k | | **25k** | 4 | 2 | 7 | 4 | 24 h | $1.5M + 1k mp | | Outpost II | none |
| `mdrn` | Contract Drone Team | CDT | soft | $20M | | 3k | | 4k | | **30k** | 5 | 1.5 | 6 | 4 | 30 h | $2M + 1.5k mp | | Outpost III | none |

**Against what** (`vs`, `vsU`: the attack multiplier against a class or a unit; blank = the class default of soft units):

| Unit | vs soft | vs armoured | vs air | vs ships | Extra (`vsU`) |
|---|---|---|---|---|---|
| Contract Riflemen | 1.0 | 0.5 | 0.2 | 0.2 | |
| Technicals | 1.2 | 0.4 | 0.2 | 0.2 | x1.6 against Mobile Artillery, Rocket Artillery, Mobile SAM, Mobile Jammer |
| Contract Air Defence | 0.3 | 0.2 | **2.5** | 0 | x4.0 against Attack Helicopters; x3.0 against Recon UAVs and Strike Drones; x1.4 against Swarm Drones; x1.0 against Heavy Bombers; x0.35 against the Stealth Bomber (35% of what it does to a Heavy Bomber, the same rule as for the Mobile SAM) |
| Contract Drone Team | 1.0 | **1.6** | 0 | 0.2 | x1.4 against Mobile Artillery, Rocket Artillery, Mobile SAM |

**Other rules for all four:**
- `merc: 1` marks them. They are **hired only at your Mercenary Outpost**, in its own queue (the same queue limit as a city: 1 at a time without membership, 2 with it).
- **They join at morale 90** (new units join at 80): they arrive trained.
- **No research needed, and no research upgrades.** Firepower, Protection and the unit research lines do not apply to them. Nation-wide research does (for example Field Hospitals). They are strong early and fall behind later, on purpose.
- **Doctrines apply as for any unit:** Precision and Mass change their money and goods price and attack (not their manpower); Mass trains them 25% faster; Defence in Depth lowers their money upkeep.
- **Upkeep is paid in money and manpower** (a "contract fee"). Manpower upkeep is new: no unit has it today.
- **When money or manpower runs out** at the day change (the game's "short" mark), **one mercenary unit leaves that day**, the most wounded one first. You are told.
- They board ships like any ground unit (not amphibious, no paradrops). They cannot be given or sold in deals.
- **One look for every nation:** contractors in mixed kit, not the five nation-group looks.

### 3.2 Each against the nearest regular unit

"Strength" is the game's own power score per unit: (attack + defence) x health / 10.

| Mercenary | Nearest regular unit | Strength | Money and goods (value) | Manpower | Upkeep | Training | Needs |
|---|---|---|---|---|---|---|---|
| **Contract Riflemen** | Motorized Infantry | **7.5** against 6.0 | **$17M** against $25M | **30k** against 10k | $1M + 1.5k mp against $1M | 16 h against 24 h | Outpost I against Army Base I |
| | Special Forces | 7.5 against 9.0 | $17M against $70M | 30k against 8k | against $2M | against 42 h | against Army Base III and Special Forces research |
| **Technicals** | Infantry Fighting Vehicle | **3.2** against 9.6 | **$16M** against $70M | **20k** against 10k | $1M + 1k mp, 250 oil against $2M, 500 oil | 12 h against 36 h | Outpost I against Army Base II and IFV research |
| | (speed) | **8**, the fastest ground unit, against the IFV's 7 | | | | | |
| **Contract Air Defence** | Mobile SAM | **4.2** against 5.6; against aircraft **10** against 15; against helicopters **16** against 15 | **$33M** against $101M | **25k** against 8k | $1.5M + 1k mp against $2M | 24 h against 48 h | Outpost II against Army Base III |
| | | It **cannot shoot down missiles** (the Mobile SAM can). | | | | | |
| **Contract Drone Team** | Strike Drone (air) | **3.9** against 3.0; against armour **8** against 7 | **$44M** against $108M | **30k** against 2k | $2M + 1.5k mp against $1.5M | 30 h against 42 h | Outpost III against Airbase II and research |
| | | A ground team: it fights only in its own province's battles, with no strike missions and no range. | | | | | |

**Why each, and why it is not a copy:**
- **Contract Riflemen:** the simplest way to turn idle manpower into line troops. A bit better than Motorized Infantry, weaker than Special Forces, and dearer to keep (manpower upkeep). With the cap, at most 12.
- **Technicals:** we have no light raider. Faster than anything on the ground but fragile, they hunt guns and SAMs behind the line and grab empty provinces. Not the planned recon vehicle (the `rcn` slot): no extra vision.
- **Contract Air Defence:** the Army Base II "Mobile Anti-Air" slot (`maa`) is still empty, so today a nation without Army Base III has no ground air defence. This is a cheaper, weaker answer to helicopters and drones. It shoots no missiles, so it does not replace the Mobile SAM.
- **Contract Drone Team:** a ground counter to armour. **Note:** you removed Anti-Tank Infantry on 27 November. This team is not infantry with a launcher, but it does take an anti-armour role on the ground. If you would rather not, it can be a general team (vs armour 1.0) instead (question 6).

### 3.3 Optional fifth unit (not in my default): Contract Gunship

| Key | Class | Money | Oil | Materials | Elec. | Manpower | Attack | Defence | Health | Speed | Training | Upkeep | Needs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `mgun` | air | $30M | 5k | 5k | 3k | 20k | 6 | 3 | 9 | 11 | 36 h | $3M + 1k mp, 1,500 oil | Outpost III |

An older attack helicopter flown by contractors (the Attack Helicopter: attack 7, defence 4, health 10, $130M of value). It is the closest to a copy of a regular unit, and it needs a rule for where it is based (an Airbase, or the outpost as a helipad). So it is not in my default. It adds 3 pictures (question 9).

### 3.4 What a full outpost means in numbers

A full level III outpost with its cap of 12 (for example 5 Riflemen, 3 Technicals, 2 Air Defence, 2 Drone Teams):

| | Outpost I-III | 12 mercenaries | Together |
|---|---|---|---|
| Money | $640M | $162M | $802M |
| Goods value | $402M | $124M | $526M |
| **Manpower** | **380k** | **320k** | **700k** |
| Upkeep a day | none | about $15M + 15.5k manpower | |

700k manpower is about what a computer nation has stored, unused, by day 30. 12 mercenaries would add about 12% to a computer nation's army on day 60 (95-98 units).

## 4. Research

**No research is needed** for the outpost or its units. That is their point: a nation that did not research Special Forces, IFVs or the Mobile SAM can still hire something, by paying with manpower. In return they get **no research upgrades**. The research screen does not list them; their hire cards say "No research needed. Not improved by research."

## 5. How the computer uses it

**When it builds the outpost (level I),** all of these:
- day 20 or later;
- **at war** with a nation that holds land;
- manpower **250k** or more (the outpost's 80k, four mercenaries and a reserve);
- money **$200M** or more above its usual reserve (`aiReserve`);
- not short of any good, and no outpost yet.

**Where:** a homeland countryside province that borders no province of a nation it is at war with, with no enemy force within 2 provinces. Among those, the one closest to its main front (the war with the strongest enemy), so the mercenaries arrive near the fighting but not on it.

**Levels II and III:**
- **II:** when its 4 mercenaries are alive (cap full), still at war, with 300k manpower and $300M to spare.
- **III:** only tier S and A nations, from day 45, with 400k manpower and $450M.

**Hiring:** only at war, up to the cap, keeping 100k manpower and its usual money reserve. The mix follows what it faces (`enemyMix`):
- a Drone Team when more than 30% of the enemy's strength is armour (level III);
- Air Defence when more than 10% is aircraft (level II);
- Technicals when the enemy has many guns and SAMs, else one in four;
- Riflemen for the rest.

Mercenaries then join its ordinary forces; the planner moves them like any unit. In peace it hires no more but keeps the ones it has.

**Which nations:** any computer nation in the nations world that meets the rule. On Recruit difficulty it builds level I only.

**What that means in practice: a defence against you.** Computer nations no longer start wars by themselves (D20, section 2.3). In two 90-day all-computer games, **no nation met the rule**, because no nation was at war. So an outpost appears when a person attacks a computer nation, or when a war is forced in a test. Then the victim turns its stored manpower into mercenaries, which makes an attack on a manpower-rich nation a little harder.

**Quick headless estimate with wars forced** (3 pairs of neighbours declare war every 10 days, as `tools/headless.js --provoke 3`; seed 2468, 90 days; no rules changed: it only counts who would meet the rule):

| Day | Nations at war | Meet the rule that day | Have met it at least once | Nations at their manpower cap | Median manpower |
|---|---|---|---|---|---|
| 10 | 6 | 0 (before day 20) | 0 | 0 | 402k |
| 20 | 10 | 4 | 4 | 22 | 685k |
| 30 | 13 | 3 | 7 | 51 | 775k |
| 60 | 21 | 2 | 13 | 61 | 820k |
| 90 | 20 | 2 | 18 | 63 | 850k |

- **18 of 68 nations would have built an outpost by day 90**, all of them nations dragged into a forced war: Brazil, Sudan, Thailand and Kazakhstan on day 20; Vietnam, Myanmar and Ukraine by day 27; Ethiopia, Nigeria, Russia, Chad, Algeria and Iraq by day 60; Poland, Tanzania, Egypt, South Africa and Saudi Arabia later.
- Mostly tier B (13 of 18), then A (Brazil, Nigeria), S (Russia) and C (Chad).
- **Manpower is never what stops them:** each had 430k to 1,740k stored when it first qualified. The $200M of money is the real gate, and the war.
- So roughly **2 in 3 nations that spend weeks at war** would hire mercenaries. If that is more than you want, the money gate can be raised to $300M (question 8).
- This only counts who would qualify. What mercenaries then do to the fighting needs the build's own test, below.

**The full test plan, in the build:**
1. `node tools/headless.js --games 3 --days 90 --provoke 3 --stats` on the nations world, before and after: outposts built and their levels by day 30 / 60 / 90, mercenaries alive, their share of all units, provinces changing hands, manpower and money stocks.
2. **Pass marks (my defaults):** outposts only in nations that are or were at war; mercenaries at most 15% of any nation's units; provinces changing hands within 15% of today's runs; no nation's money below zero for more than a day.
3. All-computer runs without wars: no outpost at all (so `nations-balance.js` is unchanged).
4. The classic world: no outpost (below), so `node tools/split-golden.js 20` and `node tools/headless.js --check` stay the same.
5. A scenario test: the outpost builds and costs manpower; the cap stops the 5th hire at level I; capture wrecks the outpost and keeps the units; money at zero sends one mercenary home a day; an old save loads.

## 6. What changes in the rules files and the page

| File | Change |
|---|---|
| `rules/data.js` | 4 units in `UNITS` (`merc: 1`, `req: {b: 'merc', l}`, `upkMp`); `UNIT_NICK`; `BUILD.merc` with its own level table `MERC_LV` (money, goods, **manpower**, days, health, cap, training factor) and a new place kind `where: 'rural'` (countryside only); `mmad` joins `LO_AD` (its share against the Stealth Bomber) |
| `rules/production.js` | `canBuildHere` for `rural`, homeland and one per nation; building prices that include manpower (`lvCost`, `build` pays it); `mobBlock` lets mercenaries train at the outpost (not only in cities) and checks the contract cap (`mercWhy`); outpost III's 20% faster training; morale 90 on joining |
| `rules/economy.js` | manpower upkeep in `income()`; the "one mercenary leaves" rule at the day change (with `rules/tick.js`) |
| `rules/combat.js` | the outpost's health and repair, like the Bunker (`bldHit`); wrecked when its province changes hands (also `rules/territory.js` and treaty hand-overs) |
| `rules/state.js` | the fast unrolled sums (`count`, `armyHP`, `power`, `groundN`) learn the 4 new keys (otherwise the slower loops run); `S.mc` marks a game with mercenaries; old saves get the new unit keys as 0 on load (already done for every new unit, line 372) |
| `rules/ai.js` | the habit of section 5 (`aiMerc`), in the turn after the capital's Army Base |
| `index.html` | the countryside build menu (outpost card), the outpost's "Hire" list with "Mercenaries 3 / 8", hire cards, Army Info and the army bar (a small "contract" tag), counter glyphs drawn in code in the C11 style, the map picture, the "a mercenary unit left" message, the manual |
| `tools/gen-art.py`, `tools/bn-foot.py` | the outpost and unit prompts; the map footprint |
| `docs/DECISIONS.md`, `docs/ART-BIBLE.md` | a BLD line and a unit line; the art table |

**Old saves and the classic world:**
- **New nations-world games only** (my default). `S.mc` is set by a new game. The classic world and every old save have no outpost, so they play on exactly as before.
- Old saves load: the 4 new unit keys are filled with 0.
- Adding units changes the unit list. The golden fingerprint is checked in the build; if it moves only because the list is longer, the commit says so and asks you before re-recording it.

## 7. The Gemini design

**The outpost:** a walled contractors' compound. Original design, neutral sand, grey and khaki colours, no flags, logos or text.
- **Level I:** a square of earth-filled wire-mesh barrier walls, a gate with a lift barrier, two prefab container offices, a radio mast, two pickup trucks.
- **Level II:** the compound grows: a vehicle shed, a row of container barracks, a fuel bladder.
- **Level III:** a bigger compound: a workshop tent with drone racks, a second gate, a small parade yard, more vehicles.
- **Style and camera:** the same as the other `bn-*` buildings, at the same level of detail ("as good as any other building", as for Local Industry). No ground of its own (the province rule against the pasted-on look). Level I first, II and III as edits of level I.
- **Pictures:** build-menu card `b-mercenary-outpost-1..3`, map picture `bn-merc-1..3`, plus a style test.

**The units:** one look each, in our unit-picture style (the "unique unit" path of `tools/gen-art.py`: one group, one look):
- **Contract Riflemen:** a small squad of armed contractors in mixed tan and grey kit, plate carriers, no insignia.
- **Technicals:** a dusty civilian pickup with a heavy machine gun on a mount in the back.
- **Contract Air Defence:** a two-person team with a shoulder-fired launcher beside a light 4x4.
- **Contract Drone Team:** a pickup with a ground-control case, a launch rail and small quadcopter drones.
- Each: **side view** (the master), **card scene** (the hire card) and **top-down** (the map figure). The counter glyph on the map is drawn in code ($0).

**Count and cost:**

| Part | Pictures |
|---|---|
| Outpost style test (singles) | 2 |
| Outpost level I: card and map picture | 2 |
| Outpost levels II and III: card and map picture | 4 |
| 4 units x 3 pictures | 12 |
| **Total** | **20** (plus up to 5 redos; 20 checks) |

**About $1.10, at most $1.60.** With the optional Contract Gunship: 23 pictures, about $1.25, at most $1.85. Batch d in `docs/GEMINI-BATCHES-2026-12-02.md`, run only after your OK.

## 8. Questions (my default in brackets)

1. The outpost in a **countryside province** of your homeland, one per nation, not next to an enemy at war; wrecked when its province changes hands? Or a city building? [Countryside]
2. Price: $120M / $200M / $320M, goods as in 2.3, and **80k / 120k / 180k manpower** (380k in all)? [Yes]
3. Levels: I Riflemen and Technicals, II Air Defence, III Drone Team and 20% faster; contract cap 4 / 8 / 12; health 20 / 30 / 40? [Yes]
4. The four units with the stats in 3.1, costs mostly in manpower (20k-30k each)? [Yes]
5. Upkeep in money **and manpower** (a new kind of upkeep), and one mercenary leaving a day when either runs out? [Yes]
6. The Drone Team is good against armour, a role the removed Anti-Tank Infantry had. Keep it, or make it a general team (vs armour 1.0)? [Keep]
7. No research needed and no research upgrades? [Yes]
8. The computer: only at war, from day 20, with 250k manpower and $200M to spare (in the estimate, 18 of 68 nations by day 90 with wars forced); level III only for tier S and A? Or $300M, for fewer outposts? [$200M]
9. Add the optional Contract Gunship (air, outpost III, based at an Airbase), +3 pictures? [No]
10. New nations-world games only; the classic world and old saves unchanged? [Yes]
11. Gemini batch d (20 pictures, about $1.10, at most $1.60) after this OK? [Yes, when you say go]
