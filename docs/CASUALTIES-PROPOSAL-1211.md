# Casualty counting (H1, Step 1f): proposal, 11 December 2026

Branch `casualties-1211`, from `claude/compassionate-cray-r5zl80`. This job is only the counting. There is no newspaper screen yet: the newspaper and its articles come in Step 3 and build on these counters.

## The owner's words (9 December, newspaper item H1; verbatim)

> - CASUALTIES ARE THE MOST IMPORTANT PART. Every war story shows each side's casualties next to its flag: that day's and the running total since the war began (for example "Russia 12,480 / Ukraine 9,310"). How to count them:
>   - Each unit type stands for a realistic number of soldiers or crew (for example an infantry unit about 800 men, a tank unit about 120). Propose the number for every unit type.
>   - Casualties count the wounded as well as the killed: every hit adds its share of the unit's men straight away, even if the unit survives. When a unit is destroyed, the rest of its men are added.
>   - The total never goes down, even after a unit heals.

## Status in one paragraph

The counting is built in the rules (`rules/casualties.js`, with its data in `rules/data.js`: `CAS_MEN` and `CAS`). It is behind one switch, `CAS.on`, which is **off**, so the game and the golden stay exactly as they were (`GOLDEN same`). With the switch on, the counters are kept in the save (`S.mcas`), and that new save field is the only difference. Taking it out of the save gives the golden line for line over 10 days, which shows the counting changes nothing in the game. Turning it on for real needs the golden re-recorded, so it waits for the owner's OK (question 15). Every number and choice below is a proposal. Each one is a single entry in `CAS_MEN` or `CAS.count`, easy to change when the owner answers.

## 1. Men per unit type (one unit at full strength)

These are the numbers in `CAS_MEN` (rules/data.js). Ground units use the owner's two examples as the scale: infantry is a battalion, a tank unit is a company. **One air unit is read as a squadron** (question 2), counted **by its aircrew only** (question 3). The "ground crew" column is the alternative if the owner wants ground crew counted. A ship counts its ship's company.

### Ground (Army Base)

| Key | Unit | Men | Reasoning |
|---|---|---:|---|
| `inf` | Motorized Infantry | 800 | The owner's example: a motorized battalion of 3 rifle companies of about 150, a weapons and HQ company, and support. |
| `mar` | Marines | 900 | A marine infantry battalion is a little bigger than an army one (a heavier weapons company). |
| `para` | Paratroopers | 600 | An airborne battalion is lighter, with fewer vehicles and less support. |
| `spec` | Special Forces | 150 | A special forces company: 6 teams of 12 plus HQ and support. |
| `ifv` | Infantry Fighting Vehicle | 140 | A mechanized company: 14 vehicles × 3 crew (42) + 14 × 6 dismounts (84) + HQ (about 14). |
| `tank` | Main Battle Tank | 120 | The owner's example: 14 tanks × 4 crew (56; 3-crew autoloader tanks 42), plus HQ, maintenance and supply. |
| `art` | Mobile Artillery | 100 | A self-propelled battery: 6 howitzers × 5 crew (30), ammunition carriers, fire direction and HQ. |
| `mlrs` | Rocket Artillery | 80 | A rocket battery: 6 launchers × 3 crew (18), reload trucks, fire direction and HQ. |
| `sam` | Mobile SAM | 90 | A SAM battery: radar, command post, 4 to 6 launchers, power and reload crews. |
| `maa` | Mobile Anti-Air Gun | 60 | An anti-air gun battery: 6 tracked guns × 3 to 4 crew, plus supply, maintenance and HQ. |
| `jam` | Mobile Jammer | 30 | An electronic warfare detachment: 3 to 4 vehicles × 4 to 5 operators, plus support. |

### Air (Airbase; aircrew only, one unit = one squadron)

| Key | Unit | Men | Ground crew (alternative) | Reasoning |
|---|---|---:|---:|---|
| `jet` | Strike Fighter | 18 | 250 | 12 aircraft, a mix of single-seat and two-seat strike jets (about 1.5 crew each). |
| `asf` | Air Superiority Fighter | 12 | 200 | 12 single-seat fighters. |
| `heli` | Attack Helicopter | 16 | 120 | 8 two-seat gunships. |
| `bomb` | Heavy Bomber | 48 | 400 | 12 bombers × 4 crew (types in the game carry 4 or 5). |
| `stealth` | Stealth Bomber | 16 | 300 | 8 bombers × 2 crew (a stealth bomber squadron is small). |
| `mpa` | Maritime Patrol Aircraft | 54 | 200 | 6 aircraft × 9 crew (types in the game carry 7 to 11). |
| `awacs` | AWACS | 64 | 200 | 4 aircraft × 16 crew (flight crew plus radar operators). |
| `drone` | Recon UAV | 0 | 20 | Unmanned. The operators sit at a ground station (question 4). |
| `sdrone` | Strike Drone | 0 | 20 | Unmanned. |
| `swarm` | Swarm Drones | 0 | 10 | Unmanned, launched from trucks. |

### Sea (Naval Yard; the ship's company)

| Key | Unit | Men | Reasoning |
|---|---|---:|---|
| `frig` | Frigate | 180 | Modern frigates carry 145 to 210. |
| `sub` | Attack Submarine | 80 | Diesel boats carry 35 to 60, nuclear attack boats 65 to 130. The game's models mix both. |
| `crui` | Cruiser | 350 | Cruisers and large destroyers carry 300 to 400 (the biggest over 700). |
| `carr` | Aircraft Carrier | 2,000 | Ship's company only: medium carriers about 1,350, large ones about 3,000. Its aircraft are their own units and count with them. The air group's 600 to 2,500 maintainers aboard are question 5. |

### Mercenaries (Mercenary Outpost)

| Key | Unit | Men | Reasoning |
|---|---|---:|---|
| `mrif` | Contract Riflemen | 600 | A contract infantry battalion, a little smaller than a national one. |
| `mgrd` | Contract Guards | 200 | A guard company with its armoured 4x4s. |
| `mmad` | Contract Air Defence | 30 | A platoon of shoulder-launcher teams (8 teams of 3, plus leaders) with light 4x4s. |
| `mdrn` | Contract Drone Team | 30 | A drone platoon: 6 to 8 operator crews with their vans. |

### Not units, so 0 and not counted

- **Missiles** (cruise, ballistic, chemical, nuclear) in flight carry no one. **Missile Silos** and every other building are buildings, not units. **Satellites** carry no one.
- **Rebels and independent garrisons** are Motorized Infantry units, so 800 men each. They are counted together as one side, "Independents and rebels" (question 12).

### Planned, not in the game yet (already in the table, so they count once built)

| Key | Unit | Men | Reasoning |
|---|---|---:|---|
| `rcn` | Recon vehicle (Army Base I slot) | 40 | A recon platoon: 4 to 6 vehicles × 4 crew, plus scouts. |
| `mdef` | Missile Defence (Army Base V slot) | 100 | A missile defence battery: radar, command post, launchers. |
| `corv` | Corvette (Naval Yard I slot) | 90 | Corvettes carry 60 to 100. |
| `dest` | Destroyer (Naval Yard II slot) | 280 | Destroyers carry 250 to 330. |
| `ssbn` | Nuclear Submarine (Naval Yard V slot) | 140 | Ballistic missile submarines carry 130 to 155. |

The five group units approved but not built (docs/DOCTRINES.md 4) get their number when they are built. To start from: AC-130J gunship, 4 aircraft × 8 crew = 32; TOS-1A, a battery of 6 launchers × 3 crew plus reloaders = 50; Type 212A submarine, about 30; Technical, about 10 trucks × 4 = 40. The DF-21D is a missile, so 0.

## 2. How a hit becomes men

- **A hit:** men = the health the hit took ÷ the unit's full health × its men, counted straight away even if the unit survives. Example: an infantry unit (health 10, 800 men) hit for 2.5 health counts 200 men.
- **A unit destroyed:** it adds what was left of it. So whatever the mix of hits, a destroyed unit always counts its full men: hits of 2.5 + 5 + 2.5 count 200 + 400 + 200 = 800.
- **Stacks:** the rules keep one pool of wounds per unit type in a force (`a.w`), so the count uses the health the stack lost in each step. Fractions are kept exactly (a destroyed unit's hits add up to its men exactly) and rounded to whole men only when read.
- **Every kind of hit counts the same way:** battle steps, ranged fire, air strikes and dogfights, air defence, drone and missile hits, convoy raids and their escorts (all through `hurt`, rules/combat.js), nuclear blasts (`wmdShare`), gas and radiation zones (`hazHurt`), drones shot down (`droneAD`, 0 men), and paratroopers lost to air defence on a drop.

## 3. Special cases

- **Healing:** it gives nothing back. Every total only grows. A unit that heals and is hit again counts again, because those are new men wounded (question 10).
- **Merges and splits:** they move units and wounds between forces. The counters are per nation and per war, not per force, so nothing is counted or lost.
- **Upgrades that change health:** research health and newer generations are taken as less damage. Wounds stay in the unit's base health (`hurt`, rules/combat.js), so a full unit is always its men, upgraded or not. The test checks this: infantry health 10 → 16 still counts 800 when destroyed. Old-save conversions (Interceptor to Air Superiority Fighter, Anti-Tank to Infantry) are not losses and are not counted.
- **Losses that are not hits.** Each has its own switch in `CAS.count`; on = the suggested answer:
  - `attrition`: 4% a day out of supply (question 6);
  - `surrender`: an encircled force that surrenders (question 7);
  - `collapse`: a fallen nation's last forces (question 8);
  - `ground`: an air wing destroyed on the ground when its base is captured (question 9);
  - `nobase`: an air wing lost with nowhere to land (question 9).
- **Not counted, because nobody is lost:** rebels laying down arms, forces standing down or sent home at peace, a mercenary leaving unpaid, the computer clearing troops idle at sea for 72 hours, and old-save stand-downs.
- **Civilian losses** (city bombardment, chemical and nuclear strikes): **not counted, and not built.** Question 11 proposes a separate civilian count.

## 4. Who counts against whom

- **Per nation:** every loss of every cause. Today, yesterday, since the game began, and the total by kind of fire (battle, ranged, air, ad, strike, missile, zone, convoy, drop, attrition, surrender, collapse, ground, nobase).
- **Per war:** one record per war between two nations, from the hour it began (the war relation's start). It holds each side's losses **to the other side**: today, yesterday and since the war began. A war that ends and starts again is a new record, with its own start.
- **Coalition wars:** the sum of the pair wars going on between the members of the two sides (`mcasSides`), so "Coalition A 12,480 / Coalition B 9,310" works too.
- **Hit by several nations at once** (a battle with allies): the men are split by each nation's share of the fire, the same shares the XP already uses (`hitBy`).
- **No enemy:** attrition, or a gas zone still burning after its war ended. The loss counts in the nation's total but in no war.
- **Independents and rebels** are one side (owner -1). Their wars with each nation are kept like any other war.
- **Per day:** the game day (24 game hours). Each counter keeps today and yesterday, so the morning paper can print "yesterday" at the day change.

## 5. What is built

- `rules/data.js`: `CAS_MEN` (the table above) and `CAS = {on:false, count:{attrition, surrender, collapse, ground, nobase}}`.
- `rules/casualties.js` (new, loaded before rules/combat.js):
  - the counting (`mcasStep`, `mcasGone`, `mcasNote`);
  - the record `S.mcas = {v, nat, war}`;
  - the pure readers `mcasNation`, `mcasAll`, `mcasWars` and `mcasSides`, also named in `IM.api`.
- **Hooks:** `hurt` (rules/combat.js); `wmdShare`, `hazHurt`, `droneAD`, the drop, and the wing losses (rules/air.js); the wings lost on the ground (rules/economy.js); attrition and surrender (rules/movement.js); a nation's fall (rules/state.js). Each hook is one line behind `CAS.on`.
- **Pure bookkeeping.** Nothing in the rules reads the record. It draws no dice. It reads relations straight from `S.rel`, without making entries (`rel()` and `atWar()` would add a missing pair). It never calls `blocs()`, which writes the coalition register.
- **Old saves** load. A save without the record starts at 0. A save with one keeps its totals.
- **Test hook** (test build only, stripped from the public build): `window.__im.cas` gives `on` (read and set), `nation(n)`, `all()`, `wars(a, b)`, `sides(A, B)`, `raw` and `MEN`. No screen.
- **Test:** `node .test/casualties.js [--browser]`.

### The golden

- Switch off (as committed): `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints **GOLDEN same**.
- Switch on: every day's hash differs **only because the save now holds `S.mcas`**. Day 1 becomes `36d83628020956ec` instead of `24120a02b9340abe`, day 10 `2433e3e55ec06646` instead of `1e424cd1633d42bc`.
- With `mcas` taken out of the saved JSON, all 10 lines (hash, dice state `rs`, forces, log) match tools/golden-12345.txt exactly, in the browser. In Node, the same game played with the counting on and off has the same save, without the record, at every one of the 240 hours.

## 6. Example: the golden game after 10 days (seed 12345, classic world)

| Side | Since the start | Day 10 | Kinds |
|---|---:|---:|---|
| Independents and rebels | 119,929 | 16,892 | battle |
| Germany | 19,919 | 282 | battle 19,915, attrition 4 |
| India | 18,498 | 1,235 | battle |
| Russia | 18,211 | 1,529 | battle |
| Turkey | 13,101 | 0 | battle |

The bloodiest wars (each side's losses to the other since the war began):

| War | Started | Losses |
|---|---|---|
| Germany vs independents | day 3 | Germany 19,915 / independents 18,351 |
| Russia vs independents | day 2 | Russia 18,211 / independents 15,476 |
| India vs independents | day 1 | India 18,498 / independents 8,827 |

In this seed the computer only fights independent land in the first 10 days, so every war has the independents as one side.

## 7. Questions for the owner (my suggestion in brackets)

1. **The men per unit type** in section 1: OK, or change any? [OK as proposed; each is one number in `CAS_MEN`.]
2. **What one air unit stands for.** [A squadron: 12 fighters, 8 helicopters, 12 heavy bombers, 4 AWACS. Air losses then read in tens of men, next to battalions in hundreds.]
3. **Ground crew for aircraft.** [Not counted: aircrew only. Ground crew are not aboard when an aircraft is hit, and no rule hurts people at an airbase. The alternative numbers are in the table.]
4. **Drones.** [0: no one is aboard. Their operators stay at the ground station.]
5. **The carrier.** [Its ship's company only, 2,000. The aircraft count with their own units; the air group's maintainers aboard are left out, as in question 3.]
6. **Out-of-supply attrition.** [Counted in the nation's total, but in no war, since no enemy fired. It is 4 men in Germany's 19,919 in the example.]
7. **An encircled force that surrenders.** [Counted, as prisoners, against the enemy forces standing there. Armies count killed, wounded, missing and captured as casualties.]
8. **A nation that falls,** whose last forces disappear. [Counted as surrendered, against the nation that took its last city.]
9. **Aircraft lost without a hit:** destroyed on the ground when their base is taken, or lost with nowhere to land. [Both counted: the first against the captor, the second in no war.]
10. **A healed unit hit again counts again,** so over a long war a unit's men can be counted more than once (the replacements). [Yes. Each hit is new men wounded. Capping each unit at its men would need per-unit records the stacks do not have.]
11. **Civilian losses** (bombardment, chemical, nuclear). [Count them **separately**, never added to the military totals: a second line "civilians", from the people each city loses (the rules already lower a city's population, `S.pop`). Build it with the newspaper (Step 3).]
12. **Rebels and independent garrisons as one side.** [One side, "Independents and rebels", is enough until the newspaper; the newspaper can name a rising by its city.]
13. **Recruiting costs "10k manpower" for an infantry unit that counts 800 men.** Align the two? [Keep them separate: manpower is an economy pool, not head-count.]
14. **Mercenaries** count in the hiring nation's total. [Yes. The newspaper may show "contractors" apart later.]
15. **Turning the counting on** adds a field to the save, so the golden must be re-recorded. [Yes, but with the newspaper (Step 3), so the golden is re-recorded once for both.]

## 8. When the owner answers

- A number changes only `CAS_MEN`. A case changes only `CAS.count`. Then run `node .test/casualties.js`.
- Turning the counting on means setting `CAS.on` to true, re-recording tools/golden-12345.txt (with the owner's OK), and adding the decisions to docs/DECISIONS.md section 10 (Combat). The `CAS-1` ... entries follow that file's form: the decision, where it lives, and the owner's words with the date.
