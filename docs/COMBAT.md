# Combat: army efficiency, frontage and attack range

How many units fight, and how well, when forces meet, and how guns and warships fire from a distance. The rules live in `rules/combat.js` (frontage, `stackPenalty`), the hourly
battle in `rules/tick.js`, the constants in `rules/data.js` (`STACK_LIM`, `STACK_SPD_K`, `STACK_SPD_FLOOR`, `CROWD_LIM`, `CROWD_K`, `CROWD_MAX`, `AI_ARMIES`).

## 1. Army efficiency (stack limits)

Built 2026-12-03 (owner's rule, docs/DECISIONS.md CMB-10; it replaced CMB-3's curve). An army fights at full strength up to its **limit**:
**10 ground units, 5 ships, 5 aircraft**; troops on the water count with the ships against **5**. Over the limit, the army hits and survives
exactly like a full army of the limit, so the extra units add nothing at all (on the front too: frontage counts it at its limit, section 2):

- damage dealt: `× limit ÷ size` (no floor)
- damage taken: `× size ÷ limit` (no cap)
- speed: `1 − (size − limit) ÷ limit ÷ 2`, at least 50% (a ground unit over 10 costs 5%; a ship, aircraft or troop at sea over 5 costs 10%)

The factors follow the army's size at each moment: as an army over its limit loses units, they fall back towards 100%, so in a long fight
its units over the limit act as replacements (an army of 20 starts as a full 10 and stays one until it is down to 10 units; section 4).

The army panel shows the **Efficiency** percentage (limit ÷ size: 100% at or under the limit), with the exact losses under it. There are no
marks on the map and no pop-up warnings.

**How size counts.** Per domain, inside one force:

- **land**: its ground units (infantry, armour, artillery, SAMs, jammers ...), ashore and while boarding in port.
- **sea**: its warships. On the water (in a sea province, or on a leg into or out of one) its troops count here too: 2 frigates and 5
  infantry are 7 / 5. A boarding army in port still fights at its land count.
- **air**: an air wing's aircraft, counted in **cards**: a card of swarm drones (6) counts once.

Each unit's damage dealt and taken is scaled by its own domain's factor. The panel's headline is the domain furthest over its limit; the
slowest domain's speed factor sets the force's pace (land and sea speed, air wings' flight speed).

### Tables

Land (limit 10):

| army | efficiency | damage dealt | damage taken | speed | hits and survives like |
|---:|---:|---:|---:|---:|---:|
| 10 | 100% | 100% | 100% | 100% | 10 |
| 11 | 91% | −9% | +10% | −5% | 10 |
| 12 | 83% | −17% | +20% | −10% | 10 |
| 15 | 67% | −33% | +50% | −25% | 10 |
| 20 | 50% | −50% | +100% | −50% | 10 |
| 128 | 8% | −92% | +1180% | −50% | 10 |

Sea and air (limit 5; troops at sea count here; air in cards):

| army | efficiency | damage dealt | damage taken | speed |
|---:|---:|---:|---:|---:|
| 5 | 100% | 100% | 100% | 100% |
| 6 | 83% | −17% | +20% | −10% |
| 7 | 71% | −29% | +40% | −20% |
| 10 | 50% | −50% | +100% | −50% |

The odds preview, Army Info and the computer's strength estimates use both sides: an army's strength factor is `sqrt(dealt ÷ taken)`
(`stackStr`: 0.5 for 20 ground units, so 20 units weigh like 10).

### Where damage is taken

The taken factor is applied inside `hurt(a, d, f)` (`rules/combat.js`), per unit type by its domain, so every blow that goes through it
is scaled: the hourly battle (land and sea), ranged fire of guns and warships, dogfights and patrols, air defence fire at aircraft,
drone salvos, maritime patrol hunts, air strikes, missiles, trade raiders and convoy escorts. The drone air-defence loss (`droneAD`) is
scaled by the air factor directly. Left proportional (not scaled, by design: they share a fixed loss out across everything in the area):
paradrop losses to SAMs, WMD and hazard area damage, and supply attrition. Blockade strength uses the dealt factor of the fleet.

### Where damage is dealt

The dealt factor (`stackEffs`) reaches every path where a force shoots: the hourly battle, ranged fire, `sideAV` (all air fire, AA fire
at manned aircraft, drone salvos, patrol hunts, strikes, escort return fire), the air defence against drones and its jamming
(`adAround`: each force's SAMs, jammers, guns and warships count limit ÷ size of their number), the SAMs that kill paratroopers on a
drop, the missile interception budget (`mslPools`, and Army Info's missile row `mslStopBy`: a force over its limit has limit ÷ size of
its shots, since in the HP model interception is damage dealt), blockades, raider strength and convoy escort strength (`trRaid`). The
computer's capital threat (`aiThreatOf`) counts an enemy army at its strength factor (an army of 40 threatens like 10).
Damage to buildings, a Bunker's health, population and trade from an air wing over 5 still uses the raw bomber count (they are not
units); whether the rule should reach them is an open question for the owner.

### Crowding

Over **50 own ground units** standing in one land province, an army marching **into** it is slowed on that leg by 1.5% per unit over
(at most 60%): 70 units there, −30%. Never an army leaving, a train or a retreat. It shows in the army panel and the route box only.

## 2. Frontage, and how the two combine

**Frontage** (unchanged): a province fits `frontage(p)` units of one side in line (14 on open ground, less in rough terrain, +2 in a
city, 18 at sea); a side's units beyond it fight at 25% (`frontScale`). Attacking from more directions widens the front by 50% per
extra direction (`sideFront`) and adds +15% per extra direction (`flankF`, up to +45%).

**The combined rule** (one hour of battle, per side):

    side damage = Σ over the side's forces ( Σ units: unit damage × limit ÷ size (that force's size in the unit's domain) )
                  × frontScale(side's front units, sideFront(province, directions)) × flankF(directions)
    side's front units = Σ over its forces: frontN(force) (each domain over its limit counted at its limit: 20 ground units count 10)
    damage a unit takes = the blow × size ÷ limit (its force's size in its domain)

So efficiency scales each **force**, and the frontage scales each **side**; a force over its limit fills only its limit's places on the
front (`frontN`, in the battle and in the odds), so the frontage does not cut it a second time. Open plains (front 14), the same units
as one army and as armies of 10 from one, two and three sides (unit-equivalents dealing damage):

| units | one army | armies of 10, one side | two sides (front 21, +15%) | three sides (front 28, +30%) |
|---:|---:|---:|---:|---:|
| 10 | 10.0 | 10.0 | – | – |
| 20 | 10.0 | 15.5 | 23.0 | 26.0 |
| 30 | 10.0 | 18.0 | 26.7 | 37.1 |
| 50 | 10.0 | 23.0 | 32.5 | 43.6 |
| 100 | 10.0 | 35.5 | 46.9 | 59.8 |
| 128 | 10.0 | 42.5 | 54.9 | 68.9 |

and the one army also takes `size ÷ 10` times the damage per unit, so it hits and survives like 10. Measured in one battle step on open
plains against 4 × 10 infantry: one army of 10, 20 and 40 deal the same damage (0.38), and take 1.12, 2.24 and 4.47 (`.test/stacks.js` 4c).
(Before this fix frontage counted all of a big army's units, so one army of 20 hit like 7.8 units and one of 128 like 3.3.)

## 3. Forces, merging and the computer

- **New units** join an idle force of their kind in the city only while it has room; otherwise they form a new force.
- **Arriving forces** of a player merge with an idle force in the province only while the result stays within the limit.
- **Joining past the limit** (drag a counter onto another, Join) is allowed: the army panel shows its efficiency and losses. The
  **Merge** button packs every idle force of the kind here into as few armies within the limit as possible (27 ground units: 10, 10, 7;
  at sea troops count with the ships, and troops and ships pack apart, so 10 troops and 3 frigates pack as convoys of 5 and 5 and a fleet of 3). Over its limit the army bar's Speed cell is amber with a ▼.
- **Convoys.** The route box of an army that will be over 5 at sea offers **Sail as convoys of 5**: the army splits into convoys of 5
  or fewer on the same route, and they join again into armies of up to 10 once landed (they wait for each other up to 6 hours after the first lands; in the port of departure they sail at once, keeping
  their convoy tag). A convoy
  next to its own fleet in the same sea sails 15% faster (escort rule B).
- **The computer** never has a force over any limit in any domain (land 10, fleet 5, wing 5, convoy 5): it packs idle forces best-fit
  within the limits, never puts ground units in a force holding ships, splits every force into convoys of 5 when it boards, and sends no
  more than 5 armies into one province at a time (`AI_ARMIES`); a province holding more spreads them to nearby own provinces. Its broken
  ground forces falling back from a battle pick the nearest own province with room for another army (the nearest one when none has
  room) and, when they break in the same hour towards the same place, go as one force within its limit. Its fleet estimates for
  blockades and raids also use the strength factor (`navPw × stackStr`), like every other estimate of the computer.
  `node tools/stack-probe.js --check` plays the nations world headless and fails on any computer force over a limit.
- **The "128" stack** (owner 2026-11-28): it was many armies of 10 or fewer drawn as one counter (one owner's standing armies in one
  province share a counter with the total), piled up by a bug: the capital threat test (`threatNear`) said yes to ANY enemy army next
  door (Oslo, day 100: own power 3,036 against one French army of 4 passing by), so every army froze in the capital while more arrived;
  staging provinces had no cap, armies queued behind battles, first-fit packing left half-full armies, and troops waiting at sea piled
  up. Fixed: the threat is the enemy land power near the province (`aiThreatOf`), the capital keeps only enough of its strongest armies
  to beat it 1.5 to 1 (`aiCapKeep`), packing is best fit, and the garrison, front defence, staging, assaults and offensives all respect
  the 5-army rule (`aiStkRoom`).
- **Old saves** (no `S.noBig`): every force over its limit is split once on load into equal forces within it, at the same place with the
  same orders (wings in flight and paratroopers in the air split when they land). One log message, no toast.

Code: `stackEffN`, `stackTakeN`, `stackSpdN`, `stackSizes`, `stackEffs`, `stackTakes`, `frontN`, `stackPenalty(a) → {dom, limit, size, dmg, take, spd, over, sizes, wet, troops}`,
`stackPenaltyIf(a, b)` (the merge preview), `stackDmg`, `stackTake`, `stackStr` in `rules/combat.js`; `onWater`, `mergePack`,
`limitSplit`, `convoySplit`, `convoyRejoin`, `crowdOf` in `rules/movement.js`.

## 4. The duel

`node tools/stack-duel.js [--seed N]` (and `.test/stacks.js`, seeds 4242, 1 and 7) puts one 128-unit ground army (51 infantry, 26 tanks,
25 anti-tank, 13 artillery, 13 IFVs) against the same units in thirteen armies of up to 10, on open plains and in a city, attacking and
defending; also 20 against 2 × 10, and at sea and in the air. The split side must win every case but one (marked \*). Over 6 seeds (4242, 1, 7, 99, 2026,
31337), winner, hours and what is left of each side (attacker / defender):

| case | place | 4242 | 1 | 7 | 99 | 2026 | 31337 |
|---|---|---|---|---|---|---|---|
| 128 attacks 13 armies | open | D 17h 17/98 | D 17h 16/98 | D 17h 16/98 | D 17h 16/98 | D 17h 16/98 | D 17h 16/98 |
| 13 armies attack 128 (one side) | open | A 20h 97/21 | A 19h 97/22 | A 20h 97/22 | A 19h 97/22 | A 20h 97/21 | A 19h 97/22 |
| 13 armies attack 128 (three sides) | open | A 14h 98/17 | A 14h 98/17 | A 14h 98/17 | A 14h 98/17 | A 14h 98/17 | A 13h 98/18 |
| 20 attacks 2 × 10 | open | D 31h 29/75 | D 30h 29/75 | D 30h 29/75 | D 30h 30/75 | D 30h 29/75 | D 30h 29/75 |
| 2 × 10 attack 20 (one side) | open | A 36h 63/34 | A 35h 63/34 | A 35h 64/34 | A 35h 64/34 | A 35h 63/34 | A 35h 63/34 |
| 2 × 10 attack 20 (two sides) | open | A 28h 71/27 | A 27h 72/28 | A 27h 73/27 | A 27h 72/27 | A 27h 72/28 | A 27h 72/28 |
| 128 attacks 13 armies | city | D 16h 16/99 | D 16h 16/99 | D 17h 15/99 | D 17h 15/99 | D 17h 16/99 | D 17h 15/99 |
| 13 armies attack 128 (one side) | city | A 28h 96/21 | A 27h 96/21 | A 28h 96/21 | A 27h 96/21 | A 27h 96/21 | A 27h 96/21 |
| 13 armies attack 128 (three sides) | city | A 20h 97/17 | A 19h 97/17 | A 20h 97/17 | A 20h 97/16 | A 20h 97/16 | A 19h 97/17 |
| 20 attacks 2 × 10 | city | D 30h 29/82 | D 30h 28/82 | D 30h 28/82 | D 30h 28/82 | D 30h 28/82 | D 29h 29/83 |
| 2 × 10 attack 20 (one side) * | city | D 48h 49/39 | D 48h 48/39 | none 48h 49/38 | none 48h 48/38 | none 48h 48/38 | none 48h 48/38 |
| 2 × 10 attack 20 (two sides) | city | A 39h 60/29 | A 39h 59/29 | A 38h 60/29 | A 39h 59/29 | A 39h 59/29 | A 38h 60/29 |
| fleets 5 + 2 attack a fleet of 7 | sea | A 53h 55/0 | A 52h 55/0 | A 51h 56/0 | A 52h 56/0 | A 50h 57/0 | A 51h 56/0 |
| fleet of 7 attacks fleets 5 + 2 | sea | D 49h 0/58 | D 48h 0/59 | D 49h 0/58 | D 48h 0/59 | D 48h 0/58 | D 48h 0/59 |

Convoy of 8 against 2 convoys of 4, each meeting an enemy frigate: troops left 80% (2 × 4) against 74% (8), on every seed. A wing of 7
against wings of 5 + 2 striking a target guarded by 3 SAMs (20 strikes each): target destroyed / own aircraft lost 99-100% / 5-6% for
5 + 2 against 80-86% / 6-8% for the 7.

"left" is what remains of each side's starting health (units and wounds); a battle ends when one side is destroyed or breaks (morale)
and retreats ("none": both sides broke or left). Rerun after frontage began counting an army over its limit at its limit (`frontN`;
before, frontage counted all its units, so one army of 20 hit like 7.8 units and the split side won every case, this one with 53-54%
left against 37-38%).

\* **Informational, for the owner**: two armies of 10 down one road into a city against one army of 20. The split side no longer
wins it (the attackers break at 48 h with 48-49% left against 38-39%). Under the rule as asked the 20 starts out hitting and
surviving exactly like one army of 10, but its factors follow its size, so as it loses units its spare units refill it: it is a
full 10 until it is down to 10 units. The same two armies of 10 do beat ONE army of 10 in that city (A 38-39 h, 66/29, seeds 4242,
7, 2026), and from two roads they beat the 20. `tools/stack-duel.js` marks the case `*` and does not fail on it; every other case
is required and goes to the split side on all six seeds. Whether an army's spare units should refill it is the owner's call.

## 5. Attack range (ranged fire)

Like Conflict of Nations: artillery, rocket launchers and warships attack enemy forces **within their range without moving into the
province**. Rules: `rangedStep`, `rangedTargets`, `bombardInfo`, `orderBombard` in `rules/combat.js`; the table `RANGE_KM` / `RANGE_HIT`
(and `RANGED_F`) in `rules/data.js`; `rRangeKm` in `rules/research.js`; the AI in `rules/ai.js` (`aiGunsStay`, `aiGuns`, `aiFireSpot`).

| unit | range | hits | notes |
|---|---:|---|---|
| Mobile Artillery | **80 km** | forces on land | fires only from land (not embarked) |
| Rocket Artillery (MLRS) | **150 km** (200 km with Extended-Range Rockets) | forces on land | fires only from land |
| Frigate | **80 km** | ships at sea and forces on the coast | |
| Cruiser | **150 km** | ships at sea and forces on the coast | Long-Range Bombardment: +30% against the coast |
| Submarine | **40 km** | warships at sea only (torpedoes) | not embarked troops, not land |
| Aircraft Carrier | none | | its air wings strike |
| Cruise / Ballistic Missile | own range (`MISSILES` range, research: 2,880 / 4,680 km) | | the launch picker shows its range circle; HP in flight 12 / 16 (`docs/MISSILES.md` 24) |
| Chemical Cruise / Chemical Ballistic / Nuclear Cruise / Nuclear Ballistic Missile | as their body: cruise 16 hexes (2,880 km, +2 a Cruise Missile Range level), ballistic 26 hexes (4,680 km, +3 a Ballistic Missile Range level) | chemical land only, nuclear land or sea; never your own land | `docs/MISSILES.md` 24 (MISSILES PLAN 2): the blast, then a gas (8 or 12 h) or radiation (24 or 48 h) zone on every force there, whoever's; every missile has HP in flight |

**Why these values.** They are scaled to the km sight ranges (`VIS_KM`, rules/vision.js): forces see 50 km, recon (Special Forces) 100,
UAVs 250-500 (cities and airbases see nothing past the border since 2026-11-25). Artillery reaches a little past its own sight (80 vs 50),
so it needs a spotter (your land, another force, a UAV, a satellite), as in Conflict of Nations; rockets and a cruiser's guns reach about one province (land provinces'
points are 120-470 km apart, median 216 km; a coastal province's point is 60-260 km from the nearest water of its sea zone, median 104 km),
the frigate's guns as far as artillery, a submarine's torpedoes only close by. All of it is one table to tune.

**How it fires.**

- From where the unit **actually stands** (`armyXY`: its spot `a.pos`, or on the road while marching), to where each target stands, in
  km across the map's seam. Only enemy forces (at war, not air wings) whose spot is within the range of a unit type that can hit them
  (`RANGE_HIT`), and that the shooter's side **can see** (`armyVisible`: no firing blind; a submerged submarine or special forces only as
  the fog rules allow).
- A shooter fires while it **stands** (not marching), is **not fighting a battle in its own province** (then it fights there instead), and
  its fire is not on **Hold** (Fire at will / Hold fire, as before). Its targets may stand, fight in a battle elsewhere, or march.
- Every **15-minute battle step** (rules/tick.js: `tickQ`, and the hour's own step in `tickHour`), each a quarter of the hourly damage, so
  the per-hour totals are the old shelling's (measured: 4 artillery on 10 infantry 60 km away deal 1.10 health an hour, the old rule
  1.06 on the same force one province away; 3 MLRS 0.97 vs 0.94; 5 games each). `BATTLE_PACE` does not apply.
- Damage per hour of a unit type: `n × attack × K × RANGED_F (0.28) × morale and supply × Artillerist commander (guns) × stack
  efficiency × roll (0.8-1.2) × cover`, cover = the target province's `terrain.art` (at most 1; none at sea), then the holder's
  Bunker (section 7). Each type's damage is shared by the forces of the target group it reaches, by their health; the damage
  classes (`multO`) decide what it does to each unit (a submarine does nothing to troops). War damage to the province: 1.2 a game hour.
- **Target**: by default the province holding the strongest visible enemy power in range, all forces there that each type reaches (as the
  old rule chose a province). The player's **Bombard** order picks a target instead (`a.tgt`: one force `{id}` or the forces of one
  province `{p}`): tap an enemy force or province with the unit selected; the order preview says **In range: bombard** or **Out of
  range**. The unit does not move. A move order or Halt ends the order; while the target is out of range or unseen the unit fires at will;
  a destroyed target ends it.
- Removed: the province-step rule (artillery shelled the neighbouring provinces, MLRS two or three provinces away, at any distance) and
  the shore support in the battle step (every warship in a sea zone next to a coastal battle added half its fire, at any distance): both
  are now this one rule.
- Fleets can stand anywhere in their sea zone: tap the zone with the fleet selected to move it there (as forces do in their own province).

**The AI.** It never marches guns into a battle it can shell: a stack ordered to attack leaves its artillery and rockets behind, on a
firing spot in its own province, when they can reach the target's defenders from there (the rest still has its ground unit to take
the province); an idle stack on the front turns its guns into a battery on a firing spot when an enemy force they can see is in reach. A
**battery** (a force of guns only) stands on the spot of its province from which the strongest enemy force it sees is within 90% of its
range, **as far back as that allows**; with nothing in reach it moves up to an own front province (one held by its own troops first). It
is never merged into other stacks, sent on offensives or used as a front reinforcement. An idle fleet at sea takes the same kind of spot
in its zone. Like everything else, its fire needs sight.

**Balance** (headless, every nation AI, 30 days, seeds 12345 / 7 / 99; before → after):

| | 12345 | 7 | 99 |
|---|---|---|---|
| battles | 581 → 594 | 634 → 643 | 613 → 640 |
| units lost a day | 49.5 → 50.1 | 50.8 → 48.6 | 49.8 → 48.7 |
| provinces taken | 1119 → 1148 | 1202 → 1163 | 1251 → 1202 |
| ranged fire, shooter-hours | 477 → 148 | 166 → 156 | 295 → 196 |
| ranged fire, health dealt in 30 days | 183 → 37 | 89 → 19 | 111 → 31 |
| artillery and rockets in service, day 30 | 52 → 60 | 59 → 49 | 54 → 45 |

Ranged fire was and stays a small share of the fighting (about 1,500 units are lost in 30 days; 183 health is some 18 infantry). It is not
overpowered: per hour a battery deals what it did, but now only at what is in range and seen, so it fires less often; the AI's guns no
longer shell provinces 200-400 km away. Battles, losses and conquests stay within the seed-to-seed spread. Headless cost: about 5% more
time a game day.

## 6. Capture, embarking and landing

The rules live in `rules/movement.js` (the block before `canProceed`: `atHeart`, `heartVia`, `sailTo`, `embStep`, `embarkWhy`, `landH`, `landStep`) and the
capture step of the hour in `rules/tick.js`. Everything a capture does (`capture` in `rules/combat.js`: buildings, morale, cores, unrest,
territory, victory points, dispatches) is unchanged; only the moment changed.

- **Capture at the centre point (MAP-3, Conflict of Nations style).** A land province (independent, or of a power you are at war with) becomes
  yours **the hour one of your ground forces reaches its centre point** (its heart: the city, or the cell nearest the middle of a province
  without one, `G.P[p].x, y`), while no enemy force holds the province. Every road of the province meets at that point (`rules/map.js netOf`,
  lines.js `net`), and a march into a province ends on it. There is no occupation clock (`S.cap` stays empty; an old save's half-done
  occupations are dropped) and no capture radius any more: `HEART_KM` is only the rounding tolerance (0.1 km; it was 25 km). A force that only
  crossed the border, or stands at any other spot of the province, does not take it (its status reads *Reach the city to capture*); a walk
  through the centre takes it on the way (`a.hrt`), and a pinpoint order to a spot beyond the centre walks by it first (`sailTo`, drawn so on the
  route line). With defenders the battle comes first; the hour the last one is gone, a force on the centre takes the province. `CAP_MIN` (1)
  ground unit is needed (it was 2; Conflict of Nations takes one); air units never capture. A tap on or right by a
  city (16 px) aims at the city itself.
- **Embarking only in a naval port.** Ground forces board ships only in a **naval port**: a coastal city of their own or a friend's (`portOk`,
  the same ports fleets dock in and Naval Yards are built in). The route planner (`pathFor`, `surprisePath`) never plans a leg from other land
  onto water: a route overseas marches to a port first, and a move to a sea zone from land without a port is refused with *No naval port here:
  march to a port to embark*. Embarking takes **`EMBARK_H` = 45 minutes** (0.75 h) in the port (`a.emb`, the time left in fractional hours,
  counted while the force could otherwise set off: a battle in the port pauses it); Halt cancels it. A route whose port was lost is planned
  again or stops.
- **Naval cities** (owner, 19 November 2026; `NAVAL_CITIES` in `rules/data.js`, `navalCity` in `rules/state.js`). Every coastal city is a
  **naval city** (349 on the nations map), marked on the map with an anchor in a small square frame beside its name (from hexPx 8; its tooltip
  and the city sheet: *Naval city: Naval Yard can be built here; troops board and land here*). The Naval Yard's `where:'port'` is exactly
  `navalCity`. Ground forces **board** ships only at a naval city of their own or a friend's (`portOk`, as before) and **come ashore only at a
  naval city** (`landOk`): their own, a friend's, or an enemy's or an independent one taken by an **assault landing** (the normal 45 minutes and
  the first-day penalty). The route planner (`pathFor`, `findPath`'s `lnd`, `surprisePath`) never plans a leg from water onto other land: a route
  to other land over the sea lands at a naval city and marches on; with none in reach the order is refused (*Not a naval city: troops come
  ashore only at a naval city (the anchor). Marines land on any coast.*). Each hour a force at sea whose next leg would land elsewhere (a stack
  that is no longer Marines alone) is planned again through a naval city, or stays at sea. "A friend" is `friendly()`, as for boarding before:
  an ally, or a nation that gives you right of passage. A stack counts as Marines only when all its ground units are Marines (ships with them
  split off at sea).
- **Marines** (`mar`, amphibious infantry). A force whose ground units are all Marines (`amphib`) boards and lands on **any** coast. Attack 4,
  defense 3, health 10, speed 4 (foot), $34M, 3 materials, 2 iron, 10k manpower, 36 h; upkeep 1.5. Trained at an Army Base (level I) in a
  coastal city only (`mobBlock` 'coast'). Unlocked by the Infantry Corps' Marines step (`u_mar`, day 3, 3 days, $61M, 20 materials, 21 rare materials;
  a column out of Motorized Infantry with Firepower, Protection, Ceramic Body Armour, Assault Kit and the Amphibious Assault Battalion).
  Pictures: `ul-mar-*` for each nation group that has some, the infantry's for the others and for any look or kind still missing there
  (`UL_FALLBACK`, `ulUnits` in the page); the research scene stays the infantry's (`ri-u_inf`).
- **Landing.** Troops come ashore at a naval city (Marines alone on any coast). A landing takes **`LAND_H` = 45 minutes** on a coast and
  **`LAND_PORT_H` = 45 minutes** into a port held by you or a friend (owner, 19 November 2026: both the same for now; the two names stay apart
  for the naval-cities rule to come). `a.land` is the time left in fractional hours. Meanwhile the force cannot move on, walk or capture; the
  landing penalty of its first day ashore is unchanged (`rLandF`: 67%, 90% with Amphibious Doctrine I, full with II). Stacks they join wait.
- **Exact to the minute.** Movement still runs once an hour, but boarding and landing are not rounded up to whole hours. The hour's travel
  time is shared out (`rules/tick.js`, `landStep` and `embStep` in `rules/movement.js`): a force that finishes boarding 45 minutes into the
  hour sails the last 15 minutes of it; a force that finishes landing 45 minutes into the hour walks, sets off on its next leg or captures the
  province's heart in the last 15. Troops at sea also keep the time left over when a sea leg ends within an hour (`a.carry`, as trains do on
  rail): it goes into their next sea leg, or into the landing, so a landing can end in the very hour the ships reach the coast. A route over
  the sea therefore takes exactly the sum of its parts, and `etaHours` (which adds the parts and rounds up once at the end) gives the hour
  the force is ashore.
- **Research and commanders.** Multipliers on those times: Amphibious Doctrine (any level) halves landings (22.5 minutes); Combat Engineers
  cut embarking by 30% / 40% (their old capture-speed effect, `rCapF`); a Siegemaster commander embarks and lands 20% faster per rank (floor
  40%). No boarding or landing ever takes under **15 minutes** (`LAND_MIN`, one battle step). An upgrade arriving while a landing or boarding
  is under way cuts the time left by the same ratio (`landRetime`), never below 15 minutes unless less was left.
- **Old saves.** A save made when these times were whole hours (6 h, 12 h) has each force's time left cut to its new full time
  (`Math.min`, in `restore`, `rules/state.js`). A save from before naval cities (no `S.nc` mark; saves of this build carry it and load unchanged): troops at sea whose route comes ashore away from a naval city
  keep that route and land where they were going (`a.oldLand`, set in `restore`, dropped with the landing or a new order); a force still on
  land with such a route is planned again on load through a naval city.
- **Columns meet (owner 2026-11-25).** Two hostile forces that are both on the move (marching a leg, sailing, or walking to a spot inside a
  province) meet the first moment in the hour they are in the same province or sea zone; both stop there and fight in that hour's battle
  step. They stand halfway from where they met to the province's point (as the old head-on clash had it: the drawn border can run up to a
  cell off the cells' edge, so the battle stays inside the province as drawn), 20 km apart, each on the side it came from (`meetSpots`). A force on a leg counts in the province its spot lies in (the one it left until it crosses into the next);
  on a leg between land and sea it counts at the sea end, still aboard (a fleet entering a port is still on the water, B2.4). Not met:
  aircraft and forces in flight, a force standing still (a column marching on it fights it as it arrives at the centre, as before), and two
  forces in the province both stood in as the hour began (they were together already: a battle there was fought, or one is withdrawing from
  it). A force that meets the enemy in the province it was going to keeps its order: it walks on to its point (or the centre, which takes
  the province) once the battle is won; any other order and its waypoints are dropped, as the old head-on clash did. A column that comes
  into the province where another enemy force has just stopped after a meeting meets it too. Time order, then force id: deterministic, no
  dice (`meetHour`, `rules/tick.js`; replaces the head-on clash, which caught only columns still on one road in opposite directions at the
  end of the hour). Test: `.test/columns-meet.js`.
- **AI.** The computer plays by the same rules (one planner); a computer force that stands off the heart of land it is taking (after a clash on
  the road) walks to the city. Its offensive search (`aiTarget`) crosses the sea only as
  the forces can (on board at its own or a friend's naval city, ashore at a naval city, or anywhere for a group of Marines alone); ground forces
  left idle at sea head for the nearest own province through a naval city (they were never in any own province's stacks, so before this they
  could idle at sea for good: 277 forces over two days in 20 days of the nations world, seed 5, against 0 now); it researches Marines in coastal
  nations and trains a few in coastal cities. Tests: `node .test/capture-landing.js`, `node .test/naval-cities.js`,
  `node .test/naval-cities-page.js [sheets dir]`.


## 7. The Bunker (owner #17)

Fortifications became the **Bunker**: five levels, hidden from other nations. Save key `fort` (unchanged); the rules are `BUNKER_LV`,
`BUNKER_HIT`, `BUNKER_SHIELD_LV`, `BUNKER_FIX` in `rules/data.js`, the block after the dug-in rule in `rules/combat.js` (`bunkerLv`,
`bunkerRed`, `bunkerF`, `bunkerShield`, `moraleEff`, `bunkerHit`, `bldHit`, `bunkerNews`, `bunkerHour`, `bunkerTable`), `bunkerSeen` /
`bldSeen` / `consSeen` in `rules/vision.js`, `bunkerMigrate` in `rules/state.js`, `aiBunkerWant` in `rules/ai.js`. The page only reads them.

### 7.1 The protection table

Worked out by the rules themselves: `node tools/bunker-table.js` prints it from `bunkerTable()` (BUNKER_LV, DIG_DEF, DIG_CITY, buildCost)
and also plays every level through the damage step a battle uses (`hurt` with `bunkerF` and `digF`, a real garrison in a real capital
and in an open province); `--check` fails if the two disagree. "Takes less damage" is against the same force with no bunker and not dug in.
Dug in is +10% defence in the open (DIG_DEF = 1/1.1) and +25% in a city (DIG_CITY = 1/1.25); the two multiply with the bunker.

| level | garrison takes less damage | with dug-in, open | with dug-in, city | health | morale | other buildings | upkeep a day | price | build time |
|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| 1 | 33% | 39.1% | 46.4% | 20 | +5% | 33% less damage | $1.0M | $36M, 8k materials, 8k iron | 2 days |
| 2 | 43% | 48.2% | 54.4% | 40 | +10% | 33% less damage | $1.1M | $58M, 13k materials, 13k iron | 2 days |
| 3 | 56% | 60.0% | 64.8% | 65 | +20% | 33% less damage | $1.2M | $92M, 20k materials, 20k iron | 2 days |
| 4 | 69% | 71.8% | 75.2% | 95 | +33% | 33% less damage | $1.3M | $130M, 28k materials, 28k iron, 5k electronics | 2.5 days |
| 5 | 82% | 83.6% | 85.6% | 125 | +50% | 33% less damage | $1.4M | $180M, 38k materials, 38k iron, 8k electronics | 3 days |

(no bunker: 0% / 9.1% dug in, open / 20.0% dug in, city. All five levels: $496M. Measured through the rules' damage step: 1: 33.0% / 39.1% / 46.4%; 2: 43.0% / 48.2% / 54.4%; 3: 56.0% / 60.0% / 64.8%; 4: 69.0% / 71.8% / 75.2%; 5: 82.0% / 83.6% / 85.6%; same as the table.)

The owner's earlier table (33/43/56/69/82; 39/48/60/72/84; 46/54/65/75/86) agrees with the code to the whole percent. Home soil (×1/1.25),
terrain and Field Hospitals multiply on top, as before; the table leaves them out. The build panel (BUILD, the Bunker's row) shows the same
table, from the same function, with the city's own level marked.

### 7.2 What each number does

- **Garrison damage** (`red`): the province holder's own forces standing there take `1 − red` of the damage from everything that strikes them
  there: battles (`rules/tick.js`), ranged fire, air strikes, armed-UAV missiles, cruise and ballistic missiles (the old Fortifications counted
  in battles, ranged fire and air strikes only). Foreign forces in the province, allies included, get nothing (as before). It replaces the old
  ×0.8 a level.
- **Morale** (`mrl`): the garrison's morale counts that much higher, at most 100% (`moraleEff`): a level 5 garrison at 60% fights as 90%. It is
  used for its fighting strength (`moraleF`, so also `power`) and for the point where it breaks and retreats. The morale itself is not raised,
  so it falls and recovers as before. Reading: "morale" is the garrison's, not the province's (the province's morale is shown to every nation and
  drives its output; a bonus there would give the bunker away).
- **Health** (`hp`): our buildings are damaged in whole levels (a bomber wrecks 0.75 of a level, a ballistic missile or sabotage one, a strike
  drone sometimes one). Converted: one such hit takes `BUNKER_HIT` = 20 health from a bunker, so level 1 (20) falls to one hit as every other
  building level does. The levels are steps of one pool: a level 5 bunker (125) is level 4 below 95... level 1 below 40, and gone at 0: seven hits
  from level 5. It repairs `BUNKER_FIX` = 2.5 health an hour (a full level 5 in two days); a lost level is built again. A precision strike can
  also knock it out (12 h): it then protects nothing until it works again, but costs its upkeep.
- **The other buildings, "up to level 1"**: reading: the shield the other buildings get is level 1's protection whatever the bunker's level; only
  the garrison and the people get the higher levels' protection. In our damage model a building takes damage as a level lost or a knock-out, so
  33% less damage means: every hit on another building is averted with a 33% chance (bombers' hits, a ballistic missile, a precision strike's lost
  level, sabotage), and a knock-out lasts 33% fewer hours (12 h → 8 h). Measured (3,000 raids of two Heavy Bombers on a city with four other buildings at level V):
  1.50 levels of the other buildings wrecked a raid with no bunker, 0.99 with a level 1 bunker (34% fewer), 0.93 with level 3, 0.88 with level 5
  (a bunker also draws hits onto itself, on its own health).
- **The people, "up to level 5"**: war damage costs the province `red` less of its population (`warDamage`: 0.12% of the people a point of war
  damage, times `1 − red`). The war damage itself (the province's morale and output) is not changed.
- **Upkeep** (`upk`): $1.0M to $1.4M a day (`income0`), the only building with an upkeep. A knocked-out bunker costs it too.
- **Capture**: a captured bunker loses a level (as Fortifications did) and stands at full health; the captor now sees it.
- **Combat Engineers** halve its price; **Defence in Depth** (doctrine) builds it twice as fast; a friend's forces still dig in in a province
  with a working bunker.

### 7.3 Converting to our economy's scale

Conflict of Nations' own figures could not be read (docs/RESEARCH-UPGRADES.md: constacks.com is behind a browser check), so the conversion uses
our economy only:

- **Upkeep**: the owner's 100-140 divided by 100: **$1.0M to $1.4M a day**. $1M a day is what one Motorized Infantry costs to keep, the smallest
  standing cost in the game; a nation earns about $210-270M a day at the start, so a level 5 bunker is about 0.6% of it. The owner's ratios
  between levels are kept exactly.
- **Health**: the owner's numbers as they are, with a hit worth 20 (see 7.2), so level 1 is as tough as any building level today.
- **Price and time**: levels 1-3 cost what Fortifications I-III cost (the old 1.6×-a-level rule from $36M, 8,000 materials and 8,000 iron,
  2 days each), so a game's first bunkers cost what they did. Levels 4 and 5 go on at about ×1.4 a level ($130M, $180M) with a little electronics
  (5,000, 8,000), and take 2.5 and 3 days (the game's +25% a level from level IV). The standard ×1.6 would put level 5 at $236M and 24,000
  electronics, about a tier B nation's whole starting electronics, for a building that also has an upkeep now. All five levels: $496M. This is the
  Fortifications price question (BLD-RULES): it is settled here by the five-level table, not by the earlier options.

### 7.4 Hidden from other nations

Buildings are public in this game (every nation sees every other nation's, on the map and in the city panels). The Bunker is not:

- Nation n sees the bunker in p (that one exists, its level, one going up) only when it holds p (`bunkerSeen`), or p is **revealed**
  (`S.reveal`: a spy's Reconnaissance, a UAV on station over it, as everything in a revealed province is), or in developer reveal mode. Capture is a
  reveal by holding. A spy's Sabotage that hits it says so (spies already reveal). Allies, partners and enemies see nothing else of it.
- The page draws and lists the buildings as `bldSeen(p, PLAYER)` gives them and the construction as `consSeen`: the map (`bnItems`, `bnHas`),
  the city sheet's cards, the province detail, the hover card, the Cities tab, the territory editor. A foreign bunker, built or going up, is never
  drawn.
- The odds a person's nation is shown (`oddsParts` for a seat) leave out an unseen bunker's protection and its garrison's morale bonus; an ally's
  Strength table (`armyStrength(a, false, viewer)`) leaves it out. A bombing, precision-strike or missile report names only the levels actually
  wrecked; what the bunker took or shielded is told to its owner alone (`bunkerNews`). A territory sale's value leaves the bunker out (it goes with
  the land).
- **The computer** reads it: it plays on the full state and already reads every foreign building (strike targets by building value, spy
  targets, the old Fortifications in its defence estimates). That is kept: `defPower`, `aiDroneTarget`, `aiBombTarget`, `bestBld` and the computer's own odds
  count a foreign bunker. Making the computer blind to bunkers only would be a new rule of its own.
- What can still be inferred: a friend's force that digs in in your province (the dug-in rule's "fortified friendly province") shows its owner a
  dug-in shield, and a raid that wrecks less than expected may be a bunker's doing. Neither names the bunker or its level.

### 7.5 The computer

`aiBunkerWant`: its capital at level 3 once enemy forces stand next to it (level 5 for an empire of over 150 provinces, 4 with over $500M; the
old Fortifications II and III), level 1 whenever it is at war (2 with over $350M); another city with something to shield (a Missile Silo,
Airbase II, Naval Yard II or Army Base III) level 1 when enemies stand next to it and it has over $250M (one chance in four a turn). At peace
it keeps the starting level 1 and pays no more upkeep. Computer nations start no wars among themselves, so this mostly answers a person's war.
`.test/bunker.js`: a computer capital with an enemy army next to it went 1 1 1 2 2 3 3 4 over eight days.

### 7.6 Old saves

A save without `S.bk` (made before the Bunker): Fortifications I, II, III become levels **1, 3, 5** (`BUNKER_OLD`): the old top is the new top
and the old middle the new middle, and no province is weaker than it was (old I/II/III: 20/36/49% less damage; new 1/3/5: 33/56/82%). A
Fortifications level under construction carries on as the matching level with its hours (its price was paid), a knocked-out one stays knocked
out, each seat is told once. `.test/bunker.js` loads `.test/fixtures/bunker-oldsave.json` (made by master cbe8d87: Fortifications I, II and III
in two nations and a level II going up).

### 7.7 Balance

Computer nations do not go to war with each other, so in all-computer games the bunker changes little: every capital keeps its level 1, which
now costs $1M a day and protects more (33% instead of 20%). Measured before (master cbe8d87) and after:

- nations world, `node tools/nations-balance.js` (5 seeds, 60 days): **ALL PASS** before and after; tier land on day 60 S 102-104% / A 119-121% /
  B 126-128% / C 131-135% before, S 102-103% / A 115-120% / B 126-128% / C 131-136% after; T7 speed 731 ms a game day on the plan's scale (budget 1250).
- classic world, `node tools/headless.js --days 30` (seeds 12345 / 7 / 99): nations' units 1659 / 1578 / 1564 before, 1629 / 1561 / 1581 after;
  provinces captured 1185 / 1129 / 1146 before, 1146 / 1157 / 1240 after; 15 nations alive in all; within the seed-to-seed spread.
- `tools/golden-12345.txt` was recorded again: the fingerprint differs from day 1 (the bunker's upkeep changes every nation's money from the first
  hour, and the save carries `S.bk`); `node tools/headless.js --check` is deterministic.

Against a person's nation the bunker is the owner's rule as given: a level 5 capital with a dug-in garrison takes 14.4% of the damage (before:
Fortifications III, 51% × 0.8 = 41%), so a capital the computer has built up needs about three times the force it needed before.

## 8. Intelligence: spotted or identified (owner's MAP-2 feedback, 2026-11-18)

Like Conflict of Nations: **seeing a foreign force only tells you that something is there.** Its nation, size, unit types, name and health are
known only once it is **identified**, by proper recon or by fighting it. Rules: `armyKnown`, `armyIdent`, `armyView`, `intelNote` in
`rules/vision.js` (sight itself: `visibleSet`, `armyVisible`; what the screen shows: `armyShown`); the page asks `knowA` (index.html) before it shows anything about a
foreign force.

**Shown at all (owner 2026-11-25: "enemy armies outside my territory still show as 'unidentified'. They shouldn't show at all. I only see
them once they cross into my land, or when one of my units sees them within its sight range").** A foreign force appears on your map only
when (1) it stands in your or an ally's land, or, on the move, it is over that land (a column marching in shows the moment it crosses
the border, not when it sets off: on the screen by the province drawn under it as it is drawn along the road, `armyVisibleAt`; for the rules
by its spot at the hour mark); (2) it is inside the sight range of one of your or an ally's units (VIS-1: ground forces and fleets 50 km,
Special Forces 100 / 150; aircraft in flight 150; drones, fighter patrols and recon wings 200; a UAV on station 250-500; a maritime patrol 400,
ships at sea; a satellite's strip 150; warships' sonar for submarines); (3) a recon reveal covers its province; (4) your forces are fighting
it (B3.8); or (5) as a location-only '?' inside an AWACS orbit (AIR-3). Nothing else shows it: cities and airbases no longer see past the
border, and sending a force into a province no longer shows what is in it before you get there. The fog drawn on the map follows the same
sight. Ranged fire needs the same sight (`armyVisible`): a gun needs your land or a unit of yours to spot its target. A foreign air wing shows
where it flies in your sight, not from take-off. The border advisor counts only forces you have identified (it names their nation and
strength). A province's panel tells of a battle there only when you have a force in it or see one of the forces fighting.

**Spotted (only the '?' badge).** Anything shown that nothing identifies: ordinary sight of any force (infantry, tanks, ships: 50 km), your
own and allied land, a province revealed by someone else's UAV, manned aircraft in flight (150 km, patrols 200 km), and a plain AWACS
(location only, as before). The map draws one grey '?' badge with a dashed edge
where the force stands (one per province, a marching force its own): no flag, no count, no unit type icon, no 3D models or figures. Hover
text and tap say **Unidentified army** (Spotted, or Detected by AWACS) and how to identify it, nothing more. The same holds for the province's
hover text and sheet (Garrison: ? Unidentified army), the battle box (? Unidentified army instead of a side's nation and units), the route
chip and the planned route (no odds against it: *an unidentified army is there: its strength is not in these odds*), Army Info (refused),
the chase and bombard labels (*an unidentified army*), the blockade rings and trade detours of its fleets, the war warning's threat figures
and the diplomacy intel (`haveIntelOn`).

**Identified (everything: nation, units, health, name, 3D models).**

| what | reveals | how long |
|---|---|---|
| your own forces, an **ally's** forces | always | always |
| **Recon UAV on station** (UAV I-V) | everything inside its range (250-500 km; Wide-Area Sensors 1 and 2: 15% and 30% farther, so up to 650 km) | while it loiters, then the provinces under it **12 h** more (`S.intel`, its loiter + 12 h from arrival, the same span as its reveal) |
| any **drone wing in flight** (Recon UAV, Strike Drones, Swarm Drones) | everything inside its sight (200 km) | while it is there |
| **reconnaissance satellite** | its strip (150 km each side of this hour's track) | while it passes |
| **Phased-Array AWACS** (AWACS II) | within half its radar range (250 km) | while it orbits (a plain AWACS only locates: '?') |
| **maritime patrol** on a hunt, warships' **sonar** | ships at sea in its range / their own sea zone and the next ones | while there |
| **Mobile SAM or jammer** (radar) | aircraft in flight over its province or the next ones | while in flight there |
| **Special Forces** (the recon unit on the ground) | everything inside their own sight (100 km, 150 with Night Optics) | while in range |
| **battle**: a force of yours (or an ally's) fighting in the same province, at war | the forces you fight there | while the battle lasts |
| an agent's **reconnaissance** (Intelligence) | the target province and its neighbours | 3 days |

Nothing else is remembered: once the recon has gone (and the UAV's or the agent's span is over) the force is a '?' again.

**Side colour.** None: the '?' badge is the same grey for an enemy, a neutral and an independent, following the owner's words (*only an
unknown badge*). Conflict of Nations shows the nation colour; the owner asked for less. Whether you are at war with the land it stands on is
still shown by the borders and the province's owner.

**The AI.** It does not use the fog (as before): it plays on the full state, so it knows exact enemy units it could not see; its recon UAVs pick
targets by `S.reveal`. This is unchanged (it would change its play and its balance) and listed for the owner. Ranged fire (`rangedTargets`) and
the AI's guns need only a spotted target, as before. The rules never ask `armyKnown`, so the golden is unchanged. Only seats keep `S.intel`
(the AI does not need it), so an AI-only game saves the same state as before; an old save without it loads and plays.

**S.reveal** (a UAV's or an agent's reveal) is shared by every nation, as before: a province another nation's UAV revealed is in your sight
too, but that only spots: identification is your own (and your allies') recon.

Tests: `node .test/intel.js` (and `node .test/intel.js 440 900` on a phone); `node .test/vision.js`, `node .test/fog-outside.js` (the owner's
2026-11-25 rule).

## 9. Mercenaries in battle (owner D2, approved 2026-12-03; docs/MERCENARIES.md)

Four contract units, hired at a Mercenary Outpost in new nations-world games only (DECISIONS BLD-15, UNI-13). In battle they are ordinary
ground units (class `soft`, stack limit and frontage as above), with these differences:

| unit | attack / defence / health | in battle |
|---|---|---|
| Contract Riflemen | 4 / 3.5 / 10 | line infantry |
| Contract Guards | 2 / 4.5 / 10 | holds ground; x0.4 against armour |
| Contract Air Defence | 4 / 2 / 7 | x2.5 against aircraft, x3.0 against drones, x4.0 against helicopters (x3.0 once the regular Mobile Anti-Air exists, `MERC_HELI`); in the air-defence gauntlet it counts 0.75 of a Mobile SAM in its province and 35% of that next door (`MERC_AD`, `adAround`); it cannot shoot down missiles |
| Contract Drone Team | 5 / 1.5 / 6 | x1.6 against armour, x1.4 against Mobile Artillery, MLRS and Mobile SAM; fights only in its own province's battles |

- **The ground counter channel.** Before this, a ground unit's `vsU` counters were read only against aircraft. `battleStep` (rules/tick.js)
  now reads them between ground units too (`GVSU_T`: artillery, MLRS, SAM), but only while a Drone Team is in the battle, so every other
  battle runs exactly as before (the golden fingerprint did not move).
- **Morale 90 on joining**, no research upgrades (the army bar shows a "C" badge where other units show their Mark).
- **One leaves a day** while its nation is short of money or manpower at the day change, the most wounded first (`mercLeave`, rules/economy.js).

Tests: `node tools/merc-check.js --scenarios`; `node .test/merc-page.js`.
