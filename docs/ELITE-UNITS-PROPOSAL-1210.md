# Elite paid units (proposal e, E3, 10 December 2026)

Proposal only. No code changed, no pictures made, nothing spent. Waiting for the owner's OK.

**The owner's words (verbatim):**

> 3. Elite paid units: give me ideas, with how each stays fair (not pay-to-win). (9 December, part E)

> e. ELITE PAID UNITS (E3): ideas for elite units sold in the shop, so they feel special without being pay-to-win. (10 December)

> Satellites, our first paid unit: Sold in the shop too. Needs a level 5 Airbase and at least a level 2 Missile Silo. (9 December, part E2)

Line numbers are at the main session's branch (claude/compassionate-cray-r5zl80, 6798988). Mockups are listed in section 10; pictures in shots/2026-12-10/store/ (elite-*).

## 1. In short

- **Today gold never buys units.** ECO-15, docs/SHOP-SUBSCRIPTION-PROPOSAL.md 1.1 and 1.3 ("Gold never buys units, research, land, victory points ...") and the "Never sold for gold" list in docs/GOLD.md:288. Elite paid units change that rule. **How they are sold is your call: decision 1** (four ways, section 3).
- **My idea: every elite unit is a sidegrade, never an upgrade.** It costs the same in a game as the unit it comes from, needs the same building and research, gets the same upgrades and dies to the same counters. It is better at one thing and worse at another.
- **Six ideas** (section 4): Halberd tank destroyer, Pathfinder Team, Nightjar Gunship, Warden Frigate, Farstrike Battery, Shade Drone.
- **My default for decision 1:** each elite is earned for free at a player rank, or unlocked at once in the shop for **14,000 gold (about $10)**. Either way it is yours for good. Money buys time and variety, not strength.
- **Fairness rules for all of them** (section 5): same price, research and counters as the base unit; at most 3 alive of each kind; computer nations never get them; enemies always see the elite crest.
- **They feel special** through their role, their own look per nation group, the gold crest and their name, not through numbers.
- **The Satellite** (your first paid unit, its own proposal c) should be sold the same way as these. Section 7.

## 2. How Conflict of Nations does it

What a web search says. Every line here is **from search text, not checked on the page**. Layout and features only; none of CoN's names, art or text is used in this proposal.

| What | What the search says | Source |
|---|---|---|
| Elite units exist | Elite versions of several units: main battle tank, attack helicopter, AIP submarine, railgun, bomber, ground robot (UGV), loitering munition, attack aircraft, frigate. | https://conflictnations-wiki.pages.dev/Units.html |
| How they are earned | Through **seasons**: a player who reaches a set number of season points, **and has an active paid membership at the season's end**, unlocks the unit for good. It stays after the membership ends. | https://conflictofnations.wiki.gg/wiki/Seasons |
| Season cost (example) | Each elite was the prize of a season, for 1,000 to 2,500 season points; some came back in later seasons. | same |
| Research | Elite units are researched and mobilized like any unit, and some need research first (the elite tank needs one of the armoured unit lines). | same |
| Sold for money | The app store lists elite units as in-app purchases: elite frigate and elite bomber **$29.99**, elite railgun and elite attack aircraft **$49.99**. | https://apps.apple.com/us/app/id1510997559 |
| Gold-free play | "Elite Challenges": clan games where gold is banned (rank 25 or higher). Already noted in docs/GOLD.md:254. | https://www.pocketgamer.com/conflict-of-nations-ww3/elite-challenges-return |
| Stats against the normal unit | **Not found.** The search found no stat comparison and no player talk on whether CoN's elites are stronger. | |

**What I take from CoN:** an elite unit is earned by playing (with the paid membership) or bought outright for real money, it is kept for good, and it is researched and built like any unit. What I do **not** copy: we don't know whether CoN's elites are stronger, so ours are sidegrades by rule. Their store prices ($30 to $50 a unit) are far above what I suggest, because ours give no extra strength.

**Our own word "elite" is already used twice** (decision 4):
- the research screen's **elite badge**, a star between two wings, on Special Forces, Paratroopers, Air Superiority Fighter and Stealth Bomber (docs/RESEARCH.md:88; `elite:1` in `R_LINES`, rules/data.js:423, :471, :481, :504). It "changes no rule";
- the computer's top difficulty, **Elite** (rules/data.js:764, DECISIONS AI-3).

## 3. Decision 1: how a paid unit is unlocked

This one decision also covers the Satellite (section 7). Prices are on the scale of about 1,400 gold per $1 (ECO-18).

| | Way | Price | Pay-to-win risk | Feels special | What it changes |
|---|---|---|---|---|---|
| **a** | **Elite looks only.** Gold-trimmed skins and a crest for normal units; no new unit | $2.99 a look, real money (looks are never sold for gold, SHOP-SUBSCRIPTION-PROPOSAL 1.4) | none | low: same unit, new paint | nothing in the rules |
| **b** | **Sidegrade units, unlocked per game with gold.** Each game you pay to bring one elite kind into that game | 2,800 gold (about $2) per elite kind per game | low, but a payer pays every game, so it feels like paying to play | medium | gold buys a unit; the never-sold list loses "units" |
| **c** | **Sidegrade units for real money or the War Cabinet** | $9.99 each, for good; or every elite while the War Cabinet is active | low (sidegrades), but no free way to get one | high | a new real-money item, or a new War Cabinet perk |
| **d** | **Sidegrade units, earned at a rank, with a gold shortcut** | free at a rank (section 4), or 14,000 gold (about $10) each, for good | lowest of b-d: every player gets every elite by playing | high: a reward to aim for | gold buys a unit early; the never-sold list says "units, except elite sidegrades you can also earn" |

**My recommendation: d.** It is the closest to CoN (earned by playing, or bought) and the fairest: a free player gets every elite by playing about 6 to 30 games (section 4), and money only makes it sooner.
- 14,000 gold is under one $12.99 pack (18,000 gold, docs/STORE-1210.md decision 1). With free gold at the recommended 7,000 a week (STORE-1210 decision 11), a free player can also buy one every two weeks.
- The shop's "?" text would change from "Gold never buys units" to "Gold never buys strength. Elite units are sidegrades, and you can earn every one by rank."

## 4. Six elite unit ideas

How to read the numbers:
- "Power" is the game's own score: (attack + defence) x health / 10 (as in docs/MERCENARIES.md 3.2).
- "Attack against X" is attack x the multiplier against that class (`vs`, or the class default in `CLASS_M`, rules/data.js:195).
- Every elite has **the same in-game price, training time, upkeep, manpower, building and research as its base unit** (section 5, rule F1). Its research is the base unit's line: Firepower, Protection, kits and generations all apply to it as well.
- "Earn at" is the rank that unlocks it for free (docs/XP-RANKS-PROPOSAL.md f; games counted at about 800 XP a typical game).
- The names are our own and are not names of real vehicles.

### 4.1 Halberd, tank destroyer (from the Main Battle Tank)

| | Main Battle Tank (`tank`, rules/data.js:57) | **Halberd (`etank`)** |
|---|---|---|
| Role | all-round tank | **hunts armour**; poor against infantry |
| Cost, goods, manpower | $40M, oil 6K, materials 5K, iron 11K, 12k | same |
| Attack / defence / health / speed | 6 / 4 / 14 / 5 | same |
| Against infantry, artillery, SAMs (soft) | x1.2 = **7.2** | **x0.9 = 5.4 (-25%)** |
| Against armour (tanks, IFVs, rocket artillery) | x1.0 = **6.0** | **x1.3 = 7.8 (+30%)** |
| Power | 14.0 | 14.0 |
| Needs | Army Base II, no research | same |
| Earn at | | **Specialist 1st Class** (4,250 XP, about 5-6 games) |

- **Balance:** against an enemy of half infantry, half armour, both average 6.6. Against today's computer armies (78% infantry, XP-RANKS c) the Halberd is **worse**: 5.9 against 6.9.
- **Free match:** the tank's own Smoothbore Main Gun (+3 attack, day 7); Strike Fighter (x1.6 against armour), Attack Helicopter (x2.2), Contract Drone Team (x1.6).
- **Counters:** infantry and artillery in numbers, attack helicopters, strike fighters, drone teams.
- Data: `etank: {name:'Halberd', short:'HBD', cls:'armored', eb:'tank', ...the tank's numbers..., vs:{soft:0.9, armored:1.3}, role:'Elite tank destroyer: better against armour, weaker against infantry.'}`

### 4.2 Pathfinder Team, scouts (from Special Forces)

| | Special Forces (`spec`, rules/data.js:63) | **Pathfinder Team (`espec`)** |
|---|---|---|
| Role | raiders, rough ground | **eyes ahead of the army** |
| Attack / defence / health | 5 / 4 / 10 | **4 / 4 / 9** |
| Speed | 5 | **6 (+20%)** |
| Sight | 100 km (`VIS_RECON`, rules/data.js:719) | **150 km (+50%)**; Night Optics still adds its 50% (225 km) |
| Power | 9.0 | **7.2 (-20%)** |
| Needs | Army Base III, the Special Forces unlock | same |
| Earn at | | **Lance Corporal** (6,250 XP, about 8 games) |

- **Free match:** Special Forces with Night Optics (sees 50% farther, day 8), the Recon UAV (200 km), the planned recon vehicle (the `rcn` slot, rules/data.js:134).
- **Counters:** anything that catches it in the open (it is weaker in a fight than Special Forces), UAVs and AWACS that see it first.
- Data: `espec: {name:'Pathfinder Team', short:'PTH', cls:'soft', eb:'spec', ..., atk:4, def:4, hp:9, spd:6, vis:150, ...}`

### 4.3 Nightjar Gunship, long reach (from the Attack Helicopter)

| | Attack Helicopter (`heli`, rules/data.js:65) | **Nightjar Gunship (`eheli`)** |
|---|---|---|
| Role | close support | **deep strikes behind the front** |
| Attack / defence / health | 7 / 4 / 10 | **7 / 3 / 9** |
| Mission range | 6 hexes, about 1,080 km (`AIR_RANGE`, rules/air.js:4); 8 with both Long-Range Tanks steps | **8 hexes (+33%)**; 10 with both steps |
| Power | 11.0 | **9.0 (-18%)** |
| Needs | Airbase I, the Attack Helicopter unlock | same |
| Earn at | | **Corporal** (10,000 XP, about 13 games) |

- **Free match:** Long-Range Tanks research (7 hexes on day 6, 8 on day 12); Strike Fighter (16 hexes), Strike Drone (20).
- **Counters:** Mobile Anti-Air Gun (x3.0 against helicopters), Contract Air Defence, SAMs, fighters. With less defence and health it dies sooner to all of them.

### 4.4 Warden Frigate, air and missile shield (from the Frigate)

| | Frigate (`frig`, rules/data.js:59) | **Warden Frigate (`efrig`)** |
|---|---|---|
| Role | escort, all-round | **air and missile shield for a fleet or a port**; weak gunboat |
| Attack / defence / health / speed | 4 / 5 / 14 / 6 | same |
| Against aircraft | x1.8 = 7.2 | **x2.2 = 8.8 (+22%)** |
| Missile defence (`MSL_DEF`, rules/data.js:186) | 2 shots an hour x 4 HP | **3 shots x 4 HP (+50%)** |
| Against ships | x1.0 = 4.0 | **x0.7 = 2.8 (-30%)** |
| Shore bombardment (soft / armour) | x0.5 / x0.4 | **x0.35 / x0.28 (-30%)** |
| Needs | Naval Yard I, no research | same |
| Earn at | | **Sergeant** (13,750 XP, about 17 games) |

- **Free match:** the Frigate's Area Air Defence (x2.1 against aircraft, day 9), the Cruiser (3 shots x 6 HP, Naval Yard III), Mobile SAMs ashore.
- **Counters:** attack submarines, cruisers and frigates in a gun duel; it is a poor fighter against ships.

### 4.5 Farstrike Battery, long range (from Rocket Artillery)

| | Rocket Artillery (`mlrs`, rules/data.js:62) | **Farstrike Battery (`emlrs`)** |
|---|---|---|
| Role | rockets from a distance | **reaches farther, hits softer** |
| Attack / defence / health | 8 / 2 / 9 | **7 / 2 / 8** |
| Range (`RANGE_KM`, rules/data.js:728) | 150 km; 200 with Extended-Range Rockets | **200 km (+33%)**; 250 with the research |
| Power | 9.0 | **7.2 (-20%)** |
| Needs | Army Base III, the Rocket Artillery unlock | same |
| Earn at | | **Staff Sergeant** (18,750 XP, about 23 games) |

- **Free match:** Extended-Range Rockets (200 km, day 12), the Cruiser (150 km), cruise and ballistic missiles.
- **Counters:** strike fighters and strike drones (x1.6 against rocket artillery), Contract Drone Teams (x1.4), fast armour that reaches it (defence 2).

### 4.6 Shade Drone, hard to hit (from the Strike Drone)

| | Strike Drone (`sdrone`, rules/data.js:70) | **Shade Drone (`esdr`)** |
|---|---|---|
| Role | one-way strike | **slips through air defence, hits softer** |
| Attack / defence / health | 5 / 1 / 5 | **4 / 1 / 4** |
| Hits it takes from air defence and fighters | all | **25% fewer** (a new small rule; decision 12) |
| Power | 3.0 | **2.0 on paper (-33%); 2.7 counting the fewer hits (-11%)** |
| Needs | Airbase II, the Strike Drone unlock | same |
| Earn at | | **Gunnery Sergeant** (23,750 XP, about 30 games) |

- **With the Strike Drone's generation 2** ("air defences hit 30% less", day 17) the two do not multiply: the Shade takes the better of the two plus 10 points (40% fewer).
- **Free match:** Strike Drone generation 2, the Stealth Bomber, swarm drones to saturate the defence.
- **Counters:** Mobile Jammers, the Mobile Anti-Air Gun, Air Superiority Fighters, SAMs: all still hit it, just less often.

### 4.7 All six at a glance

| Elite | From | Better at | Worse at | Power change | Earn at (games) | Gold shortcut |
|---|---|---|---|---|---|---|
| Halberd | Main Battle Tank | armour +30% | infantry -25% | 0% | Specialist 1st Class (5-6) | 14,000 |
| Pathfinder Team | Special Forces | sight +50%, speed +20% | fighting -20% | -20% | Lance Corporal (8) | 14,000 |
| Nightjar Gunship | Attack Helicopter | range +33% | defence and health | -18% | Corporal (13) | 14,000 |
| Warden Frigate | Frigate | aircraft +22%, missiles +50% | ships and shore -30% | 0% | Sergeant (17) | 14,000 |
| Farstrike Battery | Rocket Artillery | range +33% | attack and health | -20% | Staff Sergeant (23) | 14,000 |
| Shade Drone | Strike Drone | 25% fewer hits | attack and health | -11% | Gunnery Sergeant (30) | 14,000 |

Left out on purpose: a quiet submarine (Europe's unique unit, the Type 212A, docs/DOCTRINES.md section 4, already does it), an elite gunship plane (US/NATO's AC-130J), anything nuclear or chemical, and anything stronger than its base in every way.

## 5. Fairness rules for every elite unit

| # | Rule | Why |
|---|---|---|
| F1 | **Same in-game price, training, upkeep, manpower, building level and research** as the base unit. Doctrines change it the same way. | Paying never makes a unit cheaper or sooner. |
| F2 | **Sidegrade only.** Every gain is paid for by a loss. Power never above the base unit's. No single number more than **+50%** over the base unit (the largest today: the Warden's missile shots and the Pathfinder's sight). | No elite beats its base unit in every way. |
| F3 | **Shares the base unit's research line.** Every upgrade applies to both; the elite has none of its own. | It never falls behind or pulls ahead late in a game. |
| F4 | **Same counters.** Same class (soft, armour, air, ships); everything that hits the base unit hits the elite. No immunity. | No unit a free player cannot answer. |
| F5 | **At most 3 alive of each elite kind per nation** (alive and in training, as the mercenaries count, docs/MERCENARIES.md). | Elites are a spice, not an army. |
| F6 | **Computer nations never get them.** | As the War Cabinet (WC-4). The golden run stays the same. |
| F7 | **Enemies see the elite crest** on the counter and in Army Info, with its real stats. | Nobody is surprised by something they cannot read. |
| F8 | **Every elite can be earned free by rank** (if decision 1 is d). | Money only buys time. |
| F9 | **No-gold games: open to all** (every player may build every elite in that game). | As the War Cabinet perks in no-gold games (docs/GOLD.md 3.3). Decision 9. |
| F10 | **Balance check before release:** an army with 3 elites against the same army without, same money (tools/balance.js). Pass mark: neither more than 3% ahead, the doctrines' own mark (docs/DOCTRINES.md section 1). The numbers in section 4 are my starting point; the run sets the final ones. | Sight, range and fewer hits cannot be weighed by the power score alone. |
| F11 | **Cannot be given, sold or traded** in deals, and cannot be captured. | Keeps them tied to the player who earned them. |
| F12 | **No random boxes.** The shop shows the full comparison before you buy. | Already the shop's rule. |

## 6. What makes them feel special (without numbers)

- **A role nobody else has in your army:** the tank that hunts tanks, the team that sees first, the gunship that reaches far.
- **Their own look**, made per nation group: 5 looks per unit, one look each (no three generations, as with the unique units and the mercenaries). Rule: a Gemini concept picture in the doctrine's style first, your OK, then Tripo (STANDING-RULES, 9 December 12:32).
- **The gold elite crest** (drawn in code in the mockups: a gold shield with a dark diamond and two laurel strokes). It is not the research screen's star and wings, and not the US/NATO double chevron.
- **A gold card in the Mobilize list**, with "1 of 3 alive" (mockup).
- **Its name:** "Halberd · Tank Destroyer" in gold, where other units show their model name.
- Not proposed: a morale bonus, faster training, or extra health. Each would be a real edge.

## 7. The Satellite, and keeping the two consistent

Your Satellite proposal (c) is written separately. To keep them one system:
- **One "Units" tab in the shop** holds the Satellite first, then the elite units (mockup; docs/STORE-1210.md decision 21).
- **The model (decision 1):** proposal c sells each Watch Satellite on its own (9,000 gold, used up at launch, gone if shot down), because it is used up while an elite is kept. Whether the Satellite should follow decision 1 instead is the Satellite proposal's decision 14.
- **The same building rule:** buying never skips a building. The Satellite still needs Airbase V and Missile Silo II (your words); an elite needs its base unit's building.
- **One difference to look at in proposal c:** the Satellite adds intel, and "vision or intel" is on the never-sold list (docs/GOLD.md:288). The free side already has Reconnaissance Satellites research (`sat1`, rules/data.js:554). Proposal c records this exception (its section 7 and decision 2); its fairness check is its section 6.

## 8. After the OK (order, so nothing is done twice)

1. **Decisions 1-4 first.** Everything else depends on the model and the names.
2. **The store price job** (STORE-1210 decision 23, step 1), so the 14,000 is set on the final gold scale with everything else.
3. **The base units' Tripo models and their quality**, before any elite model. Each elite model is drawn in its group's family look next to its base unit, so both must be settled first.
4. **Concept pictures** (Gemini), 5 per elite, shown on one sheet beside the base unit: about $0.05 each, **about $1.50 for all six, at most $3.00 with redos.** Cost told again before spending. Then your OK.
5. **Tripo:** 5 models per elite, 30 in all: **about 1,200 credits at HD (40 each), 900 at normal (30 each).** Or one look for every group (like the mercenaries): 6 models, 240 credits HD (decision 13).
6. **Build, together with the Satellite's shop tab:** the data (`eb` field, the six rows at the end of UNITS so no order moves), the research sharing, the caps, the crest, the shop Units tab and the account unlock (needs the server for real unlocks; a Dev Build switch until then). Elites are off by default and the computer never builds them, so the golden run stays the same.

## 9. Decisions for the owner (my default in brackets)

1. **How a paid unit is unlocked** (section 3): (a) looks only, (b) per game for gold, (c) real money or the War Cabinet, (d) earned at a rank, or bought for good with gold? (The Satellite: its own decision 14.) [**d**; it changes the "gold never buys units" rule, so it is yours alone]
2. **Sidegrades only:** no elite stronger overall than its base unit (rules F1-F4)? [yes]
3. **The six units** (Halberd, Pathfinder Team, Nightjar Gunship, Warden Frigate, Farstrike Battery, Shade Drone): keep all, drop some, or ask for others? Names OK? [all six, names as given]
4. **The word "elite":** use it for the paid units, and take the word off the research badge (the star and wings stays, renamed "top of its line")? Or give the paid units another name? The computer's "Elite" difficulty stays (another screen). [use "Elite" for the paid units]
5. **Gold price:** 14,000 gold (about $10) each, no bundle at first? [yes]
6. **Ranks for the free path:** Specialist 1st Class, Lance Corporal, Corporal, Sergeant, Staff Sergeant, Gunnery Sergeant (about 5 to 30 games)? [yes]
7. **Cap:** at most 3 alive of each elite kind per nation? [yes]
8. **Computer nations** never get them? [yes]
9. **No-gold games:** every player may build every elite (like the War Cabinet perks there), or elites are off for everyone? [open to all]
10. **Competitive mode** (LATER.md: "no spending limits"): elites allowed, with the same caps? [allowed]
11. **Enemies see the crest** and the elite's real stats in Army Info? [yes]
12. **The new small rules:** the Shade's 25% fewer hits, the Warden's third missile shot, the Pathfinder's 150 km sight, the Farstrike's 200 km. Final numbers from the balance run (F10)? [yes]
13. **Looks:** each elite gets its own look per nation group (5 per unit, about $1.50 of concept pictures and about 1,200 Tripo credits at HD for all six), or one look for every group (6 models, about 240 credits)? [one per group, after the base roster; costs told again first]
14. **The crest:** the gold shield of the mockups, drawn in code now, and a glossy Gemini version in a later art pass (about $0.05)? [yes]
15. **Shop tab:** "Units" between Gold and War Cabinet, holding the Satellite and the elites (with STORE-1210 decision 21)? [yes]
16. **Not tradable, not capturable** (F11)? [yes]
17. **Order of work** as in section 8: decisions first, then the price job, the base Tripo roster, the concepts, then build with the Satellite? [yes]

## 10. Mockups (HTML, drawn with the game's own pictures; no CoN art)

Pictures in shots/2026-12-10/store/; source docs/mockups/elite-1210.html:

| File | What it shows |
|---|---|
| `elite-desk-shop-units.jpg` | Shop, Units tab, desktop: the list (Satellite first, then the six elites with the rank that earns each), the Halberd's card (stand-in picture, the 5 group looks, the comparison with the Main Battle Tank, Fair play, Countered by, "Earn it free" with the XP bar, "Or unlock now 14,000") and the unlock bar |
| `elite-phone-shop-units.jpg` | The same on a phone: elites in a strip, the card below it |
| `elite-desk-mobilize.jpg` | The real Mobilize panel (Ankara, day 1; Army Base III set for the shot) with the Halberd's gold card, the crest, "1 of 3 alive", and its info box |
| `elite-phone-mobilize.jpg` | The same on a phone, with the info strip under the card |
| `elite-desk-mobilize-before.jpg`, `elite-phone-mobilize-before.jpg` | The same Mobilize panel today, without the elite card |

The elite card in the in-game shots is added to the page only for the picture; the game files are not changed. All unit pictures are stand-ins (the research screen's own pictures) until the concept pictures exist.
