# Research redesign: the plan

The design for the new research tree, built from the owner's notes in `docs/RESEARCH-REFERENCE.md` (structure and feel of Conflict of Nations' research screen; every name, icon and picture here is our own).

**Status: built in the developer build** (branch `research-redesign`), everything except section 12.2 to 12.7 (new units, new weapons, officers, new elite units), which wait for the owner. The tree itself is data in `rules/data.js` (`RCATS`, `R_LINES`, `R_SPECIAL`, built into `RNODES`); sections 4 and 6 of this file are written from it by `node tools/research-proto.js --write`, so the tables always match the game. The tool also checks the tree (see section 6.3). What the build changed from this plan is listed in section 13.

Contents: 1 what changes, 2 how the tree works, 3 categories, 4 the tree, 5 prices and times, 6 balance, 7 old saves, 8 computer players, 9 the screen, 10 build plan, 11 later, 12 NEEDS OWNER APPROVAL, 13 as built, 14 unit looks by research level (plan).

## 1. What changes, in short

- Research is organised **by unit**. Every unit type has its own column ("line"): the unit's unlock at the top, upgrades below it, a second generation further down. Today's 38 projects in 9 branches become 170 nodes (289 research steps) in 10 categories.
- Every node sits on a **day**. It cannot be started before that day. Unit unlocks open between day 1 and day 14; second generations between day 9 and day 18 (the Recon UAV's later models from day 5); the last steps on day 30.
- **Unit Marks I to IV move into the tree.** Each unit line gets two levelled nodes, Firepower and Protection, three levels each, worth exactly what Marks II, III and IV are worth today. The separate engineering slot goes away; the two research slots do all the work.
- **Generations** are new: Generation 2 (and 3 for infantry and tanks) upgrades every unit of that type you field, mostly in health, and gives the unit a new picture.
- A node only ever needs another node **in its own unit line**, or in the missile line. The one exception is the Stealth Bomber, which already needs two lines today.
- Prices are set so that a typical nation finishes about two thirds of one line by day 30 on top of four unit unlocks, and nobody gets near the whole tree (12 to 15% of it by day 60).
- Old saves lose nothing: every researched project and every Mark converts to the node or level that gives the same bonus or more.
- No new unit types and no new weapons are in this plan. Those are listed in section 12 for the owner to decide.

## 2. How the tree works

### 2.1 Node types

| Type | Where it sits | What it does | Picture in the diamond |
|---|---|---|---|
| **Unlock** | top of the column, on the unit's first day | lets you build the unit. Units known from day one (Motorized Infantry, Anti-Tank Infantry, Main Battle Tank, Mobile Artillery, Mobile SAM, Frigate, Cruiser, Attack Submarine) show it already researched, marked "standard issue" | the unit's picture |
| **Upgrade** | between the unlock and the generations | one named improvement with a simple white icon: damage, health, speed, vision, range, terrain handling, air-transportable, carrier operations, cheaper or faster to build, more missiles. Some have 2 or 3 levels | white icon |
| **Levels** (Firepower, Protection) | two per unit line | three levels each: attack (or defense) +12%, +25%, +40% in all. These are the old Marks | white damage / health icon, number badge |
| **Generation** | lower down, day 9 to 22 | the same unit, a newer model: better base stats (mostly health), a new picture `u-<unit>-<generation>` | the new picture (the current one until art exists) |

Upgrades apply to every unit of that type, those already fielded and those built later, exactly as research and Marks do today. A unit's build price and upkeep do not change with its generation.

### 2.2 Levels

A node with levels is one diamond with a number badge (the number of levels). Each level is researched separately, has its own price, its own research time and its own day. The diamond sits on the row of its first level; the detail card lists every level.

### 2.3 Days

`day = 1 + floor(hours played / 24)`, the same day the top bar shows. A node (or a level) can be started when the game has reached its day. Days never lock anything again: what you have, you keep.

### 2.4 Prerequisites

Inside a unit line the rule is one sentence: **a node needs the spine node above it.** The spine is Unlock, then Generation 2, then Generation 3.

- Upgrades and levels dated before Generation 2 need only the unlock.
- Upgrades dated after Generation 2 need Generation 2.
- Level 3 of Firepower and Protection needs Generation 2 (where the line has one).
- Generation 3 needs Generation 2. Level 2 needs level 1.

Nothing needs a node from another unit line, with two exceptions that exist today:

- **The missile line** (category Strategic Weapons): Ballistic Missiles and Reconnaissance Satellites need Cruise Missiles; the Anti-Missile Shield needs Ballistic Missiles.
- **The Stealth Bomber** needs the Heavy Bomber's Strategic Bomber Upgrade and the Strike Fighter's Stealth Airframes (today: `bomb2` and `air3`).

**Sideways lines.** The screen also draws a dashed line from a unit to a related one that came out of it: Motorized Infantry to Special Forces, Mobile Artillery to Rocket Artillery, Recon UAV to Strike Drone, Cruiser to Aircraft Carrier. A dashed line is a family tie only; it is **not** a requirement. The two real cross-line requirements of the Stealth Bomber are drawn solid.

### 2.5 Slots

Two slots, both at full speed, as today. A project is paid for when it starts. A project whose prerequisite is still running in the other slot waits for it (today's rule). The Precision doctrine still makes research 15% faster. The engineering slot (`N.eng`) is retired.

### 2.6 How the numbers stack

`stat = (base + every flat bonus from upgrades and generations) x (1 + Firepower or Protection %) x doctrine`

This is the order the rules use today (`st()` in `rules/state.js`: base plus research, times the Mark, times the doctrine), which is why old saves convert exactly.

## 3. Categories

Ten categories, each a wide banner with a diamond icon, the name, a one-line role and a picture behind it.

| # | Our category | Role line | Unit lines (first day) | Conflict of Nations category it stands for |
|---|---|---|---|---|
| 1 | **Infantry Corps** | Takes ground and holds it | Motorized Infantry (1), Anti-Tank Infantry (1), Special Forces (4, elite) | Infantry |
| 2 | **Armoured Forces** | Breaks the line and carries the infantry forward | Infantry Fighting Vehicle (1), Main Battle Tank (1) | Armored |
| 3 | **Artillery & Air Defence** | Long reach on the ground, a roof over the army | Mobile Artillery (1), Mobile SAM (1), Mobile Jammer (3), Rocket Artillery (5) | Support |
| 4 | **Air Assault** | Short reach from the air: gunships and airborne troops | Attack Helicopter (1), Paratroopers (3, elite) | Helicopters (and the airmobile infantry) |
| 5 | **Tactical Air** | Fighters and strike jets, medium reach | Strike Fighter (1), Air Superiority Fighter (1, elite) | Fighters |
| 6 | **Unmanned Systems** | Cheap eyes and expendable strikes | Recon UAV (1), Swarm Drones (4), Strike Drone (6) | the UAV line of Fighters; our drones deserve their own page |
| 7 | **Strategic Air** | Bombers and the big sensors, long reach | Maritime Patrol Aircraft (2), AWACS (5), Heavy Bomber (6), Stealth Bomber (14, elite) | Heavies |
| 8 | **Navy** | Sea control, convoys and the silent service | Frigate (1), Cruiser (1), Attack Submarine (1), Aircraft Carrier (7) | Naval and Submarines |
| 9 | **Strategic Weapons** | Missiles, the shield against them, eyes in orbit | Cruise Missile (1), Reconnaissance Satellites (5), Ballistic Missile (6), Anti-Missile Shield (9) | Missiles |
| 10 | **Command & Logistics** | Advantages for every force you field | Motorized Supply (1), Combat Engineers (2), Amphibious Doctrine (3), Field Hospitals (4), each with a second level (days 10 to 13); shown in two columns, Logistics and Operations | none (ours today: the Logistics branch) |

Notes on the mapping:

- **Submarines** stay inside Navy while we have a single submarine. If the ballistic-missile submarine is approved (section 12), Submarines becomes its own category with two or three columns.
- **Officers, Seasons, Loadout** are not built: see section 11.
- **Elite badge** (a star between two wings, our own drawing): Special Forces, Paratroopers, Air Superiority Fighter, Stealth Bomber. These are the units our own descriptions already call elite or that sit at the top of their family. The badge is a mark on the unlock diamond and on the unit's column header; it changes no rule.
- All 25 unit types of `rules/data.js UNITS` have a line. Missiles (`MISSILES`) and satellites are in Strategic Weapons.

## 4. The tree

Each category starts with its day grid (what the screen shows: one column per line, one row per day that holds a node), then one table per line with every step. "Levels" rows are Firepower and Protection. Prices: money, materials (mat), iron, electronics (elec), rare materials (rare).

<!-- TREE:BEGIN (written by tools/research-proto.js --write) -->

### Infantry Corps

*Takes ground and holds it.* Banner picture: `rbs-inf` (a wide scene made with tools/gen-art.py).

| Day | Motorized Infantry | Special Forces (elite) | Marines |
|---|---|---|---|
| 1 | (standard); Ceramic Body Armour |  |  |
| 3 | Firepower 1 |  | UNLOCK |
| 4 | Protection 1 | UNLOCK | Ceramic Body Armour |
| 5 | Infantry Kit 1 |  | Firepower 1 |
| 6 | Rough-Ground Drills 1 | Firepower 1 | Protection 1 |
| 7 |  | Protection 1; Mountain & Arctic Training 1 |  |
| 8 |  | Night Optics | Assault Kit 1 |
| 9 | GEN 2 |  |  |
| 10 | Firepower 2 | Air-Transportable |  |
| 11 | Protection 2 |  |  |
| 12 | Rough-Ground Drills 2 |  | Firepower 2; GEN 2 |
| 13 |  | Firepower 2; Mountain & Arctic Training 2 | Protection 2; Assault Kit 2 |
| 14 | Infantry Kit 2 | Protection 2 |  |
| 16 | Firepower 3 | GEN 2 |  |
| 17 | Protection 3; GEN 3 |  |  |
| 18 |  |  | Firepower 3 |
| 19 |  | Firepower 3 | Protection 3 |
| 20 |  | Protection 3 |  |

**Motorized Infantry**: 13 steps, 207000 rare materials, $878M, 45 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Motorized Infantry (`u_inf`) | Unlock | standard issue: known from day one | free | - |
| 1 | Ceramic Body Armour (`inf_armor`) | Upgrade | defense +1 | $40M, 20000 mat, 13000 rare | 3 |
| 3 | Firepower 1/3 (`inf_fp`) | Levels | attack +12% in all | $40M, 12000 mat, 3000 rare | 2 |
| 4 | Protection 1/3 (`inf_pr`) | Levels | defense +12% in all | $40M, 12000 mat, 3000 rare | 2 |
| 5 | Infantry Kit 1/2 (`inf_kit`) | Upgrade | health +2 | $40M, 20000 mat, 13000 rare | 3 |
| 6 | Rough-Ground Drills 1/2 (`inf_terr`) | Upgrade | half the speed penalty in forest and hills | $40M, 20000 mat, 13000 rare | 3 |
| 9 | Mechanized Infantry (`inf_g2`), picture `u-inf-2` | Generation | attack +2, speed +1, health +2 | $115M, 50000 mat, 36000 rare | 6 |
| 10 | Firepower 2/3 (`inf_fp`) | Levels | attack +25% in all | $60M, 18000 mat, 5000 rare | 2 |
| 11 | Protection 2/3 (`inf_pr`) | Levels | defense +25% in all | $60M, 18000 mat, 5000 rare | 2 |
| 12 | Rough-Ground Drills 2/2 (`inf_terr`) | Upgrade | and in mountains and jungle. Needs generation 2 | $55M, 30000 mat, 19000 rare | 4 |
| 14 | Infantry Kit 2/2 (`inf_kit`) | Upgrade | light anti-tank and anti-air missiles: damage to armor 0.5x to 0.7x, to aircraft 0.2x to 0.35x. Needs generation 2 | $55M, 30000 mat, 19000 rare | 4 |
| 16 | Firepower 3/3 (`inf_fp`) | Levels | attack +40% in all. Needs generation 2 | $80M, 24000 mat, 8000 rare | 3 |
| 17 | Protection 3/3 (`inf_pr`) | Levels | defense +40% in all. Needs generation 2 | $80M, 24000 mat, 8000 rare | 3 |
| 17 | Assault Infantry (`inf_g3`), picture `u-inf-3` | Generation | attack +1, defense +1, health +2, and trains 15% faster. Needs Mechanized Infantry | $173M, 80000 mat, 62000 rare | 8 |

**Special Forces** (elite badge): 12 steps, 166000 rare materials, $1215M, 37 research days in all. Family line (dashed, no requirement) from the Motorized Infantry.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 4 | Special Forces (`u_spec`) | Unlock | unlocks the Special Forces | $75M, 20000 mat, 25000 rare | 4 |
| 6 | Firepower 1/3 (`spec_fp`) | Levels | attack +12% in all. Needs Special Forces | $80M, 17000 mat, 2000 elec, 3000 rare | 2 |
| 7 | Protection 1/3 (`spec_pr`) | Levels | defense +12% in all. Needs Special Forces | $80M, 17000 mat, 2000 elec, 3000 rare | 2 |
| 7 | Mountain & Arctic Training 1/2 (`spec_terr`) | Upgrade | rough-terrain attack bonus 40% to 50%. Needs Special Forces | $55M, 20000 mat, 15000 rare | 3 |
| 8 | Night Optics (`spec_eye`) | Upgrade | sees 50% farther. Needs Special Forces | $55M, 20000 mat, 15000 rare | 3 |
| 10 | Air-Transportable (`spec_airlift`) | Upgrade | can be air-dropped from an airbase province, up to 6 hexes. Needs Special Forces | $55M, 20000 mat, 15000 rare | 3 |
| 13 | Firepower 2/3 (`spec_fp`) | Levels | attack +25% in all | $120M, 26000 mat, 2000 elec, 5000 rare | 2 |
| 13 | Mountain & Arctic Training 2/2 (`spec_terr`) | Upgrade | to 60% | $85M, 30000 mat, 21000 rare | 4 |
| 14 | Protection 2/3 (`spec_pr`) | Levels | defense +25% in all | $120M, 26000 mat, 2000 elec, 5000 rare | 2 |
| 16 | Tier-One Operators (`spec_g2`), picture `u-spec-2` | Generation | attack +2, defense +1, health +2. Needs Special Forces | $170M, 50000 mat, 4000 elec, 43000 rare | 6 |
| 19 | Firepower 3/3 (`spec_fp`) | Levels | attack +40% in all. Needs generation 2 | $160M, 34000 mat, 3000 elec, 8000 rare | 3 |
| 20 | Protection 3/3 (`spec_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $160M, 34000 mat, 3000 elec, 8000 rare | 3 |

**Marines**: 11 steps, 140000 rare materials, $842M, 33 research days in all. Family line (dashed, no requirement) from the Motorized Infantry.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 3 | Marines (`u_mar`) | Unlock | unlocks the Marines | $61M, 20000 mat, 21000 rare | 3 |
| 4 | Ceramic Body Armour (`mar_armor`) | Upgrade | defense +1. Needs Marines | $45M, 20000 mat, 14000 rare | 3 |
| 5 | Firepower 1/3 (`mar_fp`) | Levels | attack +12% in all. Needs Marines | $54M, 15000 mat, 2000 iron, 3000 rare | 2 |
| 6 | Protection 1/3 (`mar_pr`) | Levels | defense +12% in all. Needs Marines | $54M, 15000 mat, 2000 iron, 3000 rare | 2 |
| 8 | Assault Kit 1/2 (`mar_kit`) | Upgrade | attack +1. Needs Marines | $45M, 20000 mat, 14000 rare | 3 |
| 12 | Firepower 2/3 (`mar_fp`) | Levels | attack +25% in all | $82M, 23000 mat, 3000 iron, 5000 rare | 2 |
| 12 | Amphibious Assault Battalion (`mar_g2`), picture `u-mar-2` | Generation | attack +1, defense +1, health +2. Needs Marines | $135M, 50000 mat, 4000 iron, 39000 rare | 6 |
| 13 | Protection 2/3 (`mar_pr`) | Levels | defense +25% in all | $82M, 23000 mat, 3000 iron, 5000 rare | 2 |
| 13 | Assault Kit 2/2 (`mar_kit`) | Upgrade | health +2. Needs generation 2 | $66M, 30000 mat, 20000 rare | 4 |
| 18 | Firepower 3/3 (`mar_fp`) | Levels | attack +40% in all. Needs generation 2 | $109M, 30000 mat, 4000 iron, 8000 rare | 3 |
| 19 | Protection 3/3 (`mar_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $109M, 30000 mat, 4000 iron, 8000 rare | 3 |

### Armoured Forces

*Breaks the line and carries the infantry forward.* Banner picture: `rbs-arm` (a wide scene made with tools/gen-art.py).

| Day | Infantry Fighting Vehicle | Main Battle Tank |
|---|---|---|
| 1 | UNLOCK | (standard); Composite Armour |
| 3 | Firepower 1 | Firepower 1 |
| 4 | Protection 1 | Protection 1 |
| 5 | 30 mm Autocannon |  |
| 7 |  | Smoothbore Main Gun |
| 8 | Uprated Powerpack |  |
| 9 |  | Wide Tracks |
| 10 | Firepower 2; Amphibious Kit | Firepower 2 |
| 11 | Protection 2 | Protection 2; Turbine Engines |
| 13 | GEN 2 |  |
| 14 |  | GEN 2 |
| 16 | Firepower 3 |  |
| 17 | Protection 3 | Firepower 3 |
| 18 |  | Protection 3 |
| 22 |  | GEN 3 |

**Infantry Fighting Vehicle**: 11 steps, 132000 rare materials, $781M, 32 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Infantry Fighting Vehicle (`u_ifv`) | Unlock | unlocks the Infantry Fighting Vehicle | $59M, 20000 mat, 20000 rare | 3 |
| 3 | Firepower 1/3 (`ifv_fp`) | Levels | attack +12% in all. Needs Infantry Fighting Vehicle | $51M, 16000 mat, 7000 iron, 3000 rare | 2 |
| 4 | Protection 1/3 (`ifv_pr`) | Levels | defense +12% in all. Needs Infantry Fighting Vehicle | $51M, 16000 mat, 7000 iron, 3000 rare | 2 |
| 5 | 30 mm Autocannon (`ifv_gun`) | Upgrade | attack +2. Needs Infantry Fighting Vehicle | $44M, 20000 mat, 14000 rare | 3 |
| 8 | Uprated Powerpack (`ifv_spd`) | Upgrade | speed +1. Needs Infantry Fighting Vehicle | $44M, 20000 mat, 14000 rare | 3 |
| 10 | Firepower 2/3 (`ifv_fp`) | Levels | attack +25% in all | $77M, 24000 mat, 11000 iron, 5000 rare | 2 |
| 10 | Amphibious Kit (`ifv_terr`) | Upgrade | no penalty for attacking across a river. Needs Infantry Fighting Vehicle | $44M, 20000 mat, 14000 rare | 3 |
| 11 | Protection 2/3 (`ifv_pr`) | Levels | defense +25% in all | $77M, 24000 mat, 11000 iron, 5000 rare | 2 |
| 13 | Heavy IFV (`ifv_g2`), picture `u-ifv-2` | Generation | attack +1, defense +1, health +3. Needs Infantry Fighting Vehicle | $130M, 50000 mat, 14000 iron, 38000 rare | 6 |
| 16 | Firepower 3/3 (`ifv_fp`) | Levels | attack +40% in all. Needs generation 2 | $102M, 32000 mat, 14000 iron, 8000 rare | 3 |
| 17 | Protection 3/3 (`ifv_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $102M, 32000 mat, 14000 iron, 8000 rare | 3 |

**Main Battle Tank**: 12 steps, 196000 rare materials, $1142M, 40 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Main Battle Tank (`u_tank`) | Unlock | standard issue: known from day one | free | - |
| 1 | Composite Armour (`tank_armor`) | Upgrade | defense +2 | $49M, 20000 mat, 14000 rare | 3 |
| 3 | Firepower 1/3 (`tank_fp`) | Levels | attack +12% in all | $64M, 17000 mat, 11000 iron, 3000 rare | 2 |
| 4 | Protection 1/3 (`tank_pr`) | Levels | defense +12% in all | $64M, 17000 mat, 11000 iron, 3000 rare | 2 |
| 7 | Smoothbore Main Gun (`tank_gun`) | Upgrade | attack +3 | $49M, 20000 mat, 14000 rare | 3 |
| 9 | Wide Tracks (`tank_terr`) | Upgrade | half the speed penalty on rough ground | $49M, 20000 mat, 14000 rare | 3 |
| 10 | Firepower 2/3 (`tank_fp`) | Levels | attack +25% in all | $96M, 26000 mat, 17000 iron, 5000 rare | 2 |
| 11 | Protection 2/3 (`tank_pr`) | Levels | defense +25% in all | $96M, 26000 mat, 17000 iron, 5000 rare | 2 |
| 11 | Turbine Engines (`tank_eng`) | Upgrade | speed +1, attack +1 | $49M, 20000 mat, 14000 rare | 3 |
| 14 | Third-Generation MBT (`tank_g2`), picture `u-tank-2` | Generation | defense +1, health +4 | $148M, 50000 mat, 22000 iron, 40000 rare | 6 |
| 17 | Firepower 3/3 (`tank_fp`) | Levels | attack +40% in all. Needs generation 2 | $128M, 34000 mat, 22000 iron, 8000 rare | 3 |
| 18 | Protection 3/3 (`tank_pr`) | Levels | defense +40% in all. Needs generation 2 | $128M, 34000 mat, 22000 iron, 8000 rare | 3 |
| 22 | Next-Generation MBT (`tank_g3`), picture `u-tank-3` | Generation | attack +2, defense +1, health +3, and trains 15% faster. Needs Third-Generation MBT | $222M, 80000 mat, 22000 iron, 68000 rare | 8 |

### Artillery & Air Defence

*Long reach on the ground, a roof over the army.* Banner picture: `rbs-sup` (a wide scene made with tools/gen-art.py).

| Day | Mobile Artillery | Rocket Artillery | Mobile SAM | Mobile Anti-Air Gun | Mobile Jammer |
|---|---|---|---|---|---|
| 1 | (standard); Counter-Battery Radar |  | (standard) | (standard) |  |
| 3 | Firepower 1 |  | Firepower 1 | Firepower 1; Radar Fire Control 1 | UNLOCK |
| 4 | Protection 1 |  | Protection 1; Improved Seekers 1 | Protection 1 |  |
| 5 |  | UNLOCK |  |  | Firepower 1 |
| 6 |  |  |  |  | Protection 1 |
| 7 |  | Firepower 1 | Shoot-and-Scoot |  | Wideband Jamming 1 |
| 8 | Extended-Range Shells | Protection 1 |  | Radar Fire Control 2 |  |
| 9 |  | Rapid Reload |  |  |  |
| 10 | Firepower 2 |  | Firepower 2; Improved Seekers 2 | Firepower 2; GEN 2 |  |
| 11 | Protection 2 |  | Protection 2 | Protection 2 |  |
| 12 |  | Extended-Range Rockets |  |  | Firepower 2 |
| 13 | Guided Shells |  | GEN 2 |  | Protection 2; Wideband Jamming 2 |
| 14 |  | Firepower 2 |  |  |  |
| 15 | GEN 2 | Protection 2 |  |  |  |
| 16 |  | GEN 2 | Firepower 3 | Firepower 3 | GEN 2 |
| 17 |  |  | Protection 3 | Protection 3 |  |
| 18 | Firepower 3 |  |  |  |  |
| 19 | Protection 3 |  |  |  | Firepower 3 |
| 20 |  | Firepower 3 |  |  | Protection 3 |
| 21 |  | Protection 3 |  |  |  |

**Mobile Artillery**: 10 steps, 113000 rare materials, $798M, 29 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Mobile Artillery (`u_art`) | Unlock | standard issue: known from day one | free | - |
| 1 | Counter-Battery Radar (`art_radar`) | Upgrade | attack +2 | $47M, 20000 mat, 14000 rare | 3 |
| 3 | Firepower 1/3 (`art_fp`) | Levels | attack +12% in all | $58M, 16000 mat, 7000 iron, 3000 rare | 2 |
| 4 | Protection 1/3 (`art_pr`) | Levels | defense +12% in all | $58M, 16000 mat, 7000 iron, 3000 rare | 2 |
| 8 | Extended-Range Shells (`art_shell`) | Upgrade | attack +3, defense +2 | $47M, 20000 mat, 14000 rare | 3 |
| 10 | Firepower 2/3 (`art_fp`) | Levels | attack +25% in all | $86M, 24000 mat, 11000 iron, 5000 rare | 2 |
| 11 | Protection 2/3 (`art_pr`) | Levels | defense +25% in all | $86M, 24000 mat, 11000 iron, 5000 rare | 2 |
| 13 | Guided Shells (`art_guided`) | Upgrade | attack +2, speed +0.5 | $47M, 20000 mat, 14000 rare | 3 |
| 15 | Long-Barrel Howitzer (`art_g2`), picture `u-art-2` | Generation | attack +1, health +3 | $139M, 50000 mat, 14000 iron, 39000 rare | 6 |
| 18 | Firepower 3/3 (`art_fp`) | Levels | attack +40% in all. Needs generation 2 | $115M, 32000 mat, 14000 iron, 8000 rare | 3 |
| 19 | Protection 3/3 (`art_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $115M, 32000 mat, 14000 iron, 8000 rare | 3 |

**Rocket Artillery**: 10 steps, 130000 rare materials, $1111M, 30 research days in all. Family line (dashed, no requirement) from the Mobile Artillery.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 5 | Rocket Artillery (`u_mlrs`) | Unlock | unlocks the Rocket Artillery | $77M, 20000 mat, 25000 rare | 4 |
| 7 | Firepower 1/3 (`mlrs_fp`) | Levels | attack +12% in all. Needs Rocket Artillery | $83M, 17000 mat, 10000 iron, 2000 elec, 3000 rare | 2 |
| 8 | Protection 1/3 (`mlrs_pr`) | Levels | defense +12% in all. Needs Rocket Artillery | $83M, 17000 mat, 10000 iron, 2000 elec, 3000 rare | 2 |
| 9 | Rapid Reload (`mlrs_reload`) | Upgrade | attack +2. Needs Rocket Artillery | $56M, 20000 mat, 15000 rare | 3 |
| 12 | Extended-Range Rockets (`mlrs_rng`) | Upgrade | range 150 to 200 km. Needs Rocket Artillery | $56M, 20000 mat, 15000 rare | 3 |
| 14 | Firepower 2/3 (`mlrs_fp`) | Levels | attack +25% in all | $125M, 26000 mat, 15000 iron, 4000 elec, 5000 rare | 2 |
| 15 | Protection 2/3 (`mlrs_pr`) | Levels | defense +25% in all | $125M, 26000 mat, 15000 iron, 4000 elec, 5000 rare | 2 |
| 16 | Guided Rocket System (`mlrs_g2`), picture `u-mlrs-2` | Generation | attack +2, health +2, damage to armor 0.9x to 1.2x. Needs Rocket Artillery | $174M, 50000 mat, 20000 iron, 6000 elec, 43000 rare | 6 |
| 20 | Firepower 3/3 (`mlrs_fp`) | Levels | attack +40% in all. Needs generation 2 | $166M, 34000 mat, 20000 iron, 5000 elec, 8000 rare | 3 |
| 21 | Protection 3/3 (`mlrs_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $166M, 34000 mat, 20000 iron, 5000 elec, 8000 rare | 3 |

**Mobile SAM**: 10 steps, 121000 rare materials, $971M, 30 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Mobile SAM (`u_sam`) | Unlock | standard issue: known from day one | free | - |
| 3 | Firepower 1/3 (`sam_fp`) | Levels | attack +12% in all | $70M, 18000 mat, 3000 iron, 6000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`sam_pr`) | Levels | defense +12% in all | $70M, 18000 mat, 3000 iron, 6000 elec, 3000 rare | 2 |
| 4 | Improved Seekers 1/2 (`sam_seek`) | Upgrade | attack +1 | $51M, 20000 mat, 14000 rare | 3 |
| 7 | Shoot-and-Scoot (`sam_spd`) | Upgrade | speed +0.5, defense +1 | $51M, 20000 mat, 14000 rare | 3 |
| 10 | Firepower 2/3 (`sam_fp`) | Levels | attack +25% in all | $106M, 27000 mat, 5000 iron, 8000 elec, 5000 rare | 2 |
| 10 | Improved Seekers 2/2 (`sam_seek`) | Upgrade | attack +1 more | $78M, 30000 mat, 20000 rare | 4 |
| 11 | Protection 2/3 (`sam_pr`) | Levels | defense +25% in all | $106M, 27000 mat, 5000 iron, 8000 elec, 5000 rare | 2 |
| 13 | Long-Range SAM (`sam_g2`), picture `u-sam-2` | Generation | attack +2, health +2, covers neighbouring provinces at full strength | $157M, 50000 mat, 6000 iron, 14000 elec, 41000 rare | 6 |
| 16 | Firepower 3/3 (`sam_fp`) | Levels | attack +40% in all. Needs generation 2 | $141M, 36000 mat, 6000 iron, 11000 elec, 8000 rare | 3 |
| 17 | Protection 3/3 (`sam_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $141M, 36000 mat, 6000 iron, 11000 elec, 8000 rare | 3 |

**Mobile Anti-Air Gun**: 9 steps, 101000 rare materials, $588M, 27 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Mobile Anti-Air Gun (`u_maa`) | Unlock | standard issue: known from day one | free | - |
| 3 | Firepower 1/3 (`maa_fp`) | Levels | attack +12% in all | $42M, 16000 mat, 4000 iron, 2000 elec, 3000 rare | 2 |
| 3 | Radar Fire Control 1/2 (`maa_radar`) | Upgrade | attack +1 | $41M, 20000 mat, 13000 rare | 3 |
| 4 | Protection 1/3 (`maa_pr`) | Levels | defense +12% in all | $42M, 16000 mat, 4000 iron, 2000 elec, 3000 rare | 2 |
| 8 | Radar Fire Control 2/2 (`maa_radar`) | Upgrade | attack +1 more | $56M, 30000 mat, 19000 rare | 4 |
| 10 | Firepower 2/3 (`maa_fp`) | Levels | attack +25% in all | $62M, 24000 mat, 6000 iron, 4000 elec, 5000 rare | 2 |
| 10 | Gun-Missile System (`maa_g2`), picture `u-maa-2` | Generation | attack +2, health +2, downs 25% more drones over its province | $117M, 50000 mat, 8000 iron, 6000 elec, 37000 rare | 6 |
| 11 | Protection 2/3 (`maa_pr`) | Levels | defense +25% in all | $62M, 24000 mat, 6000 iron, 4000 elec, 5000 rare | 2 |
| 16 | Firepower 3/3 (`maa_fp`) | Levels | attack +40% in all. Needs generation 2 | $83M, 32000 mat, 8000 iron, 5000 elec, 8000 rare | 3 |
| 17 | Protection 3/3 (`maa_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $83M, 32000 mat, 8000 iron, 5000 elec, 8000 rare | 3 |

**Mobile Jammer**: 10 steps, 126000 rare materials, $797M, 30 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 3 | Mobile Jammer (`u_jam`) | Unlock | unlocks the Mobile Jammer | $61M, 20000 mat, 21000 rare | 3 |
| 5 | Firepower 1/3 (`jam_fp`) | Levels | attack +12% in all. Needs Mobile Jammer | $54M, 16000 mat, 6000 elec, 3000 rare | 2 |
| 6 | Protection 1/3 (`jam_pr`) | Levels | defense +12% in all. Needs Mobile Jammer | $54M, 16000 mat, 6000 elec, 3000 rare | 2 |
| 7 | Wideband Jamming 1/2 (`jam_band`) | Upgrade | downs and jams 20% more drones. Needs Mobile Jammer | $45M, 20000 mat, 14000 rare | 3 |
| 12 | Firepower 2/3 (`jam_fp`) | Levels | attack +25% in all | $82M, 24000 mat, 8000 elec, 5000 rare | 2 |
| 13 | Protection 2/3 (`jam_pr`) | Levels | defense +25% in all | $82M, 24000 mat, 8000 elec, 5000 rare | 2 |
| 13 | Wideband Jamming 2/2 (`jam_band`) | Upgrade | 40% more | $66M, 30000 mat, 20000 rare | 4 |
| 16 | Counter-UAV Laser (`jam_g2`), picture `u-jam-2` | Generation | attack +2, defense +1, health +2. Needs Mobile Jammer | $135M, 50000 mat, 14000 elec, 39000 rare | 6 |
| 19 | Firepower 3/3 (`jam_fp`) | Levels | attack +40% in all. Needs generation 2 | $109M, 32000 mat, 11000 elec, 8000 rare | 3 |
| 20 | Protection 3/3 (`jam_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $109M, 32000 mat, 11000 elec, 8000 rare | 3 |

### Air Assault

*Short reach from the air: gunships and airborne troops.* Banner picture: `rbs-aas` (a wide scene made with tools/gen-art.py).

| Day | Attack Helicopter | Paratroopers (elite) |
|---|---|---|
| 1 | UNLOCK |  |
| 3 | Firepower 1 | UNLOCK |
| 4 | Protection 1 |  |
| 5 |  | Firepower 1 |
| 6 | Long-Range Tanks 1 | Protection 1 |
| 7 |  | Long-Range Airlift 1 |
| 8 | Fire-and-Forget Missiles |  |
| 10 | Firepower 2 |  |
| 11 | Protection 2 |  |
| 12 | Long-Range Tanks 2 | Firepower 2 |
| 13 |  | Protection 2; Long-Range Airlift 2 |
| 14 | GEN 2 |  |
| 15 |  | GEN 2 |
| 17 | Firepower 3 |  |
| 18 | Protection 3 | Firepower 3 |
| 19 |  | Protection 3 |

**Attack Helicopter**: 11 steps, 153000 rare materials, $1279M, 34 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Attack Helicopter (`u_heli`) | Unlock | unlocks the Attack Helicopter | $80M, 20000 mat, 26000 rare | 4 |
| 3 | Firepower 1/3 (`heli_fp`) | Levels | attack +12% in all. Needs Attack Helicopter | $90M, 20000 mat, 6000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`heli_pr`) | Levels | defense +12% in all. Needs Attack Helicopter | $90M, 20000 mat, 6000 elec, 3000 rare | 2 |
| 6 | Long-Range Tanks 1/2 (`heli_rng`) | Upgrade | range +1 hex (7). Needs Attack Helicopter | $59M, 20000 mat, 15000 rare | 3 |
| 8 | Fire-and-Forget Missiles (`heli_atgm`) | Upgrade | attack +1. Needs Attack Helicopter | $59M, 20000 mat, 15000 rare | 3 |
| 10 | Firepower 2/3 (`heli_fp`) | Levels | attack +25% in all | $134M, 30000 mat, 8000 elec, 5000 rare | 2 |
| 11 | Protection 2/3 (`heli_pr`) | Levels | defense +25% in all | $134M, 30000 mat, 8000 elec, 5000 rare | 2 |
| 12 | Long-Range Tanks 2/2 (`heli_rng`) | Upgrade | range +1 more (8) | $92M, 30000 mat, 21000 rare | 4 |
| 14 | Heavy Gunship (`heli_g2`), picture `u-heli-2` | Generation | attack +2, defense +1, health +3. Needs Attack Helicopter | $183M, 50000 mat, 14000 elec, 44000 rare | 6 |
| 17 | Firepower 3/3 (`heli_fp`) | Levels | attack +40% in all. Needs generation 2 | $179M, 40000 mat, 11000 elec, 8000 rare | 3 |
| 18 | Protection 3/3 (`heli_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $179M, 40000 mat, 11000 elec, 8000 rare | 3 |

**Paratroopers** (elite badge): 10 steps, 126000 rare materials, $834M, 31 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 3 | Paratroopers (`u_para`) | Unlock | unlocks the Paratroopers | $62M, 20000 mat, 21000 rare | 4 |
| 5 | Firepower 1/3 (`para_fp`) | Levels | attack +12% in all. Needs Paratroopers | $58M, 16000 mat, 3000 rare | 2 |
| 6 | Protection 1/3 (`para_pr`) | Levels | defense +12% in all. Needs Paratroopers | $58M, 16000 mat, 3000 rare | 2 |
| 7 | Long-Range Airlift 1/2 (`para_airlift`) | Upgrade | drop range 9 to 11 hexes. Needs Paratroopers | $47M, 20000 mat, 14000 rare | 3 |
| 12 | Firepower 2/3 (`para_fp`) | Levels | attack +25% in all | $86M, 24000 mat, 5000 rare | 2 |
| 13 | Protection 2/3 (`para_pr`) | Levels | defense +25% in all | $86M, 24000 mat, 5000 rare | 2 |
| 13 | Long-Range Airlift 2/2 (`para_airlift`) | Upgrade | to 13 hexes | $68M, 30000 mat, 20000 rare | 4 |
| 15 | Air Assault Brigade (`para_g2`), picture `u-para-2` | Generation | attack +1, defense +1, health +2. Needs Paratroopers | $139M, 50000 mat, 39000 rare | 6 |
| 18 | Firepower 3/3 (`para_fp`) | Levels | attack +40% in all. Needs generation 2 | $115M, 32000 mat, 8000 rare | 3 |
| 19 | Protection 3/3 (`para_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $115M, 32000 mat, 8000 rare | 3 |

### Tactical Air

*Fighters and strike jets, medium reach.* Banner picture: `rbs-tac` (a wide scene made with tools/gen-art.py).

| Day | Strike Fighter | Air Superiority Fighter (elite) |
|---|---|---|
| 1 | UNLOCK | UNLOCK |
| 3 | Firepower 1 | Firepower 1 |
| 4 | Protection 1 | Protection 1 |
| 5 | Precision Munitions | Radar-Guided Missiles |
| 7 | Drop Tanks 1 | Drop Tanks 1 |
| 10 | Firepower 2; Stealth Airframes | Firepower 2; Look-Down Radar |
| 11 | Protection 2 | Protection 2 |
| 13 | Drop Tanks 2 | Drop Tanks 2 |
| 14 | GEN 2 | GEN 2 |
| 17 | Firepower 3 | Firepower 3 |
| 18 | Protection 3 | Protection 3 |

**Strike Fighter**: 12 steps, 180000 rare materials, $1625M, 37 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Strike Fighter (`u_jet`) | Unlock | unlocks the Strike Fighter | $93M, 20000 mat, 30000 rare | 4 |
| 3 | Firepower 1/3 (`jet_fp`) | Levels | attack +12% in all. Needs Strike Fighter | $112M, 22000 mat, 8000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`jet_pr`) | Levels | defense +12% in all. Needs Strike Fighter | $112M, 22000 mat, 8000 elec, 3000 rare | 2 |
| 5 | Precision Munitions (`jet_pgm`) | Upgrade | attack +2. Needs Strike Fighter | $67M, 20000 mat, 16000 rare | 3 |
| 7 | Drop Tanks 1/2 (`jet_rng`) | Upgrade | range +1 hex. Needs Strike Fighter | $67M, 20000 mat, 16000 rare | 3 |
| 10 | Firepower 2/3 (`jet_fp`) | Levels | attack +25% in all | $168M, 33000 mat, 12000 elec, 5000 rare | 2 |
| 10 | Stealth Airframes (`jet_lo`) | Upgrade | defense +3; with the Strategic Bomber Upgrade it opens the Stealth Bomber. Needs Strike Fighter | $67M, 20000 mat, 16000 rare | 3 |
| 11 | Protection 2/3 (`jet_pr`) | Levels | defense +25% in all | $168M, 33000 mat, 12000 elec, 5000 rare | 2 |
| 13 | Drop Tanks 2/2 (`jet_rng`) | Upgrade | range +1 more | $109M, 30000 mat, 22000 rare | 4 |
| 14 | Multirole Strike Fighter (`jet_g2`), picture `u-jet-2` | Generation | attack +2, health +2, damage to armor 1.6x to 1.8x. Needs Strike Fighter | $214M, 50000 mat, 20000 elec, 48000 rare | 6 |
| 17 | Firepower 3/3 (`jet_fp`) | Levels | attack +40% in all. Needs generation 2 | $224M, 44000 mat, 16000 elec, 8000 rare | 3 |
| 18 | Protection 3/3 (`jet_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $224M, 44000 mat, 16000 elec, 8000 rare | 3 |

**Air Superiority Fighter** (elite badge): 12 steps, 184000 rare materials, $1791M, 38 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Air Superiority Fighter (`u_asf`) | Unlock | unlocks the Air Superiority Fighter | $100M, 20000 mat, 32000 rare | 5 |
| 3 | Firepower 1/3 (`asf_fp`) | Levels | attack +12% in all. Needs Air Superiority Fighter | $125M, 24000 mat, 12000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`asf_pr`) | Levels | defense +12% in all. Needs Air Superiority Fighter | $125M, 24000 mat, 12000 elec, 3000 rare | 2 |
| 5 | Radar-Guided Missiles (`asf_msl`) | Upgrade | attack +2. Needs Air Superiority Fighter | $72M, 20000 mat, 16000 rare | 3 |
| 7 | Drop Tanks 1/2 (`asf_rng`) | Upgrade | range +1 hex. Needs Air Superiority Fighter | $72M, 20000 mat, 16000 rare | 3 |
| 10 | Firepower 2/3 (`asf_fp`) | Levels | attack +25% in all | $187M, 36000 mat, 18000 elec, 5000 rare | 2 |
| 10 | Look-Down Radar (`asf_radar`) | Upgrade | attack +1. Needs Air Superiority Fighter | $72M, 20000 mat, 16000 rare | 3 |
| 11 | Protection 2/3 (`asf_pr`) | Levels | defense +25% in all | $187M, 36000 mat, 18000 elec, 5000 rare | 2 |
| 13 | Drop Tanks 2/2 (`asf_rng`) | Upgrade | range +1 more | $119M, 30000 mat, 22000 rare | 4 |
| 14 | Fifth-Generation Fighter (`asf_g2`), picture `u-asf-2` | Generation | attack +2, defense +2, health +2. Needs Air Superiority Fighter | $232M, 50000 mat, 30000 elec, 50000 rare | 6 |
| 17 | Firepower 3/3 (`asf_fp`) | Levels | attack +40% in all. Needs generation 2 | $250M, 48000 mat, 24000 elec, 8000 rare | 3 |
| 18 | Protection 3/3 (`asf_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $250M, 48000 mat, 24000 elec, 8000 rare | 3 |

### Unmanned Systems

*Cheap eyes and expendable strikes.* Banner picture: `rbs-uns` (a wide scene made with tools/gen-art.py).

| Day | Recon UAV | Swarm Drones | Strike Drone |
|---|---|---|---|
| 1 | UNLOCK |  |  |
| 3 | Wide-Area Sensors 1 |  |  |
| 4 | Protection 1 | UNLOCK |  |
| 5 | GEN 2 |  |  |
| 6 |  | Firepower 1 | UNLOCK |
| 7 |  | Protection 1 |  |
| 8 |  | Booster Rockets 1 | Firepower 1 |
| 9 | GEN 3 | Thermobaric Warheads | Protection 1 |
| 10 | Wide-Area Sensors 2 |  | Satellite Link 1 |
| 11 | Protection 2 |  |  |
| 12 |  |  | Bunker-Buster Warhead |
| 13 | GEN 4 | Firepower 2 |  |
| 14 |  | Protection 2; Booster Rockets 2 |  |
| 15 |  | GEN 2 | Firepower 2; Satellite Link 2 |
| 16 | Firepower 1 |  | Protection 2 |
| 17 | Protection 3 |  | GEN 2 |
| 18 | GEN 5 |  |  |
| 19 |  | Firepower 3 |  |
| 20 |  | Protection 3 |  |
| 21 |  |  | Firepower 3 |
| 22 |  |  | Protection 3 |

**Recon UAV**: 11 steps, 325000 rare materials, $1235M, 48 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Recon UAV (`u_drone`) | Unlock | unlocks the Recon UAV | $53M, 20000 mat, 19000 rare | 3 |
| 3 | Wide-Area Sensors 1/2 (`drone_sens`) | Upgrade | on station it sees 15% farther. Needs Recon UAV | $42M, 16000 mat, 4000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`drone_pr`) | Levels | defense +12% in all. Needs Recon UAV | $42M, 16000 mat, 4000 elec, 3000 rare | 2 |
| 5 | UAV II · Long-Endurance Optics (`drone_g2`), picture `u-drone-2` | Generation | sees farther, loiters 16 h, reaches farther, harder to shoot down. Needs Recon UAV | $117M, 50000 mat, 10000 elec, 37000 rare | 6 |
| 9 | UAV III · Low-Observable Airframe (`drone_g3`), picture `u-drone-3` | Generation | loiters 20 h, wider view, air defences hit 40% less. Needs UAV II · Long-Endurance Optics | $176M, 80000 mat, 10000 elec, 62000 rare | 8 |
| 10 | Wide-Area Sensors 2/2 (`drone_sens`) | Upgrade | 30% farther | $62M, 24000 mat, 6000 elec, 5000 rare | 2 |
| 11 | Protection 2/3 (`drone_pr`) | Levels | defense +25% in all | $62M, 24000 mat, 6000 elec, 5000 rare | 2 |
| 13 | UAV IV · Armed UAV (`drone_g4`), picture `u-drone-4` | Generation | light missiles: one salvo per sortie. Needs UAV III · Low-Observable Airframe | $234M, 80000 mat, 10000 elec, 80000 rare | 8 |
| 16 | Firepower (`drone_fp3`) | Levels | attack +40% in all. Needs Recon UAV and UAV II · Long-Endurance Optics | $83M, 32000 mat, 8000 elec, 8000 rare | 3 |
| 17 | Protection 3/3 (`drone_pr`) | Levels | defense +40% in all. Needs generation 2 | $83M, 32000 mat, 8000 elec, 8000 rare | 3 |
| 18 | UAV V · Hunter-Killer (`drone_g5`), picture `u-drone-5` | Generation | two salvos, heavier missiles, longer range and loiter, and trains 15% faster. Needs UAV IV · Armed UAV | $281M, 80000 mat, 10000 elec, 95000 rare | 9 |

**Swarm Drones**: 11 steps, 142000 rare materials, $961M, 34 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 4 | Swarm Drones (`u_swarm`) | Unlock | unlocks the Swarm Drones | $66M, 20000 mat, 22000 rare | 4 |
| 6 | Firepower 1/3 (`swarm_fp`) | Levels | attack +12% in all. Needs Swarm Drones | $64M, 16000 mat, 4000 elec, 3000 rare | 2 |
| 7 | Protection 1/3 (`swarm_pr`) | Levels | defense +12% in all. Needs Swarm Drones | $64M, 16000 mat, 4000 elec, 3000 rare | 2 |
| 8 | Booster Rockets 1/2 (`swarm_rng`) | Upgrade | range +1 hex. Needs Swarm Drones | $49M, 20000 mat, 14000 rare | 3 |
| 9 | Thermobaric Warheads (`swarm_tb`) | Upgrade | attack +0.2, health +0.4. Needs Swarm Drones | $49M, 20000 mat, 14000 rare | 3 |
| 13 | Firepower 2/3 (`swarm_fp`) | Levels | attack +25% in all | $96M, 24000 mat, 6000 elec, 5000 rare | 2 |
| 14 | Protection 2/3 (`swarm_pr`) | Levels | defense +25% in all | $96M, 24000 mat, 6000 elec, 5000 rare | 2 |
| 14 | Booster Rockets 2/2 (`swarm_rng`) | Upgrade | range +1 more | $73M, 30000 mat, 20000 rare | 4 |
| 15 | Networked Swarm (`swarm_g2`), picture `u-swarm-2` | Generation | attack +0.6, health +1, damage to armor 0.35x to 0.6x. Needs Swarm Drones | $148M, 50000 mat, 10000 elec, 40000 rare | 6 |
| 19 | Firepower 3/3 (`swarm_fp`) | Levels | attack +40% in all. Needs generation 2 | $128M, 32000 mat, 8000 elec, 8000 rare | 3 |
| 20 | Protection 3/3 (`swarm_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $128M, 32000 mat, 8000 elec, 8000 rare | 3 |

**Strike Drone**: 11 steps, 146000 rare materials, $1122M, 34 research days in all. Family line (dashed, no requirement) from the Recon UAV.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 6 | Strike Drone (`u_sdrone`) | Unlock | unlocks the Strike Drone | $73M, 20000 mat, 24000 rare | 4 |
| 8 | Firepower 1/3 (`sdrone_fp`) | Levels | attack +12% in all. Needs Strike Drone | $77M, 18000 mat, 6000 elec, 3000 rare | 2 |
| 9 | Protection 1/3 (`sdrone_pr`) | Levels | defense +12% in all. Needs Strike Drone | $77M, 18000 mat, 6000 elec, 3000 rare | 2 |
| 10 | Satellite Link 1/2 (`sdrone_rng`) | Upgrade | range +2 hexes. Needs Strike Drone | $54M, 20000 mat, 14000 rare | 3 |
| 12 | Bunker-Buster Warhead (`sdrone_hit`) | Upgrade | knocks a building out for 36 h (was 24 h). Needs Strike Drone | $54M, 20000 mat, 14000 rare | 3 |
| 15 | Firepower 2/3 (`sdrone_fp`) | Levels | attack +25% in all | $115M, 27000 mat, 8000 elec, 5000 rare | 2 |
| 15 | Satellite Link 2/2 (`sdrone_rng`) | Upgrade | range +2 more | $83M, 30000 mat, 20000 rare | 4 |
| 16 | Protection 2/3 (`sdrone_pr`) | Levels | defense +25% in all | $115M, 27000 mat, 8000 elec, 5000 rare | 2 |
| 17 | Low-Observable Strike Drone (`sdrone_g2`), picture `u-sdrone-2` | Generation | attack +2, health +2, air defences hit 30% less. Needs Strike Drone | $166M, 50000 mat, 14000 elec, 42000 rare | 6 |
| 21 | Firepower 3/3 (`sdrone_fp`) | Levels | attack +40% in all. Needs generation 2 | $154M, 36000 mat, 11000 elec, 8000 rare | 3 |
| 22 | Protection 3/3 (`sdrone_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $154M, 36000 mat, 11000 elec, 8000 rare | 3 |

### Strategic Air

*Bombers and the big sensors, long reach.* Banner picture: `rbs-str` (a wide scene made with tools/gen-art.py).

| Day | Heavy Bomber | Stealth Bomber (elite) | Maritime Patrol Aircraft | AWACS |
|---|---|---|---|---|
| 2 |  |  | UNLOCK |  |
| 4 |  |  | Firepower 1 |  |
| 5 |  |  | Protection 1 | UNLOCK |
| 6 | UNLOCK |  |  |  |
| 8 | Firepower 1 |  | Sonobuoy Field 1 | Protection 1 |
| 9 | Protection 1; Defensive Jammers |  |  | High-Power Radar 1 |
| 10 |  |  | Homing Torpedoes |  |
| 11 | Strategic Bomber Upgrade |  | Firepower 2 |  |
| 12 |  |  | Protection 2 | Fighter Data Link |
| 14 |  | UNLOCK | Sonobuoy Field 2 |  |
| 15 | Firepower 2 |  | GEN 2 | Protection 2; High-Power Radar 2 |
| 16 | Protection 2 | Firepower 1 |  |  |
| 17 | GEN 2 | Protection 1 |  | GEN 2 |
| 18 |  |  | Firepower 3 |  |
| 19 |  | Enlarged Bomb Bay | Protection 3 |  |
| 21 | Firepower 3 | Flying-Wing Tanks |  | Protection 3 |
| 22 | Protection 3 |  |  |  |
| 23 |  | Firepower 2 |  |  |
| 24 |  | Protection 2 |  |  |
| 29 |  | Firepower 3 |  |  |
| 30 |  | Protection 3 |  |  |

**Heavy Bomber**: 10 steps, 178000 rare materials, $2607M, 32 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 6 | Heavy Bomber (`u_bomb`) | Unlock | unlocks the Heavy Bomber | $149M, 20000 mat, 45000 rare | 6 |
| 8 | Firepower 1/3 (`bomb_fp`) | Levels | attack +12% in all. Needs Heavy Bomber | $211M, 36000 mat, 6000 iron, 11000 elec, 3000 rare | 2 |
| 9 | Protection 1/3 (`bomb_pr`) | Levels | defense +12% in all. Needs Heavy Bomber | $211M, 36000 mat, 6000 iron, 11000 elec, 3000 rare | 2 |
| 9 | Defensive Jammers (`bomb_ecm`) | Upgrade | defense +2. Needs Heavy Bomber | $104M, 20000 mat, 19000 rare | 3 |
| 11 | Strategic Bomber Upgrade (`bomb_up`) | Upgrade | range +4 hexes (+720 km), attack +1; with Stealth Airframes it opens the Stealth Bomber. Needs Heavy Bomber | $104M, 20000 mat, 19000 rare | 3 |
| 15 | Firepower 2/3 (`bomb_fp`) | Levels | attack +25% in all | $317M, 54000 mat, 9000 iron, 17000 elec, 5000 rare | 2 |
| 16 | Protection 2/3 (`bomb_pr`) | Levels | defense +25% in all | $317M, 54000 mat, 9000 iron, 17000 elec, 5000 rare | 2 |
| 17 | Supersonic Bomber (`bomb_g2`), picture `u-bomb-2` | Generation | attack +2, health +3, speed +3 (flies 33% faster). Needs Heavy Bomber | $350M, 50000 mat, 12000 iron, 28000 elec, 63000 rare | 6 |
| 21 | Firepower 3/3 (`bomb_fp`) | Levels | attack +40% in all. Needs generation 2 | $422M, 72000 mat, 12000 iron, 22000 elec, 8000 rare | 3 |
| 22 | Protection 3/3 (`bomb_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $422M, 72000 mat, 12000 iron, 22000 elec, 8000 rare | 3 |

**Stealth Bomber** (elite badge): 9 steps, 185000 rare materials, $5525M, 29 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 14 | Stealth Bomber (`u_stealth`) | Unlock | unlocks the Stealth Bomber. Needs Strategic Bomber Upgrade (Heavy Bomber) and Stealth Airframes (Strike Fighter) | $327M, 20000 mat, 95000 rare | 9 |
| 16 | Firepower 1/3 (`stealth_fp`) | Levels | attack +12% in all. Needs Stealth Bomber | $528M, 46000 mat, 6000 iron, 32000 elec, 3000 rare | 2 |
| 17 | Protection 1/3 (`stealth_pr`) | Levels | defense +12% in all. Needs Stealth Bomber | $528M, 46000 mat, 6000 iron, 32000 elec, 3000 rare | 2 |
| 19 | Enlarged Bomb Bay (`stealth_bay`) | Upgrade | bomb load 60% to 75% of a Heavy Bomber’s. Needs Stealth Bomber | $223M, 20000 mat, 29000 rare | 3 |
| 21 | Flying-Wing Tanks (`stealth_rng`) | Upgrade | range +4 hexes. Needs Stealth Bomber | $223M, 20000 mat, 29000 rare | 3 |
| 23 | Firepower 2/3 (`stealth_fp`) | Levels | attack +25% in all | $792M, 69000 mat, 9000 iron, 48000 elec, 5000 rare | 2 |
| 24 | Protection 2/3 (`stealth_pr`) | Levels | defense +25% in all | $792M, 69000 mat, 9000 iron, 48000 elec, 5000 rare | 2 |
| 29 | Firepower 3/3 (`stealth_fp`) | Levels | attack +40% in all | $1056M, 92000 mat, 12000 iron, 64000 elec, 8000 rare | 3 |
| 30 | Protection 3/3 (`stealth_pr`) | Levels | defense +40% in all, and trains 15% faster | $1056M, 92000 mat, 12000 iron, 64000 elec, 8000 rare | 3 |

**Maritime Patrol Aircraft**: 11 steps, 166000 rare materials, $1638M, 34 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 2 | Maritime Patrol Aircraft (`u_mpa`) | Unlock | unlocks the Maritime Patrol Aircraft | $97M, 20000 mat, 31000 rare | 4 |
| 4 | Firepower 1/3 (`mpa_fp`) | Levels | attack +12% in all. Needs Maritime Patrol Aircraft | $118M, 24000 mat, 9000 elec, 3000 rare | 2 |
| 5 | Protection 1/3 (`mpa_pr`) | Levels | defense +12% in all. Needs Maritime Patrol Aircraft | $118M, 24000 mat, 9000 elec, 3000 rare | 2 |
| 8 | Sonobuoy Field 1/2 (`mpa_sonar`) | Upgrade | detection radius +20%. Needs Maritime Patrol Aircraft | $69M, 20000 mat, 16000 rare | 3 |
| 10 | Homing Torpedoes (`mpa_torp`) | Upgrade | attack +2. Needs Maritime Patrol Aircraft | $69M, 20000 mat, 16000 rare | 3 |
| 11 | Firepower 2/3 (`mpa_fp`) | Levels | attack +25% in all | $178M, 36000 mat, 13000 elec, 5000 rare | 2 |
| 12 | Protection 2/3 (`mpa_pr`) | Levels | defense +25% in all | $178M, 36000 mat, 13000 elec, 5000 rare | 2 |
| 14 | Sonobuoy Field 2/2 (`mpa_sonar`) | Upgrade | +40% | $114M, 30000 mat, 22000 rare | 4 |
| 15 | Long-Endurance Patrol Aircraft (`mpa_g2`), picture `u-mpa-2` | Generation | attack +1, health +2, patrols 18 h (was 12 h). Needs Maritime Patrol Aircraft | $223M, 50000 mat, 22000 elec, 49000 rare | 6 |
| 18 | Firepower 3/3 (`mpa_fp`) | Levels | attack +40% in all. Needs generation 2 | $237M, 48000 mat, 18000 elec, 8000 rare | 3 |
| 19 | Protection 3/3 (`mpa_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $237M, 48000 mat, 18000 elec, 8000 rare | 3 |

**AWACS**: 8 steps, 163000 rare materials, $1384M, 28 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 5 | AWACS (`u_awacs`) | Unlock | unlocks the AWACS | $116M, 20000 mat, 36000 rare | 5 |
| 8 | Protection 1/3 (`awacs_pr`) | Levels | defense +12% in all. Needs AWACS | $154M, 26000 mat, 14000 elec, 3000 rare | 2 |
| 9 | High-Power Radar 1/2 (`awacs_radar`) | Upgrade | radar radius +15%. Needs AWACS | $83M, 20000 mat, 17000 rare | 3 |
| 12 | Fighter Data Link (`awacs_link`) | Upgrade | fighters under it fight 35% better (was 25%). Needs AWACS | $83M, 20000 mat, 17000 rare | 3 |
| 15 | Protection 2/3 (`awacs_pr`) | Levels | defense +25% in all | $230M, 39000 mat, 22000 elec, 5000 rare | 2 |
| 15 | High-Power Radar 2/2 (`awacs_radar`) | Upgrade | +30% | $140M, 30000 mat, 23000 rare | 4 |
| 17 | Phased-Array AWACS (`awacs_g2`), picture `u-awacs-2` | Generation | defense +1, health +2, identifies forces within half its radius. Needs AWACS | $271M, 50000 mat, 36000 elec, 54000 rare | 6 |
| 21 | Protection 3/3 (`awacs_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $307M, 52000 mat, 29000 elec, 8000 rare | 3 |

### Navy

*Sea control, convoys and the silent service.* Banner picture: `rbs-nav` (a wide scene made with tools/gen-art.py).

| Day | Frigate | Cruiser | Aircraft Carrier | Attack Submarine |
|---|---|---|---|---|
| 1 | (standard); Naval Gunnery | (standard) |  | (standard) |
| 2 |  |  |  | Heavy Torpedoes 1 |
| 3 | Firepower 1 | Firepower 1; Naval Gunnery |  | Firepower 1 |
| 4 | Protection 1 | Protection 1 |  | Protection 1 |
| 6 | Towed Sonar |  |  |  |
| 7 |  |  | UNLOCK | Quiet Drive 1 |
| 9 | Area Air Defence |  | Firepower 1 |  |
| 10 | Firepower 2 | Firepower 2 | Protection 1 | Firepower 2; Heavy Torpedoes 2 |
| 11 | Protection 2 | Protection 2; Long-Range Bombardment | Close-In Defence 1 | Protection 2 |
| 13 |  |  | Nuclear Propulsion | Quiet Drive 2 |
| 14 | GEN 2 |  |  | GEN 2 |
| 15 |  | GEN 2 |  |  |
| 16 |  |  | Firepower 2; Close-In Defence 2 |  |
| 17 | Firepower 3 |  | Protection 2 | Firepower 3 |
| 18 | Protection 3 | Firepower 3 | GEN 2 | Protection 3 |
| 19 |  | Protection 3 |  |  |
| 22 |  |  | Firepower 3 |  |
| 23 |  |  | Protection 3 |  |

**Frigate**: 10 steps, 120000 rare materials, $1090M, 29 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Frigate (`u_frig`) | Unlock | standard issue: known from day one | free | - |
| 1 | Naval Gunnery (`frig_gun`) | Upgrade | attack +1 | $56M, 20000 mat, 15000 rare | 3 |
| 3 | Firepower 1/3 (`frig_fp`) | Levels | attack +12% in all | $83M, 18000 mat, 12000 iron, 3000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`frig_pr`) | Levels | defense +12% in all | $83M, 18000 mat, 12000 iron, 3000 elec, 3000 rare | 2 |
| 6 | Towed Sonar (`frig_sonar`) | Upgrade | hears submarines two sea zones away | $56M, 20000 mat, 15000 rare | 3 |
| 9 | Area Air Defence (`frig_aa`) | Upgrade | defense +1, damage to aircraft 1.8x to 2.1x | $56M, 20000 mat, 15000 rare | 3 |
| 10 | Firepower 2/3 (`frig_fp`) | Levels | attack +25% in all | $125M, 27000 mat, 18000 iron, 5000 elec, 5000 rare | 2 |
| 11 | Protection 2/3 (`frig_pr`) | Levels | defense +25% in all | $125M, 27000 mat, 18000 iron, 5000 elec, 5000 rare | 2 |
| 14 | Guided-Missile Frigate (`frig_g2`), picture `u-frig-2` | Generation | attack +2, defense +1, health +3 | $174M, 50000 mat, 24000 iron, 8000 elec, 43000 rare | 6 |
| 17 | Firepower 3/3 (`frig_fp`) | Levels | attack +40% in all. Needs generation 2 | $166M, 36000 mat, 24000 iron, 6000 elec, 8000 rare | 3 |
| 18 | Protection 3/3 (`frig_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $166M, 36000 mat, 24000 iron, 6000 elec, 8000 rare | 3 |

**Cruiser**: 9 steps, 109000 rare materials, $1285M, 26 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Cruiser (`u_crui`) | Unlock | standard issue: known from day one | free | - |
| 3 | Firepower 1/3 (`crui_fp`) | Levels | attack +12% in all | $106M, 22000 mat, 20000 iron, 5000 elec, 3000 rare | 2 |
| 3 | Naval Gunnery (`crui_gun`) | Upgrade | attack +2 | $65M, 20000 mat, 15000 rare | 3 |
| 4 | Protection 1/3 (`crui_pr`) | Levels | defense +12% in all | $106M, 22000 mat, 20000 iron, 5000 elec, 3000 rare | 2 |
| 10 | Firepower 2/3 (`crui_fp`) | Levels | attack +25% in all | $158M, 33000 mat, 30000 iron, 7000 elec, 5000 rare | 2 |
| 11 | Protection 2/3 (`crui_pr`) | Levels | defense +25% in all | $158M, 33000 mat, 30000 iron, 7000 elec, 5000 rare | 2 |
| 11 | Long-Range Bombardment (`crui_rng`) | Upgrade | coastal bombardment 30% stronger | $65M, 20000 mat, 15000 rare | 3 |
| 15 | Missile Cruiser (`crui_g2`), picture `u-crui-2` | Generation | attack +2, health +4 | $205M, 50000 mat, 40000 iron, 12000 elec, 47000 rare | 6 |
| 18 | Firepower 3/3 (`crui_fp`) | Levels | attack +40% in all. Needs generation 2 | $211M, 44000 mat, 40000 iron, 10000 elec, 8000 rare | 3 |
| 19 | Protection 3/3 (`crui_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $211M, 44000 mat, 40000 iron, 10000 elec, 8000 rare | 3 |

**Aircraft Carrier**: 11 steps, 196000 rare materials, $2633M, 36 research days in all. Family line (dashed, no requirement) from the Cruiser.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 7 | Aircraft Carrier (`u_carr`) | Unlock | unlocks the Aircraft Carrier | $142M, 20000 mat, 43000 rare | 6 |
| 9 | Firepower 1/3 (`carr_fp`) | Levels | attack +12% in all. Needs Aircraft Carrier | $198M, 27000 mat, 32000 iron, 8000 elec, 3000 rare | 2 |
| 10 | Protection 1/3 (`carr_pr`) | Levels | defense +12% in all. Needs Aircraft Carrier | $198M, 27000 mat, 32000 iron, 8000 elec, 3000 rare | 2 |
| 11 | Close-In Defence 1/2 (`carr_ciws`) | Upgrade | defense +1. Needs Aircraft Carrier | $99M, 20000 mat, 18000 rare | 3 |
| 13 | Nuclear Propulsion (`carr_spd`) | Upgrade | speed +0.8. Needs Aircraft Carrier | $99M, 20000 mat, 18000 rare | 3 |
| 16 | Firepower 2/3 (`carr_fp`) | Levels | attack +25% in all | $298M, 41000 mat, 48000 iron, 12000 elec, 5000 rare | 2 |
| 16 | Close-In Defence 2/2 (`carr_ciws`) | Upgrade | damage to aircraft 1.4x to 1.8x | $174M, 30000 mat, 24000 rare | 4 |
| 17 | Protection 2/3 (`carr_pr`) | Levels | defense +25% in all | $298M, 41000 mat, 48000 iron, 12000 elec, 5000 rare | 2 |
| 18 | Supercarrier (`carr_g2`), picture `u-carr-2` | Generation | defense +2, health +6. Needs Aircraft Carrier | $333M, 50000 mat, 64000 iron, 20000 elec, 61000 rare | 6 |
| 22 | Firepower 3/3 (`carr_fp`) | Levels | attack +40% in all. Needs generation 2 | $397M, 54000 mat, 64000 iron, 16000 elec, 8000 rare | 3 |
| 23 | Protection 3/3 (`carr_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $397M, 54000 mat, 64000 iron, 16000 elec, 8000 rare | 3 |

**Attack Submarine**: 11 steps, 142000 rare materials, $1132M, 34 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Attack Submarine (`u_sub`) | Unlock | standard issue: known from day one | free | - |
| 2 | Heavy Torpedoes 1/2 (`sub_torp`) | Upgrade | attack +1 | $54M, 20000 mat, 14000 rare | 3 |
| 3 | Firepower 1/3 (`sub_fp`) | Levels | attack +12% in all | $77M, 17000 mat, 10000 iron, 3000 elec, 3000 rare | 2 |
| 4 | Protection 1/3 (`sub_pr`) | Levels | defense +12% in all | $77M, 17000 mat, 10000 iron, 3000 elec, 3000 rare | 2 |
| 7 | Quiet Drive 1/2 (`sub_quiet`) | Upgrade | defense +1 | $54M, 20000 mat, 14000 rare | 3 |
| 10 | Firepower 2/3 (`sub_fp`) | Levels | attack +25% in all | $115M, 26000 mat, 15000 iron, 5000 elec, 5000 rare | 2 |
| 10 | Heavy Torpedoes 2/2 (`sub_torp`) | Upgrade | attack +1 more | $83M, 30000 mat, 20000 rare | 4 |
| 11 | Protection 2/3 (`sub_pr`) | Levels | defense +25% in all | $115M, 26000 mat, 15000 iron, 5000 elec, 5000 rare | 2 |
| 13 | Quiet Drive 2/2 (`sub_quiet`) | Upgrade | defense +1 more | $83M, 30000 mat, 20000 rare | 4 |
| 14 | Nuclear Attack Submarine (`sub_g2`), picture `u-sub-2` | Generation | attack +1, health +3, speed +1.2 | $166M, 50000 mat, 20000 iron, 8000 elec, 42000 rare | 6 |
| 17 | Firepower 3/3 (`sub_fp`) | Levels | attack +40% in all. Needs generation 2 | $154M, 34000 mat, 20000 iron, 6000 elec, 8000 rare | 3 |
| 18 | Protection 3/3 (`sub_pr`) | Levels | defense +40% in all, and trains 15% faster. Needs generation 2 | $154M, 34000 mat, 20000 iron, 6000 elec, 8000 rare | 3 |

### Strategic Weapons

*Missiles, the shield against them, eyes in orbit.* Banner picture: `rbs-msl` (a wide scene made with tools/gen-art.py).

| Day | Cruise Missile | Ballistic Missile | Chemical Missile | Nuclear Missile | Missile Defence | Satellites |
|---|---|---|---|---|---|---|
| 1 | UNLOCK |  |  |  |  |  |
| 5 |  |  |  |  |  | Reconnaissance Satellites 1 |
| 6 |  | UNLOCK |  |  |  |  |
| 7 | Cruise Missile Range 1 |  |  |  |  |  |
| 9 | Cruise Missile Speed 1 |  |  |  | Anti-Missile Shield 1 |  |
| 10 |  |  | UNLOCK |  |  |  |
| 11 |  | Ballistic Missile Range 1 |  |  |  | Reconnaissance Satellites 2 |
| 13 | Cruise Missile Range 2 |  |  |  |  |  |
| 14 |  | Heavier Warhead |  |  |  |  |
| 15 | Cruise Missile Speed 2 |  |  |  | Anti-Missile Shield 2 |  |
| 16 |  |  | Persistent Agent |  |  |  |
| 17 |  | Ballistic Missile Range 2 |  |  |  | Reconnaissance Satellites 3 |
| 20 |  |  |  | UNLOCK |  |  |
| 21 |  |  |  |  | Anti-Missile Shield 3 |  |

**Cruise Missile**: 5 steps, 131000 rare materials, $536M, 24 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Cruise Missiles (`msl1`) | Unlock | any city with an Army Base, Airbase or Naval Yard (or a Missile Silo) builds Cruise Missiles | $96M, 20000 mat, 31000 rare | 6 |
| 7 | Cruise Missile Range 1/2 (`cm_rng`) | Upgrade | range 2,880 to 3,240 km (every cruise missile). Needs Cruise Missiles | $90M, 30000 mat, 20000 rare | 4 |
| 9 | Cruise Missile Speed 1/2 (`cm_spd`) | Upgrade | speed 1,620 to 1,980 km/h (every cruise missile): sooner there and harder to hit. Needs Cruise Missiles | $90M, 30000 mat, 20000 rare | 4 |
| 13 | Cruise Missile Range 2/2 (`cm_rng`) | Upgrade | to 3,600 km | $130M, 45000 mat, 30000 rare | 5 |
| 15 | Cruise Missile Speed 2/2 (`cm_spd`) | Upgrade | to 2,340 km/h | $130M, 45000 mat, 30000 rare | 5 |

**Ballistic Missile**: 4 steps, 188000 rare materials, $644M, 25 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 6 | Conventional Warhead (`msl2`) | Unlock | Missile Silos can be built; silos build Ballistic Missiles. Needs Cruise Missiles | $144M, 35000 mat, 64000 rare | 8 |
| 11 | Ballistic Missile Range 1/2 (`bm_rng`) | Upgrade | range 4,680 to 5,220 km (every ballistic missile). Needs Conventional Warhead | $140M, 45000 mat, 34000 rare | 5 |
| 14 | Heavier Warhead (`bm_pow`) | Upgrade | power 16 to 19 (the Ballistic Missile). Needs Conventional Warhead | $170M, 60000 mat, 44000 rare | 6 |
| 17 | Ballistic Missile Range 2/2 (`bm_rng`) | Upgrade | to 5,760 km | $190M, 60000 mat, 46000 rare | 6 |

**Chemical Missile**: 2 steps, 85000 rare materials, $313M, 12 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 10 | Chemical Warhead (`msl_chem`) | Unlock | Missile Silos build Chemical Cruise and Chemical Ballistic Missiles. Needs Conventional Warhead | $183M, 40000 mat, 55000 rare | 7 |
| 16 | Persistent Agent (`chem_long`) | Upgrade | gas lasts half as long again: 12 hours instead of 8 (cruise), 18 instead of 12 (ballistic). Needs Chemical Warhead | $130M, 45000 mat, 30000 rare | 5 |

**Nuclear Missile**: 1 steps, 112000 rare materials, $390M, 10 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 20 | Nuclear Warhead (`msl_nuc`) | Unlock | Missile Silos build Nuclear Cruise Missiles. Silos II and up also build Nuclear Ballistic Missiles. Needs Heavier Warhead | $390M, 90000 mat, 112000 rare | 10 |

**Missile Defence**: 3 steps, 236000 rare materials, $522M, 20 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 9 | Anti-Missile Shield 1/3 (`msl3`) | Upgrade | your air defences hit missiles 25% more often. Needs Conventional Warhead | $132M, 60000 mat, 96000 rare | 7 |
| 15 | Anti-Missile Shield 2/3 (`msl3`) | Upgrade | 50% more often | $170M, 60000 mat, 60000 rare | 6 |
| 21 | Anti-Missile Shield 3/3 (`msl3`) | Upgrade | 80% more often | $220M, 80000 mat, 80000 rare | 7 |

**Satellites**: 3 steps, 173000 rare materials, $470M, 17 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 5 | Reconnaissance Satellites 1/3 (`sat1`) | Upgrade | launch up to 3 spy satellites from a silo or your capital: each sweeps the globe once a day. Needs Cruise Missiles | $120M, 35000 mat, 61000 rare | 6 |
| 11 | Reconnaissance Satellites 2/3 (`sat1`) | Upgrade | up to 4 satellites | $150M, 50000 mat, 48000 rare | 5 |
| 17 | Reconnaissance Satellites 3/3 (`sat1`) | Upgrade | up to 5, each with a wider swath | $200M, 70000 mat, 64000 rare | 6 |

### Command & Logistics

*Advantages for every force you field.* Banner picture: `rbs-cmd` (a wide scene made with tools/gen-art.py).

| Day | Supply | Engineers | Landings | Medical | CBRN |
|---|---|---|---|---|---|
| 1 | Motorized Supply 1 |  |  |  |  |
| 2 |  | Combat Engineers 1 |  |  |  |
| 3 |  |  | Amphibious Doctrine 1 |  |  |
| 4 |  |  |  | Field Hospitals 1 |  |
| 9 |  |  |  |  | CBRN Defence 1 |
| 10 | Motorized Supply 2 |  |  |  |  |
| 11 |  | Combat Engineers 2 |  |  |  |
| 12 |  |  | Amphibious Doctrine 2 |  |  |
| 13 |  |  |  | Field Hospitals 2 |  |
| 17 |  |  |  |  | CBRN Defence 2 |

**Supply**: 2 steps, 57000 rare materials, $176M, 9 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 1 | Motorized Supply 1/2 (`log1`) | Upgrade | all forces move 20% faster; opens high-speed rail | $66M, 20000 mat, 27000 rare | 4 |
| 10 | Motorized Supply 2/2 (`log1`) | Upgrade | all forces move 30% faster | $110M, 30000 mat, 30000 rare | 5 |

**Engineers**: 2 steps, 61000 rare materials, $198M, 10 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 2 | Combat Engineers 1/2 (`log2`) | Upgrade | troops embark at ports 30% faster; bunkers cost half; roads and railways 25% cheaper and faster to build | $78M, 20000 mat, 29000 rare | 5 |
| 11 | Combat Engineers 2/2 (`log2`) | Upgrade | troops embark 40% faster; roads and railways 35% cheaper and faster to build | $120M, 30000 mat, 32000 rare | 5 |

**Landings**: 2 steps, 70000 rare materials, $254M, 13 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 3 | Amphibious Doctrine 1/2 (`nav3`) | Upgrade | landings from the sea take half the time, and the troops fight at 90% instead of 67% on their first day ashore | $114M, 20000 mat, 34000 rare | 7 |
| 12 | Amphibious Doctrine 2/2 (`nav3`) | Upgrade | they fight at full strength on their first day | $140M, 30000 mat, 36000 rare | 6 |

**Medical**: 2 steps, 72000 rare materials, $252M, 14 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 4 | Field Hospitals 1/2 (`log3`) | Upgrade | your forces take 15% less damage | $102M, 20000 mat, 32000 rare | 7 |
| 13 | Field Hospitals 2/2 (`log3`) | Upgrade | 20% less damage | $150M, 30000 mat, 40000 rare | 7 |

**CBRN**: 2 steps, 75000 rare materials, $270M, 11 research days in all.

| Day | Node (id) | Type | Effect | Price | Days |
|---|---|---|---|---|---|
| 9 | CBRN Defence 1/2 (`cbrn`) | Upgrade | gas and radiation hurt your forces 50% less; your cities lose a quarter fewer people to them | $110M, 40000 mat, 30000 rare | 5 |
| 17 | CBRN Defence 2/2 (`cbrn`) | Upgrade | gas and radiation hurt your forces 75% less; your cities lose half as many people to them | $160M, 60000 mat, 45000 rare | 6 |

<!-- TREE:END -->

## 5. Prices and times

Prices come from formulas on the unit's own money price `w` (`UNITS[t].cost`), so a dear unit is dear to improve. They are in `tools/research-proto.js` (`P`).

| Step | Money | Materials | Iron / electronics | Rare materials | Research days |
|---|---|---|---|---|---|
| Unlock | 30 + 0.9 w | 20 | - | 12 + w/4 | 3 to 9, set per unit |
| Upgrade, level 1 / 2 / 3 | 25 + 0.6 w x level | 20 / 30 / 45 | - | 12 / 18 / 26, plus w/20 | 3 / 4 / 5 |
| Firepower or Protection, level 1 / 2 / 3 | 0.8 w x 2 / 3 / 4 | half of the old Mark's | half of the old Mark's | 3 / 5 / 8 | 2 / 2 / 3 |
| Generation 2 | 60 + 2.2 w | 50 | twice the unit's own | 30 + w/4 | 6 |
| Generation 3 | 1.5 x Generation 2 | 80 | twice the unit's own | 1.7 x Generation 2 | 8 |
| UAV IV, UAV V | 2 x, 2.4 x | 80 | twice the unit's own | 2.2 x, 2.6 x | 8, 9 |
| Strategic Weapons, Command & Logistics | first levels keep today's prices and days; new levels are listed in section 4 | | | | |

Why these shapes:

- **Rare materials price the science, not the engineering.** Unlocks, upgrades and generations cost real rare materials (13 to 95 a step). Firepower and Protection cost money, materials, iron and electronics, and only 3 to 8 rare materials, as Marks do today. A nation without a rare-earth city (about 2 a day) can still hone the units it has; it cannot have every unit. That is the scarcity the economy was built for.
- **Unlocks are cheaper than today, the full line is dearer.** Today a unit unlock costs 25 to 37 rare materials, or far more when it sits at the end of a chain (the IFV needs 76, Special Forces 169, Rocket Artillery 82). In the new tree every unlock stands alone at 19 to 45 (the Stealth Bomber 95). What used to be one big project is now several small ones.
- **Two slots.** The whole tree is 950 research days. Two slots that never idle give 120 by day 60.

Totals, by category:

<!-- BALANCE:BEGIN (written by tools/research-proto.js --write) -->
Whole tree: 174 nodes, 293 research steps, 5207000 rare materials, $39289M, 9221000 materials, 1002 research days (501 days with both slots never idle).
The tree before the redesign: 38 projects, 1962 rare materials, $3774M, 228 research days.

| Category | Lines | Steps | Rare materials | Money | Research days |
|---|---|---|---|---|---|
| Infantry Corps | 3 | 36 | 513000 | $2935M | 115 |
| Armoured Forces | 2 | 23 | 328000 | $1923M | 72 |
| Artillery & Air Defence | 5 | 49 | 591000 | $4265M | 146 |
| Air Assault | 2 | 21 | 279000 | $2113M | 65 |
| Tactical Air | 2 | 24 | 364000 | $3416M | 75 |
| Unmanned Systems | 3 | 33 | 613000 | $3318M | 116 |
| Strategic Air | 4 | 38 | 692000 | $11154M | 123 |
| Navy | 4 | 41 | 567000 | $6140M | 125 |
| Strategic Weapons | 6 | 18 | 925000 | $2875M | 108 |
| Command & Logistics | 5 | 10 | 335000 | $1150M | 57 |

| Plan | Nation | Steps done by day 30 | Of the chosen line by day 30 | Line finished on day | Steps done by day 60 |
|---|---|---|---|---|---|
| Armor power: unlock IFV, Gunship and Rocket Artillery, then the whole Main Battle Tank line | No rare-earth city (2 a day) | 0 of 15 | 0 of 12 (0%) | not by day 60 | 0 of 15 |
| Armor power: unlock IFV, Gunship and Rocket Artillery, then the whole Main Battle Tank line | Typical, one rare-earth city (8 a day) | 0 of 15 | 0 of 12 (0%) | not by day 60 | 0 of 15 |
| Armor power: unlock IFV, Gunship and Rocket Artillery, then the whole Main Battle Tank line | Rich, two rare-earth cities (18 a day) | 0 of 15 | 0 of 12 (0%) | not by day 60 | 0 of 15 |
| Air power: unlock Strike Fighter, UAV and Air Superiority Fighter, then the whole Strike Fighter line | No rare-earth city (2 a day) | 0 of 14 | 0 of 12 (0%) | not by day 60 | 0 of 14 |
| Air power: unlock Strike Fighter, UAV and Air Superiority Fighter, then the whole Strike Fighter line | Typical, one rare-earth city (8 a day) | 0 of 14 | 0 of 12 (0%) | not by day 60 | 0 of 14 |
| Air power: unlock Strike Fighter, UAV and Air Superiority Fighter, then the whole Strike Fighter line | Rich, two rare-earth cities (18 a day) | 0 of 14 | 0 of 12 (0%) | not by day 60 | 0 of 14 |
| Hone what you field: no unlocks; Firepower and Protection 1 and 2 for Infantry and Artillery, then the whole Main Battle Tank line | No rare-earth city (2 a day) | 0 of 20 | 0 of 12 (0%) | not by day 60 | 0 of 20 |
| Hone what you field: no unlocks; Firepower and Protection 1 and 2 for Infantry and Artillery, then the whole Main Battle Tank line | Typical, one rare-earth city (8 a day) | 0 of 20 | 0 of 12 (0%) | not by day 60 | 0 of 20 |
| Hone what you field: no unlocks; Firepower and Protection 1 and 2 for Infantry and Artillery, then the whole Main Battle Tank line | Rich, two rare-earth cities (18 a day) | 0 of 20 | 0 of 12 (0%) | not by day 60 | 0 of 20 |

| Everything, as it opens | Steps by day 30 | Steps by day 60 | Share of the tree by day 60 |
|---|---|---|---|
| No rare-earth city (2 a day) | 0 | 0 | 0% |
| Typical, one rare-earth city (8 a day) | 0 | 0 | 0% |
| Rich, two rare-earth cities (18 a day) | 0 | 0 | 0% |

<!-- BALANCE:END -->

## 6. Balance: what was measured

### 6.1 What nations earn today

Three 60-day games of the economy-v1 rules without a browser (the method of `tools/headless.js`; seeds 12345, 7 and 99; the computer plays all 15 nations; 45 nation-games). Lowest / middle / highest nation:

| Day | Rare materials a day | Money a day (after upkeep) | Projects researched | Rare materials spent on research | Money spent on research |
|---|---|---|---|---|---|
| 10 | 1.7 / 8.4 / 19.1 | 121 / 181 / 555 | 1 / 2 / 3 | 31 / 56 / 87 | 90 / 144 / 252 |
| 20 | 1.5 / 8.4 / 18.5 | 65 / 138 / 460 | 2 / 5 / 7 | 51 / 140 / 219 | 108 / 384 / 552 |
| 30 | 1.6 / 8.2 / 21.1 | 39 / 107 / 359 | 3 / 7 / 10 | 80 / 210 / 369 | 180 / 570 / 834 |
| 60 | 1.5 / 8.4 / 18.4 | -9 / 103 / 337 | 5 / 15 / 20 | 138 / 481 / 698 | 342 / 1,260 / 1,704 |

What this says:

- Rare materials are the limit, as intended. The middle nation earns about 8 a day and puts about 7 a day into research. A nation without a rare-earth city earns under 2 and researches 3 projects in 30 days.
- The middle nation uses about 39 of its 60 slot-days by day 30. The slots are not the limit today; rare materials are.
- No computer player bought a single Mark in 60 days in any of the three games. The rule asks for $300M in hand, and the computer rarely holds that much (middle nation: about $130M). Marks are in practice a player-only bonus today. Putting them in the tree, where the computer researches them like anything else, fixes that.

### 6.2 What the new prices give

The budget simulation in `tools/research-proto.js` plays three kinds of nation through a wish list with two slots, the day gates, the prerequisites and their income. Rare materials for research: 75% of income (the measured share) plus the 40 every nation starts with. Money for research: $25M, $40M and $80M a day plus $150M at the start. It does not model buying rare materials on the market, which today's computer players do when they have the money; a nation that trades for them does better than its row.

The tables are in section 5 (written by the tool). Read them like this:

- **Typical nation** (one rare-earth city): four unit unlocks and 8 of the 12 steps of the tank line by day 30, the line complete around day 46 to 50 (its Generation 3 only opens on day 22). The owner's target, most of one line by day 30, is met at 67%.
- **Rich nation** (two rare-earth cities): the same plan is 92% done by day 30. It can afford a second line by day 60, not a third.
- **Nation without rare earth**: three unlocks by day 30 if it insists on new units, or twelve steps if it hones what it has (Firepower and Protection for infantry and artillery, then tank upgrades). It has a real choice instead of nothing to do.
- **Whole tree**: 12% (typical) to 15% (rich) by day 60. Out of reach in a normal game.

Compared with today: by day 30 the middle nation has 7 of 38 projects (18% of the tree) and 15 of 38 by day 60 (39%); a long game finishes the tree. After the redesign it has 10 to 16 steps of 289 by day 30, and choosing what to research matters all game.

### 6.3 What the tool checks

`node tools/research-proto.js` fails (exit 1) unless:

- every prerequisite is in the same unit line, or both are in the missile line, or it is the Stealth Bomber;
- no node opens before its prerequisite, and every level opens after the one before it;
- every one of today's 38 projects has an equivalent, the equivalent gives at least every stat bonus the project gives today, and unlocks every unit it unlocks today;
- every unit type has a line and a Protection node (for its Marks), and the three level percentages equal Marks II, III and IV.

### 6.4 Open balance questions for the build

- Generations add health, which nothing raises today. Fully researched, a Main Battle Tank goes from attack 14 / defense 8.4 / health 14 today to 16.8 / 11.2 / 21 (after day 22, at a price of 196 rare materials for the whole line). Battles between fully upgraded armies last longer. The build should replay the combat tests and adjust generation health if sieges drag.
- Upgrades described in words rather than a stat (terrain handling, vision, drop range, artillery reach, swarm size) each need a small rule. They are the last phase of the build (section 10) and can be cut one by one without touching the tree's shape.

## 7. Old saves: nothing is lost

Done once when an old save is loaded (a migration next to `ecoMigrate` in `rules/state.js`), then the save is in the new format.

### 7.1 Researched projects

`N.tech` keeps its shape (a map of id to a number), but the number becomes the level. Each of today's projects converts to the nodes below. An entry with `@` adds **one level** to that node; a plain entry sets the node to level 1.

| Today's project | Becomes |
|---|---|
| `inf1` Ceramic Body Armor | `inf_armor`, `at_armor` |
| `inf2` Mechanized Infantry | `inf_g2` (Generation 2), one level of `at_warhead`, `u_ifv` |
| `inf3` Special Forces | `inf_g3` (Generation 3), `u_spec` |
| `tank1` Composite Armor | `tank_armor` |
| `tank2` Smoothbore Main Gun | `tank_gun`, `ifv_gun`, one level of `at_warhead` |
| `tank3` Turbine Engines | `tank_eng` |
| `art1` Counter-Battery Radar | `art_radar` |
| `art2` Rocket Artillery | `art_shell`, `u_mlrs` |
| `art3` Guided Shells | `art_guided` |
| `air1` Jet Engines | `u_jet`, `u_asf` |
| `air2` Precision Munitions | `jet_pgm`, `asf_msl` |
| `air3` Stealth Airframes | `jet_lo` |
| `nav1` Naval Gunnery | `frig_gun`, `crui_gun` |
| `nav2` Carrier Aviation | `u_carr` |
| `asf1`, `awacs1`, `mpa1`, `bomb1`, `jam1`, `swarm1`, `sdrone1`, `heli1`, `para1`, `drone1` | the unit's unlock: `u_asf`, `u_awacs`, `u_mpa`, `u_bomb`, `u_jam`, `u_swarm`, `u_sdrone`, `u_heli`, `u_para`, `u_drone` |
| `bomb2` Strategic Bomber Upgrade | `bomb_up` |
| `bomb3` Stealth Bombers | `u_stealth` |
| `uav2`, `uav3`, `uav4`, `uav5` | `drone_g2`, `drone_g3`, `drone_g4`, `drone_g5` (UAV II to V are the Recon UAV's generations) |
| `log1`, `log2`, `log3`, `nav3`, `msl1`, `msl2`, `msl3`, `sat1` | unchanged: same id, level 1 |
| `eco1`, `eco2`, `eco3` (the removed Economy branch) | unchanged: the nation keeps the bonus, as today |

Every stat bonus is the same or better. The only differences are in the player's favour: Mechanized Infantry also brings +2 health, Assault Infantry +2 health (the generations carry health). The tool proves the "same or better" for all 38 projects.

A converted node keeps its level whatever the new day gates and prerequisites say: an old save on day 5 that has Strategic Bombers keeps them although the unlock now opens on day 6, and a Mark IV unit keeps level 3 without Generation 2.

### 7.2 Marks

`N.mk[t] = m` (Mark II, III, IV) becomes level `m - 1` of both `<t>_fp` (Firepower) and `<t>_pr` (Protection): +12%, +25%, +40% attack and defense, the very factors of `MARK_F`. The AWACS has no attack, so it has no Firepower node and gets Protection only. `N.mk` is then removed.

### 7.3 Things in progress

- **A project running in a slot** keeps running under its old id with its hours left. When it finishes it converts by the table above. It was paid for at the old price; nothing is charged or refunded.
- **A Mark upgrade running in the engineering slot** (`N.eng`) keeps running to the end in the background and then grants the two levels. The screen shows it as a third, small "Engineering (from your earlier game)" bar until it is done. No new one can be started.
- **Saves from before two slots** (`N.rqueue`): today's `rqueueMigrate` runs first, as it does now.

### 7.4 Tests the build must add

- `.test/v4research-oldsave.js`: load a stored economy-v1 save that has projects, Marks, a running project and a running Mark; check every unit's attack, defense, speed and health before and after (never lower), every unit that could be built still can, and the running items finish and convert.
- The existing old-save tests (`save`, `v3air-oldsave`) still pass.

## 8. Computer players

Today (`rules/ai.js`, `aiTurn`): when a slot is free the computer makes a weighted random pick among the open projects, sticks with it for a day (four days for a badly needed counter), buys missing rare materials on the market at up to 1.6 times the base price, and starts it. Weights rise with what the enemy fields. Marks are bought in `rules/tick.js` only with $300M in hand, which almost never happens (section 6.1).

The new rules keep that skeleton and change what is weighed:

1. **Only what is open.** The candidates are the steps whose day has come and whose spine node is researched. Day gates do the pacing; the computer needs no calendar of its own.
2. **Carry today's weights over.** Each node takes the weight of the project it came from (the table in 7.1): the Air Superiority Fighter unlock keeps `asf1`'s weight, Wideband Jamming and the Jammer unlock keep `jam1`'s, the Stealth Bomber keeps `aiStealthOk`, and so on. Nothing about counters (bombers call for fighters, drones for jammers, submarines for patrol aircraft) changes.
3. **Slot 1 thinks about new things, slot 2 hones.** When both slots are free, one pick comes from unlocks, upgrades and generations ("science"), the other from Firepower and Protection ("engineering") if any is open for a unit type it fields. With a single free slot it takes whichever kind is not running. This keeps the computer from sitting on rare materials with an idle slot: engineering steps cost 3 to 8.
4. **Hone what you field.** Engineering and generation weights are proportional to the money value of the units of that type in service (today's Mark rule: `count x unit price`), so the computer improves its big arm first. A generation gets twice the weight of a level once it is open. No $300M threshold.
5. **Do not research what you cannot build.** A line whose unit needs a building the nation has none of (no Naval Yard and no coast, no Airbase, no Airbase II for bombers) is weighted at 0.3 for its unlock and 0 for everything below it until one unit of the type is in service or in a queue.
6. **Rare-poor nations hone.** The existing rule (a project that five days of rare-material income cannot pay for is weighted at 0.35) stays. With unlocks at 19 to 45 and engineering at 3 to 8, a nation without rare earth drifts to engineering by itself and still saves up for one or two unlocks it badly needs.
7. **Finish lines.** Among science picks, a step in a line where the nation already has two or more upgrades gets +50%: the computer ends up with a recognisable speciality instead of one node everywhere.
8. **Saving and buying** (the `rPick` rule, `aiReserve`, the market purchase) are unchanged.

The build should check with `tools/balance.js` and the headless runs that by day 30 the middle computer nation holds 10 to 16 steps, has at least one generation in its main arm, and that the fighter-against-bomber counters still appear (`asf` counts in `tools/balance.js`).

## 9. The screen

The screen keeps its frame from the layout pass (top bar with the two slots, category banners, a tree view) and changes what the tree view shows. All of it is drawing and input in `index.html`; it asks the rules for the tree, the state of each node and the reasons, and gives one order (`startResearch`).

### 9.1 Top: two slots (as today)

SLOT #1 (teal edge) and SLOT #2 (gold edge), side by side. A running slot shows the node's diamond, its name with the level ("Firepower 2 · Main Battle Tank"), the progress bar and the time left; tapping it opens that node in its category. An empty slot says "Choose a project". Under the slots, only while an old save still has one: the small engineering bar of 7.3.

### 9.2 Category list

Ten banners in the order of section 3. Each: diamond icon on the left, name, role line, the category's unit picture between the name and the count (whole, its left edge fading into the banner), and on the right `researched / total steps`, a thin progress bar, a green "N open" chip when something can be started now, and the "Slot #1" / "Slot #2" chips when a project of that category is running. The "Unit upgrades" banner (Marks) goes away. The note under the list about rare materials stays, and adds: "Firepower and Protection cost few rare materials."

### 9.3 Inside a category: the grid

```
 DAY |  Strike Fighter   Air Superiority (elite)
-----+-------------------------------------------
  1  |    <U>              <U>
  3  |    <F>3
  4  |    <P>3
  5  |    <m>              <m>
  7  |    <r>2             <r>2
 10  |    <s> ======>  (solid: to the Stealth Bomber, shown as a tag at the column edge)
 14  |    <G2>             <G2>
```

- **Day column** on the left, sticky. Only days that hold a node get a row (the grid would otherwise be mostly empty), with a thin gap mark where days are skipped. The row of today's day is highlighted and labelled "Today"; rows above it are fully lit, rows below are dimmer.
- **One column per unit line**, headed by the unit's name, its small picture and the elite badge if it has one. Columns are at least 96 px wide; on a phone the grid scrolls sideways under a sticky header and beside the sticky day column.
- **Nodes are diamonds** on the row of their day (a levelled node on the row of its first level). A solid line runs down the spine: Unlock to Generation 2 to Generation 3. Upgrades hang off the spine to its left and right with short elbow lines, so a row can hold two nodes of one line.
- **Generation diamonds are larger** and hold the unit's picture; upgrades hold a white icon.
- **Sideways branches**: a dashed line from the parent unit's unlock to the related unit's unlock (family, no requirement); a solid line for a real requirement. A requirement from another category (the Stealth Bomber needs Stealth Airframes from Tactical Air) is a tag on the node, "also needs Stealth Airframes (Tactical Air)"; tapping it jumps there.

### 9.4 Node colours and badges

| State | Look |
|---|---|
| Researched (all its levels) | **blue** diamond, check mark |
| Can be researched now (day reached, spine node researched, not running) | **green** diamond. Bright green when you can also pay for it; green with a small coin mark when you cannot yet |
| Locked (day not reached, or the spine node is missing) | **grey** diamond, a lock; its row is its day and the spine line shows what it needs, so under it only its name (and the day of a later level, or "Needs Generation 2" for level 3) |
| Partly levelled | blue, with the badge showing `2/3`; a green ring around it when the next level is open |
| Running | the slot's colour (teal or gold) as a ring that fills with progress |
| Waiting for the other slot | green with a clock mark |

- **Level badge**: a small number in the lower corner of a levelled node: the number of levels while none is researched, `done/total` after.
- **Elite badge**: a star between two wings in the upper corner of the unlock diamond of an elite unit, and beside its name in the column header.
- Colour is never the only signal: check mark, lock and ring carry the same meaning for players who cannot tell blue from green.

### 9.5 Detail card

Tapping a node selects it (it does not start it) and opens the card: at the side on a wide screen, as a bottom sheet on a phone.

- Picture or icon, the name, the unit and category, the elite badge.
- **What it does**, in words and numbers. For a stat: before and after for your nation ("Attack 6 to 9").
- For a levelled node: one line per level with its day, effect, price and time; researched levels ticked, the next one highlighted.
- **Price** with each good coloured red when you are short, and how many days of income the missing rare materials are (as the list note does today).
- **Time**: research days, already adjusted for the doctrine.
- **Needs**: the day ("Opens on day 12, in 3 days") and the spine node, each ticked or not.
- For a generation: the old and the new picture side by side.
- The button: "Research in slot #1" / "#2", or the reason it cannot start, from the rules (`researchWhy`): "Opens on day 12", "Needs Generation 2", "Both slots busy", "Needs 14 more rare materials", "Running in slot #2".

### 9.6 Pictures and icons

- Unit diamonds use the unit's picture through the existing `unitPic`. If the unit-display job's code-drawn unit icons land first, the unlock and generation diamonds use those (a clearer shape in a small diamond) and the detail card keeps the photo.
- Generation pictures: the key `u-<unit>-<generation>` (for example `u-tank-2`). Until that art exists the lookup falls back to the unit's current picture, and the diamond shows a small "II" or "III" so the generation still reads. (Section 14 plans four looks per unit by research level instead of generation pictures.)
- White upgrade icons, all our own drawings, added to the existing `RGLY` set: damage (crosshair burst), health (shield), speed (chevrons), vision (eye), range (arc with arrow), terrain (peak with track), air-transportable (parachute), carrier operations (deck with hook), build (wrench and clock), more missiles (three darts), generation (stacked chevrons).

### 9.7 Rules stay out of the screen

The screen never decides anything. It reads `RNODES` (the tree), and asks the rules: the level a nation has, whether a step is open, why not, its price and time. This is today's split (`researchWhy`, `canResearch`, `startResearch`, `techCost`) with a level added.

## 10. Build plan

In phases, each one playable and committed on its own, the dev build only.

1. **Data and rules, no screen change.** `rules/data.js`: the tree as `RNODES`, built from the compact line list of `tools/research-proto.js` (the prototype's builder moves into the rules; the tool then imports it and keeps its checks). `rules/research.js`: levels (`rLevel(n, id)`), day gates, the spine rule, a slot holds `{id, lv, h, h0}`. `rules/state.js`: `st()` sums flat bonuses over levels and applies the two percentages; `unlocked()` reads the unlock node; the migration of section 7. `has(n, oldId)` keeps working for the old ids through the table of 7.1 while call sites move (`rules/air.js` UAV levels and bomber range, `rules/ai.js`, `rules/movement.js`). Marks code removed. Tests: the old-save test of 7.4, `node tools/headless.js --check`, `tools/split-lint.js`.
2. **Computer players** (section 8), measured with the headless runs and `tools/balance.js`.
3. **The screen** (section 9): category list, grid, colours, badges, detail card. Tests: `tut` and `book` (the tutorial and the field manual name research), `.test/con-verify.js`, a new `.test/v4research.js` that clicks through a category, starts a project in each slot and checks the colours.
4. **Worded upgrades**, one small rule each (terrain handling, vision, drop range, artillery reach, swarm size, sonar, repairs aboard a carrier, missile range and speed). Each can ship or be cut alone.
5. **Art**: generation pictures, as they arrive.

Save format: `N.tech` values become levels; `N.mk` and `N.eng` go; the save version rises by one.

## 11. Later (not in this plan)

- **Officers.** We already have commanders (`rules/combat.js`: up to three per nation, $80M each, five traits, three ranks, attached to a force). Officers as Conflict of Nations has them are units of their own, one per branch, with health and damage upgrades; that is a new unit type and is listed in section 12. A smaller step that fits the existing system and could go into Command & Logistics later: "Staff College" (a fourth, then a fifth commander) and "War College" (new commanders start as General).
- **Seasons** (seasonal special units): no system to hang it on. Not planned.
- **Loadout** (temporary boosts, ammunition types with levels): no system today. It would be a new mechanic (a force carries one ammunition type, bought per battle or per day). Not planned.
- **Chemical and nuclear protection** upgrades: the icon is reserved; the upgrade only makes sense once those warheads exist (section 12).
- **Carrier-capable** as an upgrade: today every air wing may land on a carrier. Making it something to research would take away what players can do now, so the tree had "Flight-Deck Crews" on the carrier's own line instead (replaced by Close-In Defence after the upgrades review, docs/RESEARCH-UPGRADES.md). If the owner wants carriers limited to naval aircraft, that is a rule change to approve first.

## 12. NEEDS OWNER APPROVAL

Nothing in this section is in the tree above or will be built in this run. Each item is a new unit type, a new weapon, or a balance change large enough that the owner should say yes first. Stats are proposals in the form of `rules/data.js UNITS` (money in $M; build time in hours; attack / defense / health / speed as for today's units).

### 12.1 Balance changes inside this plan

These are part of the design above; say no to any of them and the tree still works.

| Change | Today | Proposed |
|---|---|---|
| Unit unlocks get a first day | every unlock can be started on day 1 | Interceptor, Strike Fighter, IFV, Attack Helicopter, Recon UAV, Cruise Missile day 1; Maritime Patrol day 2; Paratroopers, Jammer day 3; Special Forces, Air Superiority Fighter, Swarm Drones day 4; Rocket Artillery, AWACS day 5; Heavy Bomber, Strike Drone, Ballistic Missile day 6; Aircraft Carrier day 7; Stealth Bomber day 14. Setting every unlock to day 1 is a one-number change per line |
| Marks become research | a third, separate slot; no computer player uses it | Firepower and Protection in the two research slots |
| Generations | none | 24 lines get a Generation 2, infantry and tanks a Generation 3; mostly health |
| IFV, Special Forces, Rocket Artillery | at the end of chains (76, 169 and 82 rare materials) | stand-alone unlocks (20, 25 and 25) |
| Size of the tree | 38 projects, a long game finishes it | 289 steps, 12 to 15% reachable by day 60 |

### 12.2 New ground units

| Unit | Class | Price | Oil / mat / iron / elec / rare | Manpower | Atk / Def / Health / Speed | Build | Upkeep | Needs | First day | Role |
|---|---|---|---|---|---|---|---|---|---|---|
| Armoured Personnel Carrier | armored | $24M | 3 / 3 / 5 / 0 / 0 | 10k | 2 / 4 / 11 / 7 | 30 h | 1.5 | Army Base I | 1 | cheapest armor: carries and shields infantry, weak punch. The IFV would move to day 2 |
| Tank Destroyer | armored | $36M | 5 / 4 / 9 / 0 / 0 | 9k | 5 / 3 / 11 / 6 | 42 h | 2.5 | Army Base I | 1 | 2.2x damage to armor, 0.6x to infantry; cheaper than a tank, loses to infantry |
| Towed Artillery | soft | $24M | 1 / 3 / 5 / 0 / 0 | 10k | 5 / 2 / 7 / 3 | 30 h | 1 | Army Base I | 1 | cheap guns, 1.4x to infantry, slow and fragile. Mobile Artillery would move to day 3 |
| Anti-Aircraft Gun Vehicle | soft | $30M | 2 / 4 / 4 / 2 / 0 | 8k | 4 / 3 / 9 / 5 | 36 h | 1.5 | Army Base I | 1 | 2.2x to aircraft, 2x to swarm drones, short reach (its own province only). Mobile SAM would move to day 2 |
| Scout Vehicle | armored | $26M | 3 / 3 / 4 / 2 / 0 | 6k | 3 / 2 / 8 / 9 | 30 h | 1.5 | Army Base I | 4 | fast eyes: sees one province farther, captures empty land quickly, folds in a fight |

### 12.3 New aircraft

| Unit | Class | Price | Oil / mat / iron / elec / rare | Manpower | Atk / Def / Health / Speed | Range | Build | Upkeep | Needs | First day | Role |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Scout Helicopter | air | $34M | 5 / 5 / 0 / 4 / 0 | 4k | 3 / 3 / 7 / 13 | 6 hexes | 36 h | 2.5 | Airbase I | 1 | cheap spotter and infantry hunter (1.3x to infantry, 0.8x to armor) |
| Naval Helicopter | air | $52M | 8 / 7 / 0 / 8 / 0 | 5k | 5 / 3 / 9 / 12 | 7 hexes | 54 h | 4 | Airbase I, or a carrier | 2 | 2.2x to submarines, finds submerged submarines in its sea zone and the next |

### 12.4 New ships

| Unit | Class | Price | Oil / mat / iron / elec / rare | Manpower | Atk / Def / Health / Speed | Build | Upkeep | Needs | First day | Role |
|---|---|---|---|---|---|---|---|---|---|---|
| Patrol Boat | naval | $28M | 3 / 3 / 6 / 1 / 0 | 3k | 3 / 3 / 8 / 7 | 36 h | 1.5 | Naval Yard I | 1 | coastal waters only (sea zones next to land); cheap convoy escort and coast guard |
| Destroyer | naval | $60M | 8 / 8 / 16 / 6 / 0 | 7k | 6 / 5 / 17 / 6.4 | 78 h | 4 | Naval Yard II | 2 | between Frigate and Cruiser: 1.2x to ships, 1.4x to aircraft, 1.8x to submarines |
| Ballistic-Missile Submarine | naval | $150M | 8 / 14 / 26 / 14 / 8 | 8k | 2 / 3 / 14 / 5 | 132 h | 7 | Naval Yard III | 5 | hidden like the Attack Submarine; carries two sub-launched ballistic missiles; nearly helpless in a fight |

### 12.5 New weapons

| Weapon | Price | Oil / mat / iron / elec / rare | Build | Range / speed / power | Needs | First day | What it does |
|---|---|---|---|---|---|---|---|
| Sub-launched cruise missile | $72M | 10 / 10 / 4 / 10 / 4 | 36 h | 22 hexes / 9 / 7 | Cruise Missiles; an Attack Submarine carries two | 4 | a Cruise Missile fired from a submarine's sea zone; the launch reveals the submarine for 12 h |
| Sub-launched ballistic missile | $170M | 20 / 26 / 10 / 18 / 10 | 72 h | 70 hexes / 22 / 14 | Ballistic Missiles and the Ballistic-Missile Submarine | 8 | a lighter Ballistic Missile with no silo to find and strike first |
| Chemical warhead | +$40M on a missile | + 4 rare | +12 h | the missile's own | Cruise Missiles | 3 | 60% of the blast, no building damage, and a gas cloud for 12 h: forces in the province lose 4% health an hour and fight 20% worse; morale falls; relations with every nation drop. A "protection" upgrade in each ground line would halve it |
| Tactical nuclear warhead | +$220M on a missile | + 20 rare | +36 h | the missile's own | Chemical warhead research | 5 | three times the blast, one or two building levels destroyed, the city loses population, radiation for 48 h (half the gas effect), a heavy hit to relations with everyone |
| ICBM | $420M | 30 / 40 / 16 / 30 / 24 | 144 h | whole map / 30 / 40 | Ballistic Missiles, the nuclear warhead and a Missile Silo III | 12 | the top of the missile line: nuclear only, reaches anywhere, hard to intercept (shield at half effect). Research: 10 days, about 110 rare materials |

The strike-effects work already draws chemical, tactical nuclear and ICBM blasts ("effects only for now" in RELEASES.md); these rows are the rules those effects are waiting for. Chemical and nuclear weapons change the tone of the game and the diplomacy rules, so they want a decision of their own, not a line in a research plan.

### 12.6 Officers

One officer per branch (ground, mechanized, armor, air, naval), each a unit of its own that travels with a force: about $120M, 6 days to appoint, one of each at most, health 12, no attack of its own, +15% attack and defense to its branch's units in the same force, with two researchable levels each of "command" (+5% more per level) and "protection" (health +4 per level). Lost if the force is destroyed; appointed again after 5 days. This overlaps with today's commanders (traits and ranks earned in battle); the owner should choose between replacing commanders, keeping both, or the smaller "Staff College" step of section 11.

### 12.7 Elite units as units of their own

The reference lists an elite helicopter, an elite fighter and an elite submarine as separate units. This plan marks four existing units as elite instead. New elite units (for example a stealth attack helicopter or a quiet hunter submarine) would each be a new unit type with its own art; none is proposed until the owner asks for them.

## 13. As built

What the build does differently from, or adds to, the plan above.

- **Health.** A generation's health is taken as less damage: the damage a unit type takes is multiplied by `base health / researched health` (`hurt()` in `rules/combat.js`). Wounds stay in the unit's base health, so health bars, repairs, merging and old saves need no change. A tank with +4 health (14 to 18) takes 22% less damage.
- **Save format.** The save keeps version 4. A save made under the new tree carries `S.rsv = 2`; one without it is converted once on load (`researchMigrate` in `rules/research.js`). `N.mk` goes; `N.eng` is only ever read from an old save, runs to its end and then gives its two levels.
- **`has(n, id)`** means "holds node `id` at any level". No call site uses an old id any more, so there is no translation table at run time; `R_LEGACY` is used only by the conversion and by a project that was still running in a slot.
- **Rows.** The grid has a row for each day that holds a diamond (a levelled node sits on the day of its first level), not for every day a later level opens; the later levels' days are in the detail card.
- **Lanes.** Inside a column the spine (unlock, generations) is the middle lane, Firepower hangs to its left, Protection to its right, upgrades alternate. A family tie is a dashed line over the top of the columns; the Stealth Bomber's requirement inside Strategic Air is a solid line, its requirement from Tactical Air a tag on the node and a link in the card.
- **Worded upgrades** (phase 4) are all in, one small rule each in `rules/research.js` (`multO`, `rTrainF`, `rDrilled`, `rSpecTerr`, `rSightF`, `rRangeKm`, `rSamNear`, `rJamF`, `rPack`, `rKoHours`, `rAdF`, `rBombF`, `rMpaR`, `rMpaH`, `rAewR`, `rAewF`, `rDeckRate`, `mslOf`, `rShield`, `rSatMax`, `rSatR`, `dropOnly`, `dropRange`). Rough-ground training applies to a force made up only of trained types. "Sees half a province farther" is a sight radius of 1.3 legs instead of 0.8.
- **Computer players.** As section 8, with two softenings: a line whose unit needs a kind of building the nation has none of at any level (not "no Airbase II") is the one that is held back, so bombers and fighters are still researched before the bigger airbase is built; and upgrades of a unit type the nation does not field are weighted at a quarter rather than zero.
- **Generation pictures.** The Heavy Bomber's generation 2 uses the second bomber picture and UAV IV the armed UAV picture, as before. Every other generation shows the unit's picture in a new paint scheme (generation 2 desert, generation 3 dark grey: `rGenTone` in `index.html`) beside the "II" / "III" tag, in the tree and side by side in the detail card, until its own art (`u-<unit>-<generation>`) exists.
- **Repair 1 (the review of the first build).**
  - **Day 1.** More opens on day 1 so most categories have something to start: the first upgrade of most standard-issue lines (Ceramic Body Armour for both infantry lines, Composite Armour, Counter-Battery Radar, the Frigate's Naval Gunnery) and the unlocks of the Attack Helicopter, the Recon UAV and Cruise Missiles; Maritime Patrol on day 2, the Submarine's Heavy Torpedoes on day 2. On day 1, nine of the ten categories have an open step; Strategic Air opens on day 2.
  - **Command & Logistics** has two levels for each doctrine (Motorized Supply 30% faster, Combat Engineers capture 40% faster and roads 35% cheaper, Amphibious Doctrine full strength on the first day ashore, Field Hospitals 20% less damage; days 10 to 13). The rules read the level (`rMoveF`, `rCapF`, `rRoadF`, `rLandF`, `rHospF` in `rules/research.js`). The screen shows the four in two columns, Logistics and Operations, with a card of their levels beside each diamond; no line joins them, since none needs another.
  - **Old saves with a queued project** (`N.rqueue`, saves from before two slots) are read after the conversion (`rqueueMigrate` now runs after `researchMigrate`): an old project becomes the first of its new nodes that can start, which starts in slot #2; when none can (its day has not come, the money is short), a person's nation gets a dispatch that names the new node and why.
  - **Computer players.** A nation that flies Heavy Bombers weighs the Strategic Bomber Upgrade at 30 or more (it was about 2 against about 100 in all), one that has the Heavy Bomber but flies none yet at 16 with an Airbase II (6 without), and Stealth Airframes at 8 once it has the upgrade. A generation of a unit type that makes up a fifth or more of the forces is saved for (three days: recruiting holds its price back, its goods may be bought at up to twice the base price), and a slot no longer sits idle while the pick waits: with both slots free one takes a cheaper step, with one free a pick that is not saved for lets a cheaper step have it, and no step eats the goods a saved-for pick needs. Measured over three seeds (12345, 7, 99), headless: on day 30 the middle nation holds 15 to 16 steps and 12 to 13 of the 15 nations hold a generation (4 to 5 before). By day 60: 1, 5 and 3 nations hold the Heavy Bomber (4, 5 and 2 before), the Strategic Bomber Upgrade is in 2 nations on seed 7 (from day 45) and in none on the other two, Air Superiority Fighters in 5 to 7 (6 to 12 before), and no nation has the Stealth Bomber yet. The bomber line is now held back mostly by how few nations take the Heavy Bomber itself, a question for the next balance pass. About 30% of the computer's slot-hours are still idle by day 30, mostly for want of materials.
  - **Screen.** Category banners show an aerial photo of the branch's ground (the building pictures) under a slate wash, with the unit picture and a short role line on phones. In a category the top is compact (on a wide screen the two slots sit in the title band) and rows are 84 px (74 on a phone), so a 1280 x 720 laptop shows four to five day rows. Names wrap at spaces only; phones show short names (`RSN`) instead of icons alone; every kind of upgrade has its own white icon; locked nodes no longer repeat the row's day or the line's prerequisite. Unit diamonds are upright and cropped to fill the diamond (one soldier of the squad pictures). The spine is blue only below a researched spine node. Column headers keep the elite badge and the step count on phones; an arrow shows when more columns wait to the right. The first-time research tip sits under the slots instead of over the tree. With nothing selected, the side pane lists what to research next in that category. On a phone a selected node scrolls clear of the bottom sheet.
- **Banners and small repairs (the owner's follow-up).**
  - **Banners** are dark steel: a steel-grey to charcoal gradient with a fine grain drawn in code (SVG noise and brushed lines), a faint wash of the category's own colour from the left that also tints the diamond, a thin gold line along the foot and dark seams between the rows (the bright dusk gradient, the light separators and the aerial photos are gone). Each banner shows one unit picture, `assets/art/rb-<category>.webp`, cut from the unit's 512 px picture, turned to face the name and 176 px high (sharp at 2x) by `tools/prep-banners.py`: whole inside the banner, between the name and the count (it takes the room the name leaves, so it never covers either; a long name takes two lines on a phone), its left edge fading into the steel, with nothing over it. Pictures: Infantry Corps the infantry squad, Armoured Forces the Main Battle Tank, Artillery & Air Defence Mobile Artillery, Air Assault the Attack Helicopter, Tactical Air the Air Superiority Fighter, Unmanned Systems the Strike Drone, Strategic Air AWACS (no Heavy or Stealth Bomber picture exists yet), Navy the Aircraft Carrier, Strategic Weapons the Ballistic Missile, Command & Logistics the supply truck.
  - **Later levels after Generation 2.** A later level of an upgrade dated after its line's Generation 2 now needs Generation 2 too, as section 2.4 says (before, only a node's first level was checked): Rough-Ground Drills 2 and Rapid Mobilisation 2 need Mechanized Infantry, Drop Tanks 2 the Interceptor's Generation 2 (`rq` on the level in `rules/data.js`, read by `rReqs`).
  - **Phone grid.** A side diamond at the grid's outer edge writes its name inward from that edge, so no name in the first column runs under the sticky day column ("Mobilisation" read "obilisation"); a day-1 upgrade beside an unlock in the last column moves to the inner side when that side is free, so its diamond is not pushed off the screen (Composite Armour).
- **The CoN screen (RESEARCH-CON, owner 2026-11-15 and 2026-11-18; replaces the layout of section 9 and the screen notes above).** The top is a RESEARCH banner in the nation group's colour (`docs/DOCTRINES.md` section 1) with the group's emblem in a white diamond, and two SLOT boxes. A category shows a calendar column with only the days that hold a node, plain column names (short names on a phone, the elite star kept), one column per line with one straight line down it and one node per cell: when a line has two nodes on one day, the upgrade takes a second row of that day (`rkLayout` in `index.html`). Diamonds are blue (researched; a levelled node with its next level not open), green (its day has come and the step before it is done; also while it runs) or grey; no labels, locks or badges. Units show their side-view cut-out, every other node one white symbol per kind of upgrade drawn in code (`RK_SYM`); categories have white silhouettes drawn in code (`RK_CAT`). A glowing today line sits under today's rows with a tinted band above and the rows below dimmed; a category opens with it in view. Family and cross-line connectors are gone; the card lists every need (with the jump to another category). Tapping a node opens the card over the tree, laid out like the CoN unit card: "<model> LVL. <n>" (the level the step brings the unit to, section 14.1; model names from `UNIT_NAMES`), the note, UNLOCKS, the unit box with rank chevrons by look, the emblem stripe of every group that fields that model, the scene with a blue monitor tint and scanlines drawn in code, the description (what it does, before and after, every level, the needs), the costs, the time and START (the card closes when it starts). The group data (`NGROUPS`, `ngroupOf`, `UNIT_NAMES`, `unitModel` in `rules/data.js`) is names, colours and emblems only: the doctrine rules are not built. Pictures: `ulArt` / `unitLookArt` (unit type + nation + level -> side and scene picture) give the picture names `ul-<unit>-<group>-<look>-<side|scene|top>` of the table `UL_CELL` (the atlas cells; `tools/build.js` and `tools/mkpage.sh` write the table into the page from the atlases present, see section 14's file notes), falling back to the group's nearest earlier look and then to today's picture (`ri-u_<unit>`). Tests: `.test/research-con.js`, `.test/v4research.js`.

## 14. Unit looks by research level

**Status: plan only, nothing built, no picture made yet.** The owner's idea from 9 November, rewritten on 18 November 2026 to the owner's decisions of that day: **3 looks per unit, each look a new generation that replaces the old model; every nation group has its own design for every unit; the same pictures everywhere (research card, army bar, map).** Level 8 keeps the level 7 look. No picture is generated until the owner approves the exact prompts and the tank sample (section 14.10 and `docs/UNIT-LOOKS-PROMPTS.md`).

### 14.1 What a unit's research level is

The tree has no single "unit level" today: each unit has a column (its line) with an unlock, upgrades, Firepower and Protection levels and one or more Generations. The rule that fits all of it:

**A unit's research level = 1 + every research step your nation has done in that unit's own line, up to 8.**

- The unlock is level 1 (a standard-issue unit, known from day one, starts at level 1 too).
- Every researched step in the line adds one: each upgrade level, each Firepower and Protection level (Firepower 1, 2 and 3 are three steps), each Generation.
- The order does not matter: Firepower 1 and Ceramic Body Armour make level 3 just as Composite Armour and Wide Tracks do.
- Steps outside the line (the missile line, Command & Logistics, another unit's line) do not count.
- Level 8 is the top: more steps keep level 8.

Why this rule: it is one sentence, it never goes down, every step a player buys shows on the unit, and it needs no new research, no new price and nothing new in a save (it is worked out from the research a nation already holds). It matches the owner's "as it upgrades through research".

| Unit research level | Look | What it is |
|---|---|---|
| 1-3 | look 1 | the oldest model of the group's family |
| 4-6 | look 2 | a new generation |
| 7-8 | look 3 | the newest generation |

**Why 1-3, 4-6, 7-8.** The owner's rule is three looks spread across the 8 levels. 3 + 3 + 2 is the only even split of 8 with the shorter span last, and it puts the newest look where it is hardest to reach (level 7 needs six steps in one line). The code gives no reason to split differently, **except the Recon UAV**.

**The Recon UAV is the one exception.** Its levels already are its generations (UAV I to V; `uavLv` in `rules/air.js` counts the Generation steps in a row, and the unit has only 5 levels). It carries weapons only from UAV IV, and the game already switches to the armed picture there (`artT` in `index.html`). So its looks follow the generations: **look 1 = UAV I-III (unarmed), look 2 = UAV IV (the first armed one), look 3 = UAV V.** An unarmed UAV never shows weapons.

**Level 8 is reachable for every unit.** Every line has at least 7 steps after its unlock (the AWACS exactly 7, so its level 8 needs its whole line). Look 3 starts at level 7 (six steps after the unlock). The days below assume money and slots are no limit; a real nation that puts most of its research into one line reaches look 3 in that line around day 15 to 25 (section 6.2: a typical nation does 8 of the 12 tank steps by day 30). The day of level 4 (look 2) is not worked out yet: it falls between the days the earlier four-look plan gave for levels 3 and 5, shown here as a range; the build prints the exact day from the tree.

| Unit (unlock day) | Picture today (replaced) | Steps after unlock | Level 4 (look 2) comes between day | Level 7 (look 3) from day |
|---|---|---|---|---|
| Motorized Infantry (1) | `u-infantry` | 13 | 3 and 5 | 9 |
| Anti-Tank Infantry (1) | `u-missile-launcher` | 11 | 3 and 5 | 10 |
| Special Forces (4) | `u-special-forces` | 11 | 7 and 8 | 13 |
| Paratroopers (3) | `u-infantry` (shared) | 9 | 6 and 12 | 13 |
| Infantry Fighting Vehicle (1) | `u-light-armor` | 10 | 4 and 8 | 10 |
| Main Battle Tank (1) | `u-tank` | 12 | 3 and 7 | 10 |
| Mobile Artillery (1) | `u-artillery` | 10 | 3 and 8 | 11 |
| Mobile SAM (1) | `u-anti-air` | 10 | 4 and 7 | 10 |
| Mobile Jammer (3) | `u-anti-drone` | 9 | 6 and 12 | 13 |
| Rocket Artillery (5) | `u-rocket-artillery` | 9 | 8 and 12 | 15 |
| Attack Helicopter (1) | `u-attack-heli` | 10 | 4 and 8 | 11 |
| Interceptor (1) | `u-jet` | 10 | 4 and 7 | 11 |
| Strike Fighter (1) | `u-strike-fighter` | 11 | 4 and 7 | 10 |
| Air Superiority Fighter (4) | `u-air-superiority` | 10 | 7 and 10 | 14 |
| Recon UAV (1) | `u-uav-recon` | 10 | by generation, see 14.1 | by generation |
| Swarm Drones (4) | `u-swarm-drone` | 10 | 7 and 9 | 14 |
| Strike Drone (6) | `u-strike-drone` | 10 | 9 and 12 | 15 |
| Maritime Patrol Aircraft (2) | `u-naval-patrol` | 10 | 5 and 10 | 12 |
| AWACS (5) | `u-awacs` | 7 | 9 and 15 | 17 |
| Heavy Bomber (6) | `u-heavy-bomber` | 9 | 9 and 11 | 16 |
| Stealth Bomber (14) | `u-stealth-bomber` | 8 | 17 and 21 | 24 |
| Frigate (1) | `u-corvette` | 10 | 3 and 6 | 10 |
| Cruiser (1) | `u-destroyer` | 9 | 3 and 10 | 11 |
| Attack Submarine (1) | `u-submarine` | 11 | 3 and 7 | 10 |
| Aircraft Carrier (7) | `u-carrier` | 10 | 10 and 13 | 16 |

### 14.2 Looks and Generations: one system

Generations (section 2.1) were to bring their own pictures, `u-<unit>-<generation>`, none of which exist (the tree shows today's picture with a "II" or "III" tag). Two picture systems would mean two sets of art and two rules for the same unit. **The three looks replace the generation pictures.** A Generation stays a research step with its stats; it counts as one level like any other step (it is usually a line's 5th to 9th step, so it mostly arrives together with look 2 or 3). The planned `u-<unit>-<generation>` files, the Heavy Bomber's separate generation-2 picture (the "Pictures still missing" item in `docs/QUEUE.md`) and its `bomb2` picture key are dropped. The tree's `ri-u_<unit>` unit scenes (the "Today / Generation II" figures on a generation card) show the unit's look picture instead; no picture cost.

### 14.3 Which units get looks

All 25 unit types in `rules/data.js UNITS`, in **24 picture sets**, each set drawn **5 times** (once for each of the five nation groups, `docs/DOCTRINES.md`) with **3 looks**: 24 x 5 x 3 = **360 pictures**, plus the five unique units of `docs/DOCTRINES.md` section 4, one picture each: **365 pictures**.

- The 24 sets: Motorized Infantry, Anti-Tank Infantry, Special Forces, Infantry Fighting Vehicle, Main Battle Tank, Mobile Artillery, Mobile SAM, Mobile Jammer, Rocket Artillery, Attack Helicopter, Interceptor, Strike Fighter, Air Superiority Fighter, Recon UAV, Swarm Drones, Strike Drone, Maritime Patrol Aircraft, AWACS, Heavy Bomber, Stealth Bomber, Frigate, Cruiser, Attack Submarine, Aircraft Carrier.
- **Paratroopers** share the Motorized Infantry pictures (owner, 18 November), each look picked by the Paratroopers' own level.
- **Missiles** (`u-cruise-missile`, `u-ballistic-missile`, `u-icbm`) get names only, no pictures (owner, 18 November).
- Not units, so no looks: `u-cargo-ship` (trade ships), `u-supply-truck` (the Command & Logistics banner), `u-transport-heli` (the paradrop transport), `u-drone` (the old quadcopter, a spare picture).

### 14.4 Where the looks show

Every unit shows the look of **its owner's** level and **its owner's group**: your tanks show your look, an enemy's tanks show the enemy's (the army bar already tells a foe's research, as "II F2 P1"). **The same picture is used everywhere** (section 14.8 shows why that works): a US/NATO level-5 tank is the same tank in research, in the army bar's details and on the map.

- **Map.** From the zoom where forces stand as pictures (the crossover zoom), each vehicle, aircraft and ship picture is its look; aircraft in flight and parked too (aircraft in flight show the picture from a much farther zoom, hexPx 14). Farther out the counters keep their drawn white icon. The infantry types (Motorized Infantry, Paratroopers, Anti-Tank, Special Forces) stand on the map as small 3D soldiers, not pictures, so their looks show in the panels only (newer kit on the 3D soldiers could be drawn in code later, at no picture cost).
- **Army bar.** The diamonds keep the drawn white silhouettes (at 26 px a picture does not read). Tapping a diamond opens the unit's details: its look picture goes there as the 72 px portrait, with "Look 2 of 3 - level 4". (If the owner prefers the picture in the diamond itself, it is a small change.)
- **Unit cards in the Mobilize list and the air wing header** (the places that show a unit's portrait): the look your units have now; a card for a unit you are about to build shows the look it will have (your current level).
- **Research tree.** The unit's own diamond at the top of its column and the small picture in the column header show your current look, with the look number in a corner from look 2 on. Every look is the new cut-out picture, nose up, on the diamond's backdrop (the `ri-u_*` unit scenes no longer show for units). Tapping the unit's diamond opens its card with **all three looks side by side**, each with its levels ("levels 4-6"), yours ringed, and "2 more steps in this line for the next look". When the next step in a line would bring a new look (you are at level 3 or 6), every open step in that column carries a small "new look" mark. Generation diamonds keep their picture and "II"/"III" tag.
- A look whose picture does not exist yet shows the nearest earlier look, and a unit with no look-1 picture of its group shows today's picture, so the game works with any part of the art.

The looks change no numbers: attack, defence, health and speed come from the research exactly as today.

### 14.5 How the pictures are made

- **Tool:** `tools/gen-art.py` on Gemini (Nano Banana 2.1, 1K square), **batch mode** (half price), **one try per picture**, no automatic retry. Every call is logged in `assets/art-src/gen-art-log.jsonl`. `--dry-run` (or `--print`) prints every prompt and its attached pictures and sends nothing.
- **Each look is drawn fresh, as a new generation, not edited from the look before.** Look 1 of a group is drawn from its prompt with two anchor buildings attached (army base 1, naval yard 1) as style references only. Looks 2 and 3 are drawn from their prompts with the group's look 1 attached, only to keep the camera, size, framing, light, paint and family look; the prompt says to draw a new, clearly newer model. So one batch holds all look 1s, the next all looks 2 and 3.
- **One camera for every unit picture:** exactly straight down, nose up, the unit's length about 90 percent of the picture's height, on the plain light grey background, in the building style (`STYLE_V2_UNIT` in gen-art: `STYLE_V2` with only the camera and framing sentences changed). Reason in 14.8.
- **Family look, not a copy:** each group's pictures carry the look of its equipment (`docs/DOCTRINES.md` section 8) but are original designs, never one real vehicle line for line (Art Bible).
- **The Gemini check on every picture** (`--review`, Art Bible "Making pictures: the Gemini check"): PASS or FLAG with reasons, written to the log and a `.review.txt` file; it only flags, nothing is redone without the owner's word.
- **Files:** `assets/art-src/ul-<unit>-<group>-<look>.png` (raw; groups `nato`, `east`, `china`, `europe`, `export`), cut out by `tools/prep-art.py` (no API call; the plain grey background is removed) into `assets/art/u-<unit>-<group>-<look>.webp` (512 px) and `i-...` (128 px icons), with their measured boxes in `PICBOX`. Loaded only when some nation on the map needs that look.

Generation arc, per unit (the same arc in every group; each group draws it in its own family look). Look 1 is the plain older model of the family; looks 2 and 3 are:

| Unit | Look 2 (levels 4-6) | Look 3 (levels 7-8) |
|---|---|---|
| Motorized Infantry (and Paratroopers) | new modular kit: visored helmets, digital camouflage, compact rifles with optics | light powered exoskeleton frames, sealed helmets with built-in displays |
| Anti-Tank Infantry (missile carrier) | a new armoured vehicle with an enclosed box launcher holding more missiles | a low, angular stealthy launcher vehicle with more tubes |
| Special Forces | dark digital camouflage, integrated radios and optics | sealed helmets, adaptive-camouflage suits |
| Infantry Fighting Vehicle | a larger new hull with an unmanned turret | an angular low-signature hull with active-protection sensors |
| Main Battle Tank | a new tank: lower, angular turret, active-protection launchers | an unmanned low turret, the crew in the hull, flat angular armour, built-in sensors |
| Mobile Artillery | a new self-propelled gun with an automated turret | a fully automated, unmanned turret with a longer barrel on an angular hull |
| Mobile SAM | a new vehicle with a flat phased-array radar panel | an angular stealthy launcher with radar panels built into its sides |
| Mobile Jammer | a new vehicle with a large dish array | flat conformal antenna panels on an angular hull |
| Rocket Artillery | a new vehicle with two enclosed pods | an automated launcher, angular low-signature cab |
| Attack Helicopter | a new, angular airframe with weapons carried inside | a compound helicopter with a pusher propeller and a faceted stealthy body |
| Interceptor | a new, larger twin-engine airframe | a tailless, faceted near-future fighter |
| Strike Fighter | a new airframe with an internal weapons bay | a tailless, faceted strike aircraft |
| Air Superiority Fighter | a new airframe with canted tails | a tailless, wide-body near-future fighter |
| Recon UAV | today's armed UAV (UAV IV) | a jet-powered flying-wing UAV with internal weapons (UAV V) |
| Swarm Drones | sleek fixed-wing drones | small ducted-fan drones with faceted bodies |
| Strike Drone | a larger jet-powered drone | a tailless stealthy combat drone |
| Maritime Patrol Aircraft | a new twin-jet patrol aircraft | a long-winged, low-signature patrol aircraft |
| AWACS | a new airframe with a flat radar beam along its back (no rotating dish) | a flying-wing airframe with radar built into its skin |
| Heavy Bomber | a new swept-wing bomber | a blended-body, low-signature bomber |
| Stealth Bomber | a larger flying wing | a sleeker, saw-tooth flying wing of a new design |
| Frigate | a new hull with an angular, clean superstructure | a stealth hull with an integrated mast |
| Cruiser | a new, larger angular hull | a stealth hull with flat radar faces built into the superstructure |
| Attack Submarine | a new hull with an X-shaped tail | a longer, smoother hull with a pump-jet |
| Aircraft Carrier | a new island and angled deck | a small integrated island, drones on deck |

The Main Battle Tank's five-group version of this table, word for word, is in `docs/UNIT-LOOKS-PROMPTS.md`.

### 14.6 Count and cost

**Changed 18 November 2026: three pictures per look, and the owner removed the $12 line.** Every look has a side view (cut out, for the tree's diamond), a card scene (full picture, for the card; the blue tint and scanlines are drawn in code) and a top-down (cut out, for the map and army bar), all of the same vehicle (14.14).

| | Looks | Pictures |
|---|---|---|
| 24 sets x 5 groups x 3 looks | 360 | 1,080 |
| 5 unique units | 5 | 15 |
| **Total** | **365** | **1,095** (365 x 3) |

Price, measured on the 45 tank pictures (batch mode, 1K): **$0.0346 a picture** (side $0.0365, scene $0.0326, top-down $0.0348); the single check **$0.0033**; the three-way check **$0.0082** a look (estimate: Google's price page could not be reached). A look costs about **$0.122**. **Whole job: 1,095 pictures $37.89 + 1,095 single checks $3.61 + 365 three-way checks $2.99 = about $44.49.** Spent so far (the 15 tank looks): about **$1.83**; **still to do: 350 looks, 1,050 pictures, about $42.67.** The owner removed the $12 line; the Gemini balance was $40.88 at 255 calls and $10.27 in the log, so about $39.05 is left (estimate), and about $8.6 must be topped up for the rest (gen-art refuses a run that could take the estimate below $5). Full discussion and the optional savings (none applied) in `docs/DOCTRINES.md` section 8.

### 14.7 Today's pictures

None is kept as a look: they come from mixed sources (14 on black, 15 Higgsfield on white, the research scenes), are dark photographs in another style and framing, and several look like one real product. They stay as the fall-back for a look not made yet, and go when the set is complete (`docs/DOCTRINES.md` section 8).

### 14.8 Map figures: the same pictures, drawn straight down

What the code draws today (`index.html`, `TMART`, `tmArt`, `tmArtDraw`, `airPic`):

| Place | Zoom | What is drawn |
|---|---|---|
| Vehicles, aircraft and ships standing in a force's formation | from the crossover (`TM_F0` 122 to `TM_F1` 136 hexPx) | the unit's picture `assets/art/u-*.webp` (map type to picture: tank `u-tank`, IFV `u-light-armor`, artillery `u-artillery`, rocket artillery `u-rocket-artillery`, SAM `u-anti-air`, jammer `u-anti-drone`, frigate `u-corvette`, cruiser `u-destroyer`, submarine, carrier, strike fighter, interceptor `u-jet`, ASF, helicopter, UAV `u-uav-recon` or `u-uav-armed`, strike drone, swarm, bombers, patrol aircraft, AWACS), cut out, **turned to the force's heading**, with a soft shadow made from its own silhouette and a faint light rim when small |
| Aircraft in flight | from hexPx 14 | the same picture (`airPic`), nose along the heading |
| Everything, farther out | below the crossover | the drawn white icon in the counter's diamond (no picture) |
| Infantry (Motorized, Paratroopers, Anti-Tank, Special Forces) | the crossover | small baked 3D soldiers (`m-sol`, `m-sat`, `m-ssf`), **not pictures** |
| A type with no picture, or one still loading | the crossover | its baked 3D model (`m-*.webp`) |

**Answer: yes, the research-card pictures can be used directly for the map figures, with the same design, because they are straight down.** The map needs a picture seen **from straight above, nose up**: it turns the picture to the heading and makes its own shadow, and the research card's portrait and the army bar's details turn the same picture too (`unitPic`). That is how today's pictures are drawn. A picture drawn at 45 degrees like the buildings cannot be turned to a heading (the tank would show its side and slide sideways). So the new unit pictures are drawn **straight down, nose up** (`STYLE_V2_UNIT`), in the building style for everything else, and **no second set is needed: 0 extra pictures, $0**.

What is different on the map, all code, no pictures: the cut-out (the plain grey is made transparent, `tools/prep-art.py`), the shadow (drawn in code from the silhouette; the pictures carry only a faint tight shadow), and sizes: a tank is about 39 css px long where pictures start, so the prompts keep the silhouette bold and the detail large.

**If the owner prefers the 45-degree look** on the research card (to match the buildings more closely), the map would need its own straight-down set on top of it: **365 more pictures, about $14.60 plus about $1.10 of checks** (the same count and price again), unless the map uses only a reduced set. Not suggested, and **not made without the owner's permission.** Infantry on the map would need new 3D models in code, not pictures, whichever way the owner decides.

### 14.9 Sample first

(Updated 18 November 2026: the sample is now 45 pictures, three per look, see 14.14; the paragraph below is the first plan.) Before anything else: the **Main Battle Tank** for all five groups, 3 looks each (**15 pictures, about $0.60 plus about $0.05 of checks**), after the owner has approved the exact prompts in `docs/UNIT-LOOKS-PROMPTS.md`. Two batches (look 1 of each group, then looks 2 and 3 from it), the check on every picture. Cut out and shown to the owner **on the research card** (three looks side by side, one row per group) **and on the map** (the figures at the close zoom, turned to different headings, over land, forest and desert). The rest waits for the owner's OK on that sample; if the owner wants the prompts changed, they change before the next batch. The tank is the clearest case: standard issue, on the map from day one, its line is long (12 steps, two Generations), and a tank's progress reads at a glance.

### 14.10 Old saves

Nothing to convert. The level is worked out from the research a nation already holds (`N.tech`), so any save, from any version, shows the right looks the moment it loads: Marks converted to Firepower and Protection levels count as steps, as do projects converted from the old tree. The group comes from the nation (`docs/DOCTRINES.md`). Nothing new is stored and the save version does not change.

### 14.11 Build plan

1. **Owner's OK on the prompts** (`docs/UNIT-LOOKS-PROMPTS.md`). No API call before it.
2. **gen-art:** done for the tank sample (`ul-tank-<group>-<look>`, `--dry-run`, `--review`); the other 23 sets and 5 uniques are added the same way, one set at a time, and shown to the owner before they are sent.
3. **Sample:** the 15 tanks, two batches, the check on each; `tools/prep-art.py` cuts them out; shown on the research card and on the map. **Stop and wait for the OK.**
4. **The rest**, in batches of about 30, one try each, the check on every picture, the cost logged after each batch, a stop at the owner's spending line; the "Pictures still missing" table in `docs/QUEUE.md` updated.
5. **Rules** (`rules/research.js`, no drawing): `rUnitLv(n, t)` (1 + the steps in the line, up to 8) and `rLook(n, t)` (levels 1-3, 4-6 and 7-8 to looks 1-3; the Recon UAV by generation: I-III, IV, V).
6. **Screen** (`index.html`): the picture lookup takes the owner's look and group (map pictures, `unitPic` portraits, the army bar's unit details, the research column header, unit diamond, card and "new look" marks), with the fall-back to the nearest earlier look and to today's picture; the unused generation-picture stand-ins and the Heavy Bomber's `bomb2` key go.
7. **Tests:** a new `.test/unit-looks.js` (levels from steps, the cap at 8, the three looks at levels 1/4/7, level 8 keeps look 3, the UAV by generation, a foe's look by its own research and group, a missing picture falls back); the existing research, save and screen tests still pass. A line in `RELEASES.md`; the dev build only until the owner moves it to public.

### 14.12 Owner's answers (18 November 2026)

The questions of the earlier version, with the owner's decisions:

1. The rule of 14.1 (every step in the unit's line counts one level). **Yes.**
2. Looks replace the generation pictures (14.2). **Yes.**
3. Paratroopers share the infantry looks (14.3). **Yes.**
4. Missiles get no pictures, names only (14.3). **Yes.**
5. Army bar: picture in the unit's details, silhouettes stay in the diamonds (14.4). **Yes.**
6. Budget and number of looks: **changed.** 3 looks per unit (not 4), each a new generation replacing the old model; every nation group has its own pictures for every unit (Export too); 365 pictures, about $14.60 plus checks (14.6). The tank sample for all five groups first, with the Gemini check, shown on the research card and the map; the rest only after the owner's OK.
7. The same designs are used everywhere (research card, army bar, map). If the map needs its own pictures, tell the owner why and the cost and ask first: **not needed** (14.8).

### 14.13 Still for the owner to decide

- Approve the exact tank prompts (`docs/UNIT-LOOKS-PROMPTS.md`), including the one camera change (straight down for units).
- Whether to raise the $12 line, or to take some of the savings in `docs/DOCTRINES.md` section 8.
- Whether to keep the teal research-card filter (`docs/DOCTRINES.md` section 7).

### 14.14 Three pictures per look (owner's decision, 18 November 2026, second set)

- **Side view** (`ul-<unit>-<group>-<look>-side`): the master. A front three-quarter side view from slightly above on the plain #D9D9D9 background, made fresh (the two anchor buildings attached; looks 2 and 3 also get their group's look-1 side view). Cut out for the research tree's diamond.
- **Card scene** (`-scene`): made from the side view (attached), the same unit in action in its natural setting (a tank on a dirt road with dust), 3:2, filling the whole card picture. Full colour; the **blue monitor tint and scanlines are drawn in code, on these card scenes only**.
- **Top-down** (`-top`): made from the side view (attached), straight down, nose up, `STYLE_V2_UNIT` framing. Cut out for the map and army bar.
- Files: sources `assets/art-src/ul-<unit>-<group>-<look>-<kind>.webp`; game files: no single files. `python3 -I tools/prep-art.py assets/art-src assets/art ul [unit-name-part ...]` (no API call) cuts the pictures out (`-side` and `-top` transparent, `-scene` 768 x 512) and packs each unit into two atlases, `assets/art/ula-<unit>-pic.webp` (the 15 tops and 15 sides, quality 90) and `ula-<unit>-scene.webp` (the 15 scenes, quality 88), plus the table `assets/art-src/ul-atlas/<unit>.json` (where each picture sits; `tools/ulatlas.py` does the packing: 16 px slots with a 16 px margin of repeated edge pixels, pictures on the webp block grid). The host holds at most 511 files per version, so a unit costs 2 files, not 45; the page asks for an atlas once, when a picture of its unit is first needed. `tools/build.js` and `tools/mkpage.sh` write the tables into the page (`UL_MAN` in `index.html`; `UL_CELL` is the lookup by picture name). The map's canvases get a top-down by name from `ART` (the cell is cut out of the atlas, pixel for pixel); the research tree and cards use `ulImg(name, class)`, an `<img>` with a transparent placeholder of the picture's size and the atlas as its CSS background. Adding a unit: put its sources in `assets/art-src`, run the command with the unit's name, build; no code change.
- Checks, flag only: the single check on every picture, and the three-way check (`--match`) that compares the side view, scene and top-down of a look. Gemini never redoes a picture; the owner decides.
- Tank sets (all 5 groups x 3 looks) made and on branch `unit-art`, with the map wired for the tank only on that branch (own units show their group's look for the unit's level, an enemy's the enemy's). Exact prompts: `docs/UNIT-LOOKS-PROMPTS.md` (45).
