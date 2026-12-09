# D-note 2. Mercenaries and the Mercenary Outpost: approved 2026-12-03, built

**Status: approved by the owner on 3 December 2026 and built on the branch `merc-build`** (see "Built (3 December 2026)" at the end for what was built, the owner's answers to questions 12 and 13, and every change from this document; its section F covers the pictures, Gemini batch d, made the same day; section I covers the owner's answers of 4 December to questions 16, 17 and 18 and that day's fix round). The rest of this note is the proposal as approved; where the build differs, the end section says so.

Owner's note D2 (2 December 2026), verbatim:

> "Mercenary units (proposal with numbers first, then wait for my OK):
> - A new building, the Mercenary Outpost. Mercenary units can only be made once you've built one.
> - Mercenaries cost manpower, and the outpost is expensive to build in cash and manpower.
> - Propose the mercenary units, their stats and costs, where the outpost can be built (city or province), its levels, and how the computer uses it.
> - It needs a Gemini design for the outpost and the units."

This was written as a proposal. All prices and incomes below were measured on master 0a22d6b (Dev Build v78) with the rules run headless on in-memory copies.

**Conflict of Nations:** our docs record no CoN feature like this, and the CoN wiki is blocked from this session, so I did not look further. Nothing here copies CoN's names or art. The unit names are plain descriptive words.

---

## The short version

- **Why mercenaries make sense in our game:** manpower piles up unused. In a 60-day all-computer test, **65 of the 68 nations sat at their manpower storage cap** (median 790k) while money was the thing they ran short of. Mercenaries turn that idle manpower into units.
- **The Mercenary Outpost:** a **countryside** building (not a city), on your own homeland, **one per nation**, 3 levels, and not next to any other nation's land. Expensive: **$640M, 95k materials, 60k iron, 10k electronics and 380k manpower** for all three levels, about **3 times** the first three levels of the Army Base, Arms Industry or Recruiting Office, plus the manpower.
- **Plainly: the cash price bites all game; the manpower price bites only before about day 20.** After that most nations' manpower sits at its storage limit and extra is lost, so 380k costs them little. If you want manpower to bite later too, question 12 offers a lever.
- **4 mercenary units**, one look for every nation, no research needed:

| Unit | Outpost level | Role | Cost | Upkeep a day |
|---|---|---|---|---|
| Contract Riflemen | I | veteran line infantry, a little better than Motorized Infantry | $12M, 2k materials, **30k manpower** | $1M + 1.5k manpower |
| Contract Guards | I | a guard detail in an armoured 4x4: holds rear provinces, weak in attack | $12M, 2k materials, 1k iron, **25k manpower** | $1M + 1k manpower |
| Contract Air Defence | II | a shoulder-launcher team: cheap cover against helicopters and drones | $16M, 2k materials, 3k electronics, **25k manpower** | $1.5M + 1k manpower |
| Contract Drone Team | III | a ground team with small attack drones: good against armour | $20M, 3k materials, 4k electronics, **30k manpower** | $2M + 1.5k manpower |

- **Limits:** a contract cap of **4 / 8 / 12** mercenaries alive at once by outpost level. They get no research upgrades, so they fade in the late game. If your money or manpower runs out at the day change, **one mercenary unit leaves each day**.
- **The computer** builds an outpost only **at war**, from day 20, with 250k manpower and $200M to spare, at least 3 provinces back from the front. Today computer nations start no wars by themselves, so in practice it is **a defence against you**: a nation you attack hires mercenaries with the manpower it has been storing. With wars forced in a test, 18 of 68 nations would have built one by day 90.
- **It sets aside three standing rules** (section 2.4): one look for every nation instead of 5 groups x 3 looks (ART-4, RES-12); ground units hired outside an Army Base (BLD-1); and, only if you choose it, the full city-building picture style in the countryside (ART-BIBLE). Each needs your OK.
- **Gemini:** 17 pictures (one picture per outpost level, which gives both its card and its map picture, a style test, and 3 pictures for each unit): about **$1.10**, at most **$1.75** (batch d in `docs/GEMINI-BATCHES-2026-12-02.md`). Only after your OK on this proposal.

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
- **Not next to any other nation's land** when you start it, at war or at peace (no province that borders a province of another nation, independent land included), and not where foreign forces stand. Once built, it stays even if the front comes near. *(Changed after review: the first draft only kept it away from nations already at war with you. Then a player could build it at peace right beside a nation they plan to attack, as a forward base.)* If a nation has no such province (a very small nation), it may use the countryside province farthest from a foreign border.
- **One per nation.**
- **One construction at a time in a province**, shared with a Bunker, Local Industry (D18) or Field Hospital there.
- **Visible to everyone**, like every building except the Bunker (BLD-10).
- **If the province changes hands** (capture, treaty or sale), the outpost is **wrecked**, not taken over: contractors do not work for the conqueror. Mercenaries already hired stay with their nation.

### 2.2 Levels

| Level | Unlocks | Contract cap (alive at once) | Training | Health | Build time |
|---|---|---|---|---|---|
| I | Contract Riflemen, Contract Guards | 4 | normal | 20 | 2 days |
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
- In days of money: level I is about 1 day of a nation's net money on day 1. On day 30 it is about 1.7 days of the median nation's spare money ($112M a day) and about 4 days of the poorest nation's ($48M a day; reviewer's 30-day run, seed 2468).

**When the manpower price really bites.** Only early. In a 30-day all-computer run (the reviewer's, seed 2468), the number of nations at their manpower storage limit was:

| Day | 10 | 15 | 20 | 25 | 30 | 60 (section 1) |
|---|---|---|---|---|---|---|
| Nations at their manpower limit (of 68) | 0 | 5 | 22 | 39 | 57 | 65 |

- At the limit, extra manpower is simply lost. So for a nation with full stores, 380k is manpower it would have thrown away: a price on paper only.
- The computer may build an outpost only from day 20, when about a third of nations already have full stores.
- Even the smallest storage limit, 520k (`stockCap`: 400k + 15k per province), holds the whole 380k, so no nation is locked out by its store size.
- **So: the cash price is the real gate. The manpower price bites only before about day 20,** and for a nation that spends its manpower on a big army.
- **If you want manpower to bite later too** (question 12), two levers:
  - (a) **A daily manpower upkeep for the outpost itself:** 5k / 10k / 15k a day at level I / II / III. With 12 mercenaries (15.5k a day) that is about 30k a day, about half of a nation's manpower income (48k to 60k a day), so mercenaries then compete with regular units for manpower.
  - (b) **A manpower price that scales with the nation's storage limit:** for example 15% / 25% / 35% of the limit per level instead of 80k / 120k / 180k. A one-time price still only empties a full store that refills in days, so (a) bites more.
  - My default: neither (the price as in the table). The owner's words were "expensive to build in cash and manpower", and before day 20 it is.
- It does **not** rise in price for other provinces (there is only one).

### 2.4 Standing rules this sets aside (each needs your OK)

| Standing rule | What it says | What this proposal does | Why |
|---|---|---|---|
| **ART-4, RES-12** and LATER.md ("3 unit looks per unit ... every nation group its own design") | Every unit has 5 groups x 3 looks | **One look for every nation**, no later looks | Contractors are the same people whoever hires them, and they get no research, so there are no generations to show. 12 pictures instead of 180 (4 units x 45). |
| **BLD-1** | Ground units come from an Army Base | Mercenaries are **hired at the outpost**, in its own queue | That is the point of the building: you hire contractors, you do not train them. |
| **ART-BIBLE "Province buildings"** (27 November) | A province building is plainer, uses the city-block camera and `STYLE_V2_PROV` | **My default now keeps this rule** for the outpost. *(Changed after review: the first draft gave the outpost the full city-building style, "as good as any other building". You said those words about Local Industry only.)* Question 14 offers the full style if you want it. | |

## 3. The mercenary units

### 3.1 Full stats (in the fields of `rules/data.js` `UNITS`)

| Key | Name | Short | Class | Money | Oil | Materials | Iron | Elec. | Rare | **Manpower** | Attack | Defence | Health | Speed | Training | Upkeep | Fuel a day | Needs | Research |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `mrif` | Contract Riflemen | CRF | soft | $12M | | 2k | | | | **30k** | 4 | 3.5 | 10 | 4 | 16 h | $1M + 1.5k mp | | Outpost I | none |
| `mgrd` | Contract Guards | CGD | soft | $12M | | 2k | 1k | | | **25k** | 2 | 4.5 | 10 | 4 | 16 h | $1M + 1k mp | | Outpost I | none |
| `mmad` | Contract Air Defence | CAD | soft | $16M | | 2k | | 3k | | **25k** | 4 | 2 | 7 | 4 | 24 h | $1.5M + 1k mp | | Outpost II | none |
| `mdrn` | Contract Drone Team | CDT | soft | $20M | | 3k | | 4k | | **30k** | 5 | 1.5 | 6 | 4 | 30 h | $2M + 1.5k mp | | Outpost III | none |

**Against what** (`vs`, `vsU`: the attack multiplier against a class or a unit; blank = the class default of soft units):

| Unit | vs soft | vs armoured | vs air | vs ships | Extra (`vsU`) |
|---|---|---|---|---|---|
| Contract Riflemen | 1.0 | 0.5 | 0.2 | 0.2 | |
| Contract Guards | 1.0 | 0.4 | 0.2 | 0.2 | |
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
- **One look for every nation:** contractors in mixed kit, not the five nation-group looks (this sets aside ART-4 and RES-12: section 2.4).

### 3.2 Each against the nearest regular unit

"Strength" is the game's own power score per unit: (attack + defence) x health / 10. "Attack against ..." is a different measure: attack x the multiplier against that target (for example the Mobile SAM's 5 x 3.0 = 15 against aircraft). *(Relabelled after review: the first draft put both in one "Strength" column.)*

| Mercenary | Nearest regular unit | Strength | Money and goods (value) | Manpower | Upkeep | Training | Needs |
|---|---|---|---|---|---|---|---|
| **Contract Riflemen** | Motorized Infantry | **7.5** against 6.0 | **$16.8M** against $25M | **30k** against 10k | $1M + 1.5k mp against $1M | 16 h against 24 h | Outpost I against Army Base I |
| | Special Forces | 7.5 against 9.0 | $16.8M against $70M | 30k against 8k | against $2M | against 42 h | against Army Base III and Special Forces research |
| **Contract Guards** | Motorized Infantry | **6.5** against 6.0; defence **4.5** against 3; attack 2 against 3 | **$19.0M** against $25M | **25k** against 10k | $1M + 1k mp against $1M | 16 h against 24 h | Outpost I against Army Base I |
| **Contract Air Defence** | Mobile SAM | **4.2** against 5.6. Attack against aircraft **10** against 15; against helicopters **16** against 15 | **$33.4M** against $100.8M | **25k** against 8k | $1.5M + 1k mp against $2M | 24 h against 48 h | Outpost II against Army Base III |
| | | It **cannot shoot down missiles** (the Mobile SAM can). | | | | | |
| **Contract Drone Team** | Strike Drone (air) | **3.9** against 3.0. Attack against armour **8** against 7 | **$44M** against $107.9M | **30k** against 2k | $2M + 1.5k mp against $1.5M | 30 h against 42 h | Outpost III against Airbase II and research |
| | | A ground team: it fights only in its own province's battles, with no strike missions and no range. | | | | | |

On the strength scale (attack x multiplier + defence, x health / 10) the two "attack against" lines read: Air Defence 10.5 against the SAM's 16.8 against aircraft; Drone Team 6.2 against the Strike Drone's 4.2 against armour.

**Why each, and why it is not a copy:**

- **Contract Riflemen:** the simplest way to turn idle manpower into line troops.
  - **Early on they beat Motorized Infantry on every count:** strength 7.5 against 6.0, $16.8M against $25M of money and goods, 16 h against 24 h of training, and they join at morale 90 against 80. Their money upkeep is the same ($1M). Their manpower upkeep (1.5k a day) hardly matters once a nation's stores are full (section 2.3). *(Corrected after review: the first draft called them "dearer to keep".)*
  - **The edge is short.** Infantry Gen 2 can be researched from day 9 and gives (5 + 3) x 12 / 10 = **9.6**, stronger than the Riflemen. In the reviewer's run, 29 of 68 computer nations had it by day 20 (when the computer may first build an outpost), 48 by day 30 and 62 by day 40; all 68 had Infantry Firepower by day 25. So the computer's mercenaries will usually be weaker than its own infantry.
  - **An early rush does not pay:** outpost I plus 4 Riflemen is about $257M of value for 30 strength; 5 Motorized Infantry give the same 30 for $125M.
- **Contract Guards:** a defensive guard detail that holds rear provinces, the outpost and Local Industry, so regular troops can go to the front. Strong in defence (4.5), weak in attack (2), slow (4).
  - **Why not Technicals any more:** the first draft had "Technicals", fast raiders in armed pickups. **The Export group's unique unit "Technical" is already approved** (decision NAT-8; `docs/DOCTRINES.md` section 4: a pickup with a machine gun, cost 14, mp 4, attack 3, defence 1, health 6, **speed 9**, for raids and empty land; not built yet). The mercenary version had the same name, look and role, and the draft was wrong to call it "the fastest ground unit": the approved Technical is faster. You also asked for pictures "clearly different from ... the Export armed pickup". So it is replaced. *(Must-fix from the review.)*
  - **How the Guards differ:** a closed armoured 4x4 with a small roof turret, not an open pickup; defence, not raids; speed 4, not 9; every nation can hire them, but only through the outpost.
- **Contract Air Defence:** fills a gap: the Army Base II "Mobile Anti-Air" slot (`maa`) has no unit yet, so today a nation without Army Base III has no ground air defence. It shoots no missiles, so it does not replace the Mobile SAM.
  - **It is a much better buy per dollar than the Mobile SAM:**

| Per $1M of value | Contract Air Defence ($33.4M) | Mobile SAM ($100.8M) | Mobile SAM with Gen 2 (from game day 13) |
|---|---|---|---|
| Attack against aircraft | 10 → **0.30** | 15 → 0.15 | |
| Attack against helicopters | 16 → **0.48** | 15 → 0.15 | 21 → 0.21 |

  - So it stays about 2.3 times as good per $1M against helicopters even after the SAM's research. **That raises a question for you (question 13):** you listed "Mobile Anti-Air" at Army Base II on 27 November (`docs/QUEUE.md` BUILD-REQS). If that regular unit is still planned, this unit either makes the outpost a must-buy for early air defence (until it exists) or becomes a near-copy of it (once it does). My default: **the regular Mobile Anti-Air stays planned; when it is built, Contract Air Defence loses its helicopter bonus (x4.0 becomes x3.0)** so it is the cheaper, weaker, no-research option, not a better one.
- **Contract Drone Team:** a ground counter to armour. **Note:** you removed Anti-Tank Infantry on 27 November. This team is not infantry with a launcher, but it does bring back an anti-armour role on the ground. The 27 November BUILD-REQS record also lists "no anti-armour answer in cities" as still open, which this unit would answer.
  - **It is very cheap per dollar against armour,** though fragile (defence 1.5, health 6):

| Against armour | Attack | Value | Per $1M |
|---|---|---|---|
| **Contract Drone Team** | 8 | $44M | **0.18** |
| Main Battle Tank | 6 | $95.4M | 0.063 |
| Main Battle Tank, fully researched | 16.8 | $95M | 0.18 |
| Strike Drone | 7 | $107.9M | 0.065 |
| Attack Helicopter | 15.4 | $130.2M | 0.118 |

  - About 2.8 times a tank per $1M at base research, and level with a fully researched tank. If you would rather not have that, it can be a general team (vs armour 1.0, 5 per $44M = 0.11) instead (question 6).

### 3.3 Optional fifth unit (not in my default): Contract Gunship

| Key | Class | Money | Oil | Materials | Elec. | Manpower | Attack | Defence | Health | Speed | Training | Upkeep | Needs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `mgun` | air | $30M | 5k | 5k | 3k | 20k | 6 | 3 | 9 | 11 | 36 h | $3M + 1k mp, 1,500 oil | Outpost III |

An older attack helicopter flown by contractors (the Attack Helicopter: attack 7, defence 4, health 10, $130M of value). It is the closest to a copy of a regular unit, and it needs a rule for where it is based (an Airbase, or the outpost as a helipad). So it is not in my default. It adds 3 pictures (question 9).

### 3.4 What a full outpost means in numbers

A full level III outpost with its cap of 12 (for example 5 Riflemen, 3 Guards, 2 Air Defence, 2 Drone Teams):

| | Outpost I-III | 12 mercenaries | Together |
|---|---|---|---|
| Money | $640M | $168M | $808M |
| Goods value | $402M | $128M | $530M |
| **Manpower** | **380k** | **335k** | **715k** |
| Upkeep a day | none (5k / 10k / 15k manpower with lever 2.3 a) | about $15M + 15.5k manpower | |

715k manpower is about what a computer nation has stored, unused, by day 30 (median 790k). 12 mercenaries would add about 12% to a computer nation's army on day 60 (95-98 units).

## 4. Research

**No research is needed** for the outpost or its units. That is their point: a nation that did not research Special Forces, IFVs or the Mobile SAM can still hire something, by paying with manpower. In return they get **no research upgrades**. The research screen does not list them; their hire cards say "No research needed. Not improved by research."

## 5. How the computer uses it

**When it builds the outpost (level I),** all of these:
- day 20 or later;
- **at war** with a nation that holds land;
- manpower **250k** or more (the outpost's 80k, four mercenaries and a reserve);
- money **$200M** or more above its usual reserve (`aiReserve`);
- not short of any good, and no outpost yet.

**Where:** a homeland countryside province that follows the rule for everyone (2.1: no border with any other nation), with no enemy force within 2 provinces, and **at least 3 provinces back from the nearest province of a nation it is at war with**. Among those, the one closest to its main front (the war with the strongest enemy). If none is 3 back, the one farthest from the front. *(Changed after review: the first draft put it as close to the front as allowed. Since the outpost is wrecked when its province is captured, one raid could then destroy $1,042M of investment.)*

**Levels II and III:**
- **II:** when its 4 mercenaries are alive (cap full), still at war, with 300k manpower and $300M to spare.
- **III:** only tier S and A nations, from day 45, with 400k manpower and $450M.

**Hiring:** only at war, up to the cap, keeping 100k manpower and its usual money reserve. The mix follows what it faces (`enemyMix`):
- a Drone Team when more than 30% of the enemy's strength is armour (level III);
- Air Defence when more than 10% is aircraft (level II);
- Guards: one in four, and the first one stays in the outpost's province as its guard;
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
2. **Pass marks** (my defaults; the second and fourth changed by the owner's answer to question 16, (a), 4 December 2026, Built I): outposts only in nations that are or were at war; **mercenaries at most 15% of a nation's army at the time of hiring**; provinces changing hands within 15% of today's runs; **no more than one money-out spell a game while holding an outpost** (this last one **accepted as it is by the owner on 4 December 2026**, Built J: it is reported, but no longer fails the run). *(Until 4 December the second and fourth read "at most 15% of any nation's units" (any day) and "no nation's money below zero for more than a day".)*
3. All-computer runs without wars: no outpost at all (so `nations-balance.js` is unchanged).
4. The classic world: no outpost (below), so `node tools/split-golden.js 20` and `node tools/headless.js --check` stay the same.
5. A scenario test: the outpost builds and costs manpower; the cap stops the 5th hire at level I; capture wrecks the outpost and keeps the units; money at zero sends one mercenary home a day; an old save loads.

## 6. What changes in the rules files and the page

*(The table below is the proposal's plan. What was actually built, function by function, is in "Built (3 December 2026)", section B, checked against master da6def1.)*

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
| `docs/DECISIONS.md`, `docs/ART-BIBLE.md` | a BLD line (with the BLD-1 exception), a unit line (with the one-look exception to ART-4 and RES-12); the art table |

**Old saves and the classic world:**
- **New nations-world games only** (my default). `S.mc` is set by a new game. The classic world and every old save have no outpost, so they play on exactly as before.
- Old saves load: the 4 new unit keys are filled with 0.
- Adding units changes the unit list. The golden fingerprint is checked in the build; if it moves only because the list is longer, the commit says so and asks you before re-recording it.

## 7. The Gemini design

**The outpost:** a walled contractors' compound. Original design, neutral sand, grey and khaki colours, no flags, logos or text. Plain materials (earth-filled barrier walls, canvas, containers, sandbags), as the province rule asks.
- **Level I:** a small square of earth-filled wire-mesh barrier walls, a gate with a lift barrier, two prefab container offices with a short antenna on one roof, one pickup truck.
- **Level II:** the compound grows: a canvas vehicle shelter, a row of container barracks, a fuel bladder.
- **Level III:** a bigger compound: a workshop tent with drone racks, a second gate, a small open yard, a few more vehicles.
- **Style and camera (my default):** the province rule (ART-BIBLE "Province buildings"): plainer, the city-block camera, `STYLE_V2_PROV`, no ground of its own. Level I first, II and III as edits of level I. (Question 14: or the full city-building style, as for Local Industry.)
- **Pictures:** **one picture per level**, `ba-v2-merc-1..3`, as for the Field Hospital (`ba-v2-hospital-1..5`). The map picture `bn-merc-1..3` is cut out of it with `tools/cutout-angled.py` at no cost, and the build-menu card `b-mercenary-outpost-1..3` is a resized copy of the same picture, also at no cost. *(Changed after review: the first draft counted the card and the map picture as two Gemini pictures per level.)*

**The units:** one look each, in our unit-picture style (the "unique unit" path of `tools/gen-art.py`: one group, one look):
- **Contract Riflemen:** a small squad of armed contractors in mixed tan and grey kit, plate carriers, no insignia. *(Owner, 4 December 2026: to be redone as ONE contractor with his vehicle, like our one-figure infantry. On hold: the owner first tests Tripo 3D. Built I.)*
- **Contract Guards:** a closed, boxy armoured 4x4 patrol vehicle with a small roof turret, two guards beside it. Not an open pickup, so it is clearly different from the Export Technical's armed pickup, as you asked in your rebels-picture note.
- **Contract Air Defence:** a two-person team with a shoulder-fired launcher beside a light 4x4. *(Owner, 4 December 2026: to be redone with an original 4x4 that does not look like any real vehicle. On hold: the owner first tests Tripo 3D. Built I.)*
- **Contract Drone Team:** a small van with a ground-control case, a launch rail and small quadcopter drones (a van, not a pickup, for the same reason).
- Each: **side view** (the master), **card scene** (the hire card) and **top-down** (the map figure). The side views come first, in one batch; the 8 pictures made from them in a second batch (a side view and the pictures made from it cannot share a batch). The counter glyph on the map is drawn in code ($0).

**Count and cost** (the tool's cautious prices: $0.09 a single picture, $0.045 in a batch, $0.01 a check; every redo counted as a single picture with its check, $0.10):

| Part | Pictures | About |
|---|---|---|
| Outpost style test (singles) | 2 | $0.18 |
| Outpost level I (single) | 1 | $0.09 |
| Outpost levels II and III (one batch) | 2 | $0.09 |
| 4 unit side views (one batch) | 4 | $0.18 |
| 8 card scenes and top-downs (one batch) | 8 | $0.36 |
| Checks | 17 | $0.17 |
| **Total** | **17** | **about $1.07** |
| At most: the 4 side views made singly (+$0.18) and up to 5 redos (+$0.50) | | **$1.75** |

**About $1.10, at most $1.75.** With the optional Contract Gunship: 20 pictures, about +$0.17, at most +$0.35. Batch d in `docs/GEMINI-BATCHES-2026-12-02.md`, run only after your OK.

## 8. Questions (my default in brackets)

**The four that matter most:**

- **1.** The outpost in a **countryside province** of your homeland, one per nation, **not next to any other nation's land** (at war or not), at least 3 provinces back from the front for the computer; wrecked when its province changes hands? Or a city building? [Countryside, as described]
- **2.** Price: $120M / $200M / $320M, goods as in 2.3, and **80k / 120k / 180k manpower** (380k in all), knowing the manpower bites only before about day 20? [Yes]
- **4.** The four units with the stats in 3.1 (Contract Riflemen, **Contract Guards** in place of the first draft's Technicals, Contract Air Defence, Contract Drone Team), costs mostly in manpower (25k-30k each)? [Yes]
- **13.** **Mobile Anti-Air:** is the regular Mobile Anti-Air of your 27 November Army Base II list still planned? If yes, Contract Air Defence loses its helicopter bonus when it is built, so it stays the cheaper, weaker option (3.2). [Still planned; bonus cut then]

**The rest:**

- **3.** Levels: I Riflemen and Guards, II Air Defence, III Drone Team and 20% faster; contract cap 4 / 8 / 12; health 20 / 30 / 40? [Yes]
- **5.** Upkeep in money **and manpower** (a new kind of upkeep), and one mercenary leaving a day when either runs out? [Yes]
- **6.** The Drone Team is good against armour, a role the removed Anti-Tank Infantry had: about 2.8 times a tank's attack per $1M at base research (3.2), and an answer to "no anti-armour answer in cities". Keep it, or make it a general team (vs armour 1.0)? [Keep]
- **7.** No research needed and no research upgrades? [Yes]
- **8.** The computer: only at war, from day 20, with 250k manpower and $200M to spare (in the estimate, 18 of 68 nations by day 90 with wars forced); level III only for tier S and A? Or $300M, for fewer outposts? [$200M]
- **9.** Add the optional Contract Gunship (air, outpost III, based at an Airbase), +3 pictures? [No]
- **10.** New nations-world games only; the classic world and old saves unchanged? [Yes]
- **11.** Gemini batch d (17 pictures, about $1.10, at most $1.75) after this OK? [Yes, when you say go]
- **12.** Make manpower bite later too: (a) a manpower upkeep for the outpost (5k / 10k / 15k a day by level), (b) a manpower price that scales with the storage limit, or (c) neither? [(c) neither]
- **14.** The outpost's pictures: the province rule (plainer, city-block camera), or the full city-building style as for Local Industry? [Province rule]
- **15.** One look for every nation (sets aside ART-4 and RES-12) and hiring at the outpost (sets aside BLD-1), as in 2.4? [Yes]

---

## Review (3 December 2026)

An independent balance review checked every number against `rules/data.js` and a 30-day headless run (seed 2468). It found nothing missing from your request, every checked number right, and no way for a small nation to abuse mercenaries. What changed after it:

- **Technicals replaced by Contract Guards** (must-fix). The Export group's approved unique unit "Technical" (NAT-8) had the same name, look and role, and is faster (speed 9) than the draft's "fastest ground unit". The Guards are a defensive armoured 4x4 detail. The totals in 3.4 are updated ($168M, $128M of goods, 335k manpower for 12).
- **Manpower price, said plainly:** it bites only before about day 20, when nations' stores fill up (2.3, with the day-by-day count). Two levers offered (question 12).
- **Contract Air Defence:** per-dollar comparison with the Mobile SAM added, and a question on the planned regular Mobile Anti-Air (question 13).
- **Contract Riflemen:** described accurately (better than Motorized Infantry on every count early, same money upkeep; the edge ends with Infantry Gen 2).
- **Contract Drone Team:** price comparison added to question 6.
- **Placement:** no outpost next to any foreign nation's land (no peace-time forward base); the computer keeps it at least 3 provinces back from the front.
- **Standing rules:** the three rules it sets aside are listed (2.4). The outpost's pictures now follow the province rule by default.
- **"Strength" column:** the "attack against ..." figures are now labelled as attack, not strength.
- **Pictures:** one Gemini picture per outpost level (card and map picture made from it at no cost): 17 pictures, not 20. Batch d now about $1.10, at most $1.75, counted the same way as every other batch.

---

## Built (3 December 2026)

Approved by the owner on 3 December 2026. Built on the branch `merc-build`, from master da6def1. Not merged.

### A. The owner's answers

- **Question 12: (a).** The outpost has its own manpower upkeep: **5k / 10k / 15k a day** at levels I / II / III (`MERC_LV[l].upkMp`).
  - It is paid every day, whether or not any mercenaries are alive.
  - It is added to the mercenaries' own manpower upkeep.
  - When money or manpower runs short at the day change, one mercenary leaves that day (the most wounded first), and the player is told. The outpost stays.
  - It is shown on the outpost card, in the hire panel and in the manpower line of the resource breakdown.
- **Question 13.** Contract Air Defence has **x4.0 against helicopters** today.
  - It drops to **x3.0 by itself once `UNITS.maa` (the regular Mobile Anti-Air) exists**.
  - This is one switch, `MERC_HELI` / `mercHeliX` in `rules/data.js`, commented with a pointer to 3.2. It is read through a getter, so adding the Mobile Anti-Air needs no change there.
  - `tools/merc-check.js --scenarios` tests both cases.
- **Everything else as this document says**, the defaults in brackets in section 8:
  - The countryside of the nation's own homeland, one outpost per nation, not next to another nation's land.
  - The price and levels of 2.2 and 2.3.
  - The four units of 3.1 at the levels of question 3, and the contract cap of 4 / 8 / 12.
  - No research is needed.
  - Morale 90 on joining.
  - Outpost III trains 20% faster.
  - The outpost is wrecked when its province changes hands.
  - The computer's habit of section 5.
  - No Gunship.
  - New nations-world games only.
  - The province rule for the pictures (question 14).

### B. What was built, file by file

| File | What |
|---|---|
| `rules/data.js` | `UNITS.mrif / mgrd / mmad / mdrn` (`merc: 1`, `req: {b:'merc', l}`, `tech: null`, `upkMp`, `mrl0: 90`); `MERC_HELI` and `mercHeliX` (question 13); `MERC_T`, `isMerc`; `GVSU_T` (the ground targets of the Drone Team's counters); `MERC_AD`; `MERC_LV` (cash, goods, manpower, days, health, cap, `upkMp`); `MERC` (the computer's thresholds); `BUILD.merc` with `where: 'rural'`; `BASE_SPD.merc = [1, 1, 1, 0.8]` (the 20% at level III); `mmad` in `LO_AD`; `UNIT_NICK`; the resource scale pass covers `MERC_LV` |
| `rules/state.js` | the unrolled sums and `UT_ROLL` learn the four keys; `KIND_NAME`; `NAME_T`; `newGame` sets `S.mc = 1` in a nations-world (tiered) game; a collapsing nation's outpost is wrecked (`mercWreck`) |
| `rules/movement.js` | the unrolled `hasUnits`, `effHP` and `healW` learn the four keys |
| `rules/production.js` | `mercOn`, `mercLv`, `mercAt`, `mercCap`, `mercCount`, `mercUpk`, `mercBorder`, `mercForeignHere`, `mercSites`, `mercSiteWhy` (where it may stand, with the reason shown on the card), `mercBlock` (hiring: outpost level, cap, not in a city); `mobBlock` sends the four units to `mercBlock`; `lvCost` and `build` charge manpower; `canBuildHere` accepts `rural`; the spawn uses `mrl0` (morale 90); `consHour` fills the new outpost's health (`mercFull`) |
| `rules/combat.js` | `mercHpMax`, `mercHp`, `mercFull`, `mercHit` (the outpost's health on the Bunker's scale, through `bldHit`), `mercHour` (mending), `mercWreck` (the outpost and its works are lost); `capture` wrecks it first |
| `rules/diplomacy.js`, `rules/territory.js`, `rules/economy.js` (`rebelFlip`) | every other way a province changes hands wrecks the outpost (`cedeTo`, the gift, `terrTransfer`, a rebel flip); `provValue` does not count it |
| `rules/economy.js` | `income0`: each unit's `upkMp` and the outpost's `mercUpk` go into the manpower upkeep; `mercLeave(n)`: one mercenary leaves (the most wounded first), the seat is told, the outpost stays |
| `rules/tick.js` | `mercHour` each hour; in `dailyG`, a nation short of money or manpower loses one mercenary (`mercLeave`); `battleStep` gains a ground counter channel (`GVSU_T`), used only while a Drone Team is in the battle |
| `rules/air.js` | Contract Air Defence in the air-defence gauntlet (`adAround`: `MERC_AD` of a Mobile SAM in its province, 35% of that next door); it fires at loitering drones and saturates like the Mobile SAM; `BLD_VAL.merc = 2` (a strike target) |
| `rules/ai.js` | `mercSteps`, `aiMercSite`, `aiMerc`, `aiMercPick`, `aiMercGuard` (section 5); the Guards force stays at the outpost; `enemyMix` counts Contract Air Defence as air defence |
| `index.html` | the outpost card in a countryside province's BUILD panel (shown only where `mercSiteWhy` allows it, with manpower in the price chips), the "Hire mercenaries" button and the "Mercenaries k / cap" line in the province sheet, the hire panel with the cap, upkeep and leave rule, the map marker (`drawMercMarks`), the "C" badge in the army bar, a "Contract" tag in the unit detail and Army Info, the outpost upkeep in the manpower breakdown, "(one mercenary leaves a day)" in the shortage line, the manual entry, placeholder counter icons |
| `fx.js` | battle effects for the four units (`weaponOf`, `BFX_WANT`) |
| `tools/merc-check.js` | `--scenarios` (the scenario test, old-save load, classic world, the question 13 switch), `wars` and `marks` (the headless runs of section 5 and their pass marks) |
| `tools/merc-wars.sh` | runs `wars` for 3 seeds with mercenaries, and once without them as the baseline (kept in `.test/merc-before.json`), then the marks |
| `.test/merc-page.js` | the page test on desktop and phone, with screenshots |
| `tools/checks.sh` | runs `merc`, `merc-page` and `merc-wars` |

### C. Changes from this document, and why

1. **The hire check is `mercBlock`**, not `mercWhy`. It sits beside the other `*Block` checks that `mobBlock` already calls.
2. **The 20% faster training at level III is `BASE_SPD.merc`**, not a factor in `MERC_LV`. Training speed is already read from `BASE_SPD`, so the outpost reuses that path.
3. **Outpost manpower upkeep (question 12 (a))** is new compared with the default (c).
4. **The Drone Team's bonus against guns** (x1.4 against Mobile Artillery, MLRS and Mobile SAM, 3.1) needed a ground counter channel.
   - Until now, ground units' `vsU` was read only for aircraft.
   - `battleStep` now reads it between ground units, but only while a Drone Team is in the battle (`GVSU_T`).
   - Every other battle runs exactly as before. The golden fingerprint did not move.
5. **Contract Air Defence in the air-defence gauntlet counts as 0.75 of a Mobile SAM** (`MERC_AD`). That is its attack against drones over the SAM's: 4 x 3.0 = 12 against 5 x 3.2 = 16. Next door it counts 35% of that, as the SAM does.
6. **The computer hires at most 2 mercenaries a turn.** The mix rule is applied as "up to half of the rest" for the Drone Team and for Air Defence, so one enemy type never takes the whole contract.
7. **Three money and size limits for the computer, added after the first headless runs (E).** The first runs failed two pass marks: a few small nations' units were up to 35% mercenaries, and three nations that built an outpost then ran out of money for 14 to 24 days in a row. So, in `MERC` (`rules/data.js`) and `aiMerc`:
   - **`aiNet: 0`.** No outpost, no level and no hire unless its money a day after upkeep stays above 0, counting the new unit's upkeep.
   - **`aiCushion: 100`.** After a hire, it keeps $100M above its usual money reserve.
   - **`aiShare: 0.1`.** It hires mercenaries only up to 10% of its units (at least one). This leaves room under the 15% mark for the regular units it loses in war.
   - **Approved by the owner on 4 December 2026** (question 17: "yes to the computer's four extra limits"), with item 6's 2 hires a turn.
8. **Mercenaries are not in a city's Mobilize list.** They are hired only in the outpost's own panel ("Hire mercenaries").
9. **Where the outpost card shows.**
   - The province sheet offers it only where the outpost may stand, so it does not clutter every countryside province.
   - The full BUILD panel lists it in every countryside province of yours. Where it may not stand, it is greyed, with the reason from `mercSiteWhy` (a city, one a nation, not your homeland, a foreign force there, next to another nation's land).
10. **The outpost is worth 2 as a strike target** (`BLD_VAL.merc`), like a level of a small building.
11. **Pictures.** First built with code-drawn placeholders; the Gemini pictures (batch d) followed the same day and replace them (section F). Still drawn in code:
    - The four counter icons (the C11 B icon style, `UICON_D` in `index.html`), as section 7 planned.
    - The map marker of `drawMercMarks` (a tent and radio mast on a dark disc) only until the outpost's picture has loaded.
12. **Old saves** have no `S.mc`, so they never get an outpost, and they load as before (tested). The classic world is unchanged (tested). The golden fingerprint did not move, so nothing was re-recorded.

### D. Tests

- **`node tools/merc-check.js --scenarios`.** It covers:
  - Price and placement.
  - The cap.
  - Morale 90.
  - The 20% at level III.
  - The outpost upkeep.
  - One mercenary leaving a day.
  - Wrecked on capture.
  - The outpost's health (a hit on level II, then one more).
  - The question 13 switch, both ways.
  - The computer: no outpost at peace or without $200M to spare; at war from day 20, at least 3 provinces back; Guards hired first; no dice drawn.
  - Old-save load.
  - The classic world.
- **`node .test/merc-page.js`**: the page, on desktop and phone.
- **`bash tools/merc-wars.sh`**: the headless runs of section 5 against their pass marks. The numbers are in E.

All three run in `tools/checks.sh`.

### E. The headless runs (section 5) against the pass marks

`bash tools/merc-wars.sh` (and `tools/checks.sh`) plays 3 nations-world games of 90 days, seeds 12345, 7 and 99, with the computer on every nation. Three pairs of neighbours are made to declare war every 10 days. It plays them on this build and on the build before mercenaries (da6def1); that second set is played once and kept in `.test/merc-before.json`.

**The two builds play identically until the first outpost.** Checked with seed 12345 at day 1, day 5 and day 19: the same dice state, 1,219 / 1,903 / 3,492 units, the same money and the same captures. So every difference after that comes from mercenaries, but the games then branch, and one nation's outcome differs between the two builds for reasons that are partly chance.

**Outposts and mercenaries (this build, the final AI):**

| Day | Nations ever at war (3 games) | Outposts (I / II / III) | Mercenaries alive | All units | Median manpower |
|---|---|---|---|---|---|
| 30 | 31 | 9 (9 / 0 / 0) | 23 | 13,311 | 790k-820k |
| 60 | 71 | 29 (29 / 0 / 0) | 87 | 17,304 | 820k-835k |
| 90 | 103 | 53 (48 / 5 / 0) | 159 | 16,763 | 820k-880k |

- **60 nations built an outpost at some point (16, 21 and 23 a game), all of them at war.** The document's estimate was 18 of 68 a game. The first outpost of each game came on day 22 or 23.
- **No level III by day 90.** Level II was reached by 5 nations, and level III needs tier S or A, day 45, $450M and a full cap.
- **Mercenaries who left unpaid:** 4, 3 and 10 across the three games.
- **Speed:** 3.7-5.1 seconds a game day, on a shared machine.

**The pass marks of section 5:**

| Mark | Result | Numbers |
|---|---|---|
| Outposts only in nations that are or were at war | **PASS** | 60 outposts, none in a nation never at war |
| Mercenaries at most 15% of any nation's units (counted for nations with 10 units or more, every day) | **FAIL** | 3 nations over 15%: Italy 21.1% (4 of 19 units, day 40), Egypt 18.8% (3 of 16, day 89), Brazil 23.5% (4 of 17, day 82). All the others are at most 14.3%. |
| Provinces changing hands within 15% of today's runs | **PASS** | 2,513 against 2,516 (-0.1%) |
| No nation's money below zero for more than a day | **FAIL** | See below. |
| No exception | **PASS** | |

**About the money mark.** The mark cannot be met as written, even without mercenaries.
- The build before mercenaries already has **11 runs of 2 or more days** out of money in the same three games: Israel 11 and Syria 12, for example.
- So the test compares the two builds. This build has **14 such runs against 11**.
- **Only 5 of the 14 fell while the nation held an outpost:** Norway 3, Greece 3, Yemen 12, Ethiopia 6 and Bolivia 4 days.
- The other 9 are in nations with no outpost. They come from the games branching, not from paying for mercenaries.

**What was changed to get here.** The first runs, with the computer exactly as section 5 describes, were worse on both failing marks:
- **12 nations went over 15%.** The worst were Nigeria at 34.8%, Israel 23.5% and Saudi Arabia 21.1%.
- **Outpost nations had long money-out runs:** the United Kingdom 24 days, France 15 and Iran 14.
- **Captures were +5.1%.**

The computer's limits in C item 7 (`aiNet`, `aiCushion`, `aiShare`) brought this down to 3 nations over 15%, and to 12 days at most for a nation with an outpost.

**What remains, and why:**
- **The shares over 15%** are in nations that hired within the 10% limit and then lost half or more of their army in war. The mercenaries are partly kept back: the first Guards unit stays at the outpost.
- No hiring limit can stop that short of hiring almost none. **This is question 16 below.**

**Question 16 (new, for the owner).** The 15% mark fails only in nations whose army was later beaten down, and the money mark fails even without mercenaries. Which do you want?
- **(a)** Accept the marks as they are, read this way. My suggestion: change the marks to "at most 15% at the moment of hiring" and "no more money-out runs while holding an outpost than 1 a game".
- **(b)** A new rule: mercenaries leave a nation whose regular army falls below some size.
- **(c)** A stricter computer: hire only up to 5% of its units.

Until you decide, `merc-wars` in `tools/checks.sh` reports these two marks as FAIL.

**Answered 4 December 2026: (a)** ("change the marks as you suggested"). The marks now read "mercenaries at most 15% of a nation's army at the time of hiring" and "no more than one money-out spell a game while holding an outpost". The new numbers are in Built I.

### F. The pictures (Gemini batch d, 3 December 2026)

Made after the owner's go ("Start the mercenary build and its pictures"), inside the job's hard cap of $1.75 of new spending. Every picture was checked by Gemini (`--review`, flag only); the units also by the look checker (`--match`). A picture was redone only when its check flagged it **and** the look checker (for the outpost: my own look at it) confirmed it wrong, each redo a single picture with its check. 4 redos of the 5 allowed were used.

**Spending** (the tool's estimates, `cost_line()`; the real bill is in Google AI Studio): 46 log rows, **about $1.21** (the log went from 3071 calls, about $66.05, to 3117 calls, about $67.26). Each step's cost line is in the job's spend log.

**The outpost** (`STYLE_V2_PROV`, the city-block camera, no ground of its own; camera reference `assets/art-src/ref-city-blocks-cam.png`, a crop of the game's own city blocks):

| Picture | Made | Check | Used |
|---|---|---|---|
| Style test A (camera reference + the Army Base anchor) | single | FLAG: turned into a diamond view | no: the anchor pulls the camera to the old 45-degree view (`ba-v2-merc-1.testa.webp`) |
| Style test B (camera reference only) | single | FLAG: camera a little low | **yes, as level I** (`ba-v2-merc-1.webp`): square to the picture, the right camera family, everything of section 7 level I |
| Level I, first try | single | FLAG: turned about 45 degrees (confirmed by eye: about 20 degrees) | no (`ba-v2-merc-1.try1.webp`) |
| Level I, redo 1 (one sentence more: "NOT turned") | single | FLAG: still turned (confirmed) | no (`ba-v2-merc-1.try2.webp`); test B is level I instead, at no cost |
| Level II (edit of level I) | batch | FLAG: the wall did not grow, one container moved | **yes** (`ba-v2-merc-2.webp`): by eye it has everything of section 7 level II (vehicle shelter, a row of container barracks, a fuel bladder) inside the same wall |
| Level III (edit of level I) | batch | FLAG: no wider wall, the barracks row missing | no (`ba-v2-merc-3.try1.webp`): confirmed by eye, it had fewer buildings than level II |
| Level III, redo 2 (the same edit, single) | single | PASS | **yes** (`ba-v2-merc-3.webp`): five containers, vehicle shelter, workshop tent, fuel bladder, a second gate, three more vehicles |

The map pictures `bn-merc-1..3` are cut out of these with `tools/cutout-angled.py --v2` (the key `merc`; level III's yard needed its own floor threshold, `POCKET_FBG`), their anchors in `BNMETA` and footprints in `BNFOOT`. The build-menu cards `b-mercenary-outpost-1..3` are made from the same cut-outs by `tools/prep-merc.py` (320 x 320, as the other cards). Neither costs anything.

**The units** (the unique-unit path of `tools/gen-art.py`, group `merc`, one look: `ul-<unit>-merc-1-side|scene|top`). The side views came first, in one batch of 4; the card scenes and top-downs in a second batch of 8.

| Unit | Side view (batch) | Card scene (batch) | Top-down (batch) | Look checker (`--match`) |
|---|---|---|---|---|
| Contract Riflemen | FLAG: outlined, more illustrated than the anchors | PASS | FLAG: one man faces the bottom (confirmed by the look checker); redo 3 made **four** men (FLAG, confirmed by eye), so the batch picture is kept and the redo is not used (`ul-mrif-merc-1-top.redo.webp`) | FLAG: an emblem on one helmet (scene); the top-down layout |
| Contract Guards | PASS | PASS | PASS | FLAG: the top-down lacks the antennas |
| Contract Air Defence | FLAG: looks like a well-known British 4x4 (the look checker does not check that, so no redo) | PASS | FLAG: the load in the bed rearranged, the launcher case lying out past the tailgate (confirmed by the look checker); **redo 4** (one sentence more) is used: FLAG (a cast shadow, cut away by `prep-art.py`), the case now in the bed. First try kept as `ul-mmad-merc-1-top.try1.webp` | FLAG: doors in the scene, the steering wheel side, the bed load |
| Contract Drone Team | PASS | PASS | FLAG: the roof rail centred (the look checker did not confirm it, so no redo) | FLAG: one drone flies in the scene (the prompt asked for that) |

For the owner: the Air Defence 4x4 resembles a well-known British 4x4 in its side view and scene (the check's point 6). It was not redone because the look checker did not confirm it; a new side view with a different body would mean its scene and top-down again (3 pictures, about $0.20).

**Where they are in the game** (new nations-world games only, like the outpost itself):
- **Map, the outpost:** `drawMercMarks` draws `bn-merc-<level>` (size `MERC_F`, below a city building), with the night tone, faded to 45% with the building ring while it goes up; tap boxes in `BNHIT`. Its foot stands `MERC_LIFT` (8 css px) above the province's point, so the province's name, drawn on the point, stays clear of it, as with the countryside's other buildings; `bnLayout` keeps a Recruiting Office or Bunker of the same province off its spot (`mercLayBox`).
- **Build menu:** `BART.merc = 'mercenary-outpost'`, `BART_N.merc = 3`: the countryside BUILD panel's card shows `b-mercenary-outpost-<level>`.
- **Hire cards:** each card in "Hire mercenaries" shows its card scene (`ul-<unit>-merc-1-scene`) instead of the small icon tile.
- **Map figures:** the Guards, Air Defence and Drone Team draw their top-downs (`TMART.hmv`, through `ulTopName`, which uses the group `merc` for these units: `ulGroupT`); the Riflemen are one 3D contractor on foot (`mcr`, Built H), not a picture.
- **Lookups:** `ulArt` and `unitLookArt` use the group `merc` for the four units; the atlases `ula-<unit>-pic/scene.webp` and their tables `assets/art-src/ul-atlas/<unit>.json` come from `python3 -I tools/prep-art.py assets/art-src assets/art ul merc`.

**Files.** The sources, their check files (`*.review.txt`, `*.match.txt`) and the unused tries are in `assets/art-src`. The log `assets/art-src/gen-art-log.jsonl` was started from commit 75e6a2e's copy and names each picture's file as it was made: `ba-v2-merc-ta/tb.png` (now `ba-v2-merc-1.testa.webp` and `ba-v2-merc-1.webp`), `ba-v2-merc-1.png` and `.v2.png` (now `.try1` and `.try2`), `ba-v2-merc-3.png` and `.v2.png` (now `ba-v2-merc-3.try1.webp` and `ba-v2-merc-3.webp`), `ul-mrif-merc-1-top.v2.webp` (now `.redo`), `ul-mmad-merc-1-top.webp` and `.v2.webp` (now `.try1` and the used picture). The outpost sources were made as PNG and saved as webp (quality 92). **At merge time the log must be joined line by line** with the other branches' logs, never replaced.


### G. Fix round after the independent check (3 December 2026)

An independent look and rules check of this branch found these; this round fixed the ones that needed no new picture:

- **Fixed: the outpost card's title in the BUILD panel** broke inside the word on desktop ("Mercena / ry / Outpost"): the Build button with four prices squeezed the title column. A building's name now breaks only between words (`.bld` columns `minmax(min-content, 1fr) auto`, `.bld .nm` without `overflow-wrap`), the button wraps its prices instead, and the description under both columns (the Bunker's table) no longer widens the first column (`.bld .ds{contain:inline-size}`). The phone was already fine and is unchanged.
- **Fixed: the province's name over the outpost picture** on the map, at every level, day and night: the picture's foot now stands `MERC_LIFT` above the point, as the countryside's Recruiting Office and Bunker stand above their name; a Recruiting Office or Bunker in the same province moves beside it (`mercLayBox` in `bnLayout`).
- **Fixed: long toasts under the map buttons on the phone** (an older layout, the same on master, but the "left your service" message hit it): on screens up to 820 px wide a toast now ends 64 px short of the right edge, clear of the right-hand map buttons (40 px wide, 6 px from the edge) and the Dispatches badge on their left (not while a docked panel or Diplomacy moves the toasts elsewhere).
- **Left for the owner, needs pictures (not made in this round; see H for the corrected list):**
  - The Contract Riflemen side view is drawn as an inked illustration with outlines, not the clean 3D render of the other three and of the regular units (flagged by its own check; 1 of 5 redos unused). In the game it shows only as the small hire-card picture.
  - The Contract Air Defence 4x4 reads as a well-known British 4x4 (section F). A new side view with a different body means its scene and top-down again (3 pictures, about $0.20; about $0.54 is left under the $1.75 cap).
  - (Fixed in H, without a picture.) The Contract Riflemen map figure at close zoom is the nation's regular Motorized Infantry squad (its painted transport), so it does not keep "one look for every nation" there. Drawing the Riflemen's own top-down instead would show the picture above that is out of style, so this waits for a Riflemen redo.
- **Left for the owner, question 16:** the 15% and money pass marks of section E still fail in `tools/merc-wars.sh`, so `tools/checks.sh` reports merc-wars as FAIL on this branch until question 16 is answered.
- **Notes, not changed:** the computer's manpower gates (250k / 300k / 400k) count above `aiReserve(n, 'mp')`, normally 0; a capital that falls on the outpost's province makes the outpost stand in a city (it keeps hiring, cannot be raised), a rare case.

### H. Second fix round after the second independent check (3 December 2026)

No picture was made or redone in this round.

- **Fixed: the Contract Riflemen's map figure.** At close zoom a force of Contract Riflemen, alone or leading a mixed contract force, drew the regular Motorized Infantry figure (its transport in the shared olive disruptive camouflage, which reads like a national scheme, and its rifleman). It now draws one contractor on foot (`FIGM.mrif = 'mcr'`): a code-drawn 3D figure, `units3d.js` `mRifleman('ctr')`, baked with `node tools/bake-assets.js map mcr` to `assets/units/m-mcr.webp` and `m-mcr-hi.webp` (only its line was added to `MAPMETA`; every other sheet is unchanged). Mixed, unmarked kit: a tan shirt, grey work trousers, a ranger-green plate carrier, an olive boonie hat (the counter's hat), dark glasses; no camouflage pattern, no nation colour, the same for every nation. He walks, kneels and fires as the lone rifleman does (`FIG_WALK`, `BFX_GUN.mcr`). This stands until the Riflemen pictures are redone, and can stay after: the regular infantry is a 3D figure too. `.test/merc-page.js` (F) checks it on desktop and phone (`merc-figure-riflemen-z600-*`, `merc-figure-mixed-z600-*`).
- **Pictures that are wrong and wait for the owner (not redone):**
  - **Contract Riflemen, all three pictures**, not only the side view as G said: the side view, the card scene and the top-down are an inked, comic-style illustration with outlines and flat colour, not the clean 3D render of STYLE_V2 that the other three contract units and all regular units have. The card scene also shows close faces (ART-BIBLE: no close faces on card scenes) and an emblem or patch on the middle man's helmet ("no emblems"; the look checker flagged it too). The hire card shows this scene beside three rendered ones. The side cut-out `ula-mrif-pic` also keeps light-grey background between the arms, slings and legs (not shown in the game today). Redo: 3 pictures.
  - **Contract Air Defence, all three pictures:** the 4x4 can be named as a well-known British 4x4 from its silhouette (same body, grille, roll cage and wheel arches), which breaks section 7 ("original design") and ART-BIBLE check 6. Redo: a new side view with a different body, then its scene and top-down (3 pictures). Its top-down also shows the two crew as a pale smudge at close zoom; the redo would fix that too.
  - **Cost, for the owner's OK before anything is made:** both redos as singles with their checks cost **about $0.60** (6 pictures, about $0.10 each with its check, the tool's estimate; G's $0.20 for the Air Defence set counted its scene and top-down at the batch price). About **$0.54** is left under the $1.75 cap of 3 December, so both together go about $0.06 over it; the Riflemen set alone or the Air Defence set alone is about $0.30 and fits. **Question 18:** redo (a) both sets (about $0.60, over the cap by about $0.06), (b) only the Riflemen, (c) only the Air Defence, or (d) neither for now?
- **Question 17 (new, for the owner, alongside question 16): the computer's four extra limits.** Section 5, which you approved "as proposed", has none of these; they were added in the build (C items 6 and 7) after the first headless runs, and they only make the computer stricter. All of section 5's own numbers are unchanged. Do you approve them?
  - **`aiNet: 0`:** no outpost, no level and no hire unless its money a day after upkeep stays above 0, counting the new unit's upkeep.
  - **`aiCushion: 100`:** after a hire it keeps $100M above its usual money reserve.
  - **`aiShare: 0.1`:** mercenaries at most 10% of its units (at least one).
  - **At most 2 hires a turn** (`aiMerc`).
  - [My default: keep all four. Without them, the first runs had 12 nations over 15% mercenaries and outpost nations out of money for up to 24 days (E).] Until you answer, they stay in.
  - **Answered 4 December 2026: yes, all four approved** ("yes to the computer's four extra limits"). They stay as built.
- **Notes from the check, written down (no change):**
  - A **Recruiting Office** may stand in the outpost's province (it may be built anywhere), and its training speed counts for hiring there too (`trainF` multiplies by `recSpeed`): with a level V Recruiting Office, Contract Riflemen at outpost I take 8 hours instead of 16. The usual training floor of 30% still holds.
  - **Manpower can now run short** because of the new manpower upkeep. When it does, it counts in the national morale shortage like any other short resource (`dailyG` sets `N.short.mp` and `N.shortU.mp`; `natMor` takes `MOR.shortMin`..`shortMax` for each). This only happens in mercenary games when the upkeep is more than the stock plus the income; it follows the existing shortage rule.
  - The manpower tooltip's parts ("Mercenary Outpost 15k, mercenaries 15k") are counted live, while its total comes from the cached income, so in a hand-made test state (armies added while paused, no tick) they can disagree until the next tick. Not seen in normal play; not changed.
  - The Contract Guards' counter glyph reads more like a saloon car than a boxy armoured 4x4, but stays clearly different from the other three glyphs. Not changed.
  - The countryside BUILD panel's Bunker level table cuts its last Price column at the card's right edge on desktop. It was so before this branch's fix round too, and it is not a mercenary matter; not changed here.
- **Checks of this round:** golden "GOLDEN same" (nothing re-recorded); `merc` 0; `merc-page` 0 on desktop and phone (with the new (F)); `tools/checks.sh`: all pass except anchor (only the known (G)), patrol-loop (load flake: a different check failed on each of two runs, a phone seam loop with 16 frames and a frame jump of a Strike Fighter joining its orbit; aircraft, untouched here; it failed on the previous commit's check too) and merc-wars (the two question-16 marks, numbers exactly as in E).


### I. The owner's answers of 4 December 2026 and the fix round

The owner's words (4 December 2026, 07:07), verbatim: "Redo both picture sets (about $0.60; going about $0.06 over the cap is OK): Contract Riflemen as ONE contractor with his vehicle, like our one-figure infantry, in the clean 3D style. No close faces, no emblems. Contract Air Defence with an original 4x4 that doesn't look like any real vehicle. Check every other mercenary picture against the one-figure rule, and tell me if any needs a redo. Question 16: (a), change the marks as you suggested. Question 17: yes to the computer's four extra limits. One free fix round: the manpower breakdown rounding, the pale rim on the outpost cut-outs, the hire list wording. Then show me before merging."

Later the same day the owner added: "Hold every unit and mercenary picture redo until I've seen this test" (a Tripo 3D test).

- **The picture redo is on hold.** The two sets had already been made when the hold came (2 batches, 6 pictures, with their checks: 14 log rows, about $0.27 actual against about $0.35 estimated and at most $0.66). They are **not used in the game**. The game keeps the batch d pictures of 3 December. The new pictures, their checks, the style anchor copy and the prompt changes (`gen-art-redo-prompts.diff`, not applied to `tools/gen-art.py`) are kept in `assets/art-src/hold-4dec/` for the owner's decision. That folder is not read by `tools/prep-art.py` or the builds. This job's 14 rows in `assets/art-src/gen-art-log.jsonl` point to that folder.
  - How the Air Defence 4x4 was kept original: a chisel-shaped nose with a centre crease and no grille, light strips instead of round headlights, six-sided wheel arches, sides leaning inward, no doors, and a one-piece raked windscreen and an X-braced roll cage. The prompt names well-known makers and forbids round headlights, a slatted grille and rounded arches.
  - The Riflemen were one contractor standing beside an original two-seat tube-frame buggy. The side views came out facing the lower left; they were mirrored at no cost (the as-made files are kept as `*.side.asmade.webp`).
  - The checks only flagged; nothing was redone. Both side views were flagged for the facing, fixed by mirroring. The Riflemen side view was also flagged for the man standing by the rear wheel. Both scenes passed. Both top-downs were flagged: the stowage is rearranged, and the Air Defence top-down is missing the rear cage struts. Both three-way checks were flagged: the stowage and the steering side; the Air Defence scene shows a door with a handle and no X-brace.
- **One-figure check of every other mercenary picture** (report only, nothing redone):
  - The Contract Guards card scene **needs a redo under the one-figure rule**: two guards stand by the vehicle, as section 7 asked.
  - Everything else passes: the Guards side view and top-down, the Drone Team's three pictures, the outpost's three sources, its map cut-outs and its build cards. All are clean 3D. The counter glyphs are drawn in code.
  - A side note: the Drone Team's van front looks somewhat like an older European van.
  - The Riflemen and Air Defence pictures in the game still fail the rule. The Riflemen show three men in an inked style; the Air Defence shows two men and a 4x4 that looks like a real British one. Their redo is the one on hold.
- **Question 16 (a): the new pass marks** in `tools/merc-check.js marks` and section 5:
  - "mercenaries at most 15% of a nation's army at the time of hiring". Each hire is caught as it is made, by a wrapper round `recruit` that only watches. The share counts mercenaries and all units alive and in training, for nations with 10 units or more.
  - "no more than one money-out spell a game while holding an outpost". A spell is 2 or more days in a row of no money, counted for each nation.
  - The old readings (the all-time share and money out for any nation) are still printed as info.
- **merc-wars with the new marks** (3 games, seeds 12345, 7 and 99, 90 days, wars forced):
  - **PASS**, outposts only in nations at war: 60 outposts.
  - **PASS**, at most 15% when hiring: 198 hires. The largest share was Egypt at 10.0% (3 of 30 units, seed 7).
  - **PASS**, captures: 2,513 against 2,516 (-0.1%).
  - **FAIL**, one money-out spell a game: 7 spells in 5 nations. Norway had 2 (seed 12345) and Bolivia had 2 (seed 99). Greece, Yemen and Ethiopia had 1 each. Counted per game for all nations together: 2, 1 and 4.
  - **PASS**, no exception.
  - The money mark is left for the owner (CHANGES question).
- **Question 17:** the four computer limits are approved (C item 7, H).
- **Fix round:**
  - **The manpower breakdown adds up.** With the total given, the mercenaries' part is the total minus the outpost's. Both parts and the total are shown with one decimal (`mpK1`). It now reads "Upkeep -16.5k/day (Mercenary Outpost 10k, mercenaries 6.5k)". Before, the total read -16k. `merc-page` checks that the parts add up (`mpSum`).
  - **The pale rim on the outpost cut-outs.** It was the steep edge of each shadow, kept as building. New `FLOOR_MARKS` boxes in `tools/cutout-angled.py` (in source pixels, for each level) turn smooth, neutral, ground-connected pixels inside the boxes into ground. `bn-merc-1..3` were recut (`--meta`), and `bn-foot.py` was rerun; only the three outpost entries changed. A little pale grey stays under the level III shelter and between the level II containers.
  - **The hire list wording.** Under the hire cards, the row now says "New units appear at the outpost, in <province>" (in a city it still says "in the city"). The rally point messages name the outpost's province.
- **Checks:** golden "GOLDEN same" (nothing re-recorded); `merc-page` 0 on desktop and phone (with `mpSum` and `rallyRow`); `tools/checks.sh`: all pass except anchor (only the known (G) on a rerun), merc-wars (the money mark above), and waypoints and controls, which failed under load and passed on a rerun.

### J. The money mark: the $200M cushion test, then accepted as it is (4 December 2026)

The owner's words (4 December 2026), verbatim: "6. MERCENARIES (merc-build): question 1 (b), and if it still fails, (a). Question 2: yes, after the Tripo test. Question 3: wait. Question 4: merge with today's pictures."

Question 1 was the money mark ("no more than one money-out spell a game while holding an outpost"), which failed in Built I. (b) was: the computer keeps a bigger cushion after hiring, $200M instead of $100M (`MERC.aiCushion`), then rerun. (a) was: accept the mark as it is.

- **The test.** `aiCushion` was set to 200 (no other change) and `tools/merc-wars.sh` was run twice with its usual seeds (12345, 7 and 99, 90 days, wars forced). Both runs gave the same numbers.

| | $100M (as built) | $200M (the test) |
|---|---|---|
| Money-out spells while holding an outpost | 7 in 5 nations | 3 in 2 nations |
| Most in one nation in one game | 2 (Norway, Bolivia) | 2 (Morocco, seed 12345) |
| Per game, all nations together (seeds 12345 / 7 / 99) | 2 / 1 / 4 | 2 / 0 / 1 |
| Longest money-out run while holding an outpost | 12 days (Yemen) | 25 days (Morocco) |
| Hires (3 games) | 198 | 113 |
| Largest share at the time of hiring | 10.0% (Egypt) | 10.0% (Russia) |
| 15% mark at the time of hiring | PASS | PASS |
| Largest share on any day (old mark, info) | 23.5% (Brazil) | 20.0% (Israel) |
| Captures (before mercenaries: 2,516) | 2,513 (-0.1%) | 2,492 (-1.0%) |

- **The mark still failed with $200M.** The bigger cushion halved the hiring and cut the spells from 7 to 3, but Morocco still had 2 spells in one game, one of them 25 days long. So, as the owner chose, it is **(a): accepted as it is**.
- **The cushion is back at $100M** (`MERC.aiCushion: 100`, as approved in question 17). The computer's behaviour is exactly as in Built I, and the golden fingerprint is unchanged.
- **`tools/merc-check.js marks`** still works out and prints the money mark. When it is over the mark, the line reads ACCEPTED ("accepted as it is by the owner 2026-12-04, not a failure") and it no longer fails the run. The other four marks still fail the run as before. With the $100M numbers, `merc-wars` now ends "MERCENARY MARKS OK: 5".
- Recorded in `docs/DECISIONS.md` (ECO-16).


### K. The merge with master: not done yet (4 December 2026)

The owner said "merge with today's pictures", but master (b133cce, 74 commits past da6def1) brings the army efficiency rules (stack limits counted by land and sea, `stackEffs`, `stackSpd(a, 'land')`). A trial merge, made without touching the branch, has real code conflicts in 9 files:

- `rules/air.js` (2 places): Contract Air Defence (`mmad`, `MERC_AD`) in the drop losses and in the air defence sums, against master's `stackEffs(b).land` and `.sea` factors.
- `rules/state.js` (1 place): `power` and `landSpeed`, where master now calls `stackSpd(a, 'land')`.
- `rules/ai.js` (1 place): packing idle forces. Master's best-fit packing against this branch's outpost guard (`a.mg`, `aiMercGuard`).
- `index.html` (5 places), `tools/bn-meta.json` (1), `assets/art-src/gen-art-log.jsonl` (1; to be joined line by line, see Files above).
- `tools/checks.sh` (1: both sides added checks; keep both), `tools/cutout-angled.py` (1: master's Army HQ keys against the `merc` key), `tools/gen-art.py` (5).

Open question before the merge: how the mercenary units fit master's stack rules. Does Contract Air Defence count toward the land limit and get the land efficiency factor like a Mobile SAM? Is the outpost guard kept out of master's packing? Until that is decided the branch stays unmerged.

Still to run after the merge: the mercenary checks (`merc`, `merc-page`, `merc-wars`), the old-save checks (`natold`) and the full `tools/checks.sh`. On this branch before the merge (head 9265a44), on 4 December: golden "GOLDEN same", `merc` 24 scenarios OK, `merc-page` no fails, `natold` passed (an old save loads and plays on, classic world).


### L. Merged into the Dev Build (dev-1209, 9 December 2026)

The branch (head fd6148b, with master's army efficiency already in) was merged into dev-1209 after anti-air job 2 and the buildings pictures.

- **Army efficiency** applies to the mercenaries as to every other ground unit (the owner's words for this merge), as in fd6148b.
- **Anti-air job 2 is in:** the Interceptor is gone and the Mobile Anti-Air Gun (`UNITS.maa`) exists. So question 13's switch now reads x3.0: Contract Air Defence hits Attack Helicopters x3.0, not x4.0 (`mercHeliX`, nothing changed in the numbers). Where the code counts air defence, Contract Air Defence sits beside the gun: the paradrop losses (the gun 8%, the contract team `MERC_AD` of a Mobile SAM's 15%), the drone gauntlet (`r.sam` and `r.maa` both), saturation, `aaFirer` (both fire at helicopters and drones flying over), the computer's count of the enemy's air defence. The unit lists (`UT_ROLL` and the unrolled loops, names, figures, effects) carry `maa` and the four contract units, and no `int`.
- **The outpost's pictures** are now the Army Base look of all buildings step 2 (`ba-ab-merc-outpost-1..3`; the owner's plan of 3 December: "redone here"; levels 2 and 3 made on the owner's word of 4 December). The map pictures `bn-merc-1..3` and their sizes are those of art-buildings-2, and the build-menu cards `b-mercenary-outpost-1..3` are cut from the same pictures (`tools/prep-merc.py`; `--old` gives the walled compound of batch d, which stays on file). The outpost's size on the map (`MERC_F`) and its place above the province's name are unchanged.
- **The War Cabinet** (lobby) queues and the outpost: the hire list keeps the War Cabinet queue line; the city note under it and the "Extras" rally button show in cities only. The build list keeps the construction queue and adds the outpost's "where it may stand" reason.
- **DECISIONS:** the contract units' row is now UNI-18 (UNI-13 to UNI-17 were taken on master by the badge and flag rows).
- **Gemini log:** joined line by line (every row of both sides). Batch d (46 calls, about $1.21, 3 December) is inside the owner's $12.09 of 4 December, so it went into the baseline; the held redo (14 calls, about $0.27, after 07:07 on 4 December) counts as spend.
- `tools/merc-check.js` check 7 (question 13) now tests the real switch: x3.0 with the gun, x4.0 with it taken out for a moment.

Checks after the merge: golden same as dev-1209's (anti-air job 2's file), merc scenarios 24 OK, merc-wars marks 5 OK (the money mark passed this time), merc-page desktop and phone OK, nat-oldsave OK, fire-modes 40 of 40 (old saves play as before), stacks 118 OK, stack-probe OK, int-migrate 95 of 95, xp-unit OK, lint OK, headless deterministic, public build OK.
