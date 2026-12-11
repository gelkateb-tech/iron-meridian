# Space Force and jamming (Step 4 proposal b, 10 December 2026)

Proposal only. No game code changed, nothing spent. Waiting for the owner's OK. The satellite you can buy (E2) is its own proposal, docs/SATELLITE-PROPOSAL-1210.md, built on this one. Stealth is docs/STEALTH-PROPOSAL-1210.md.

**The owner's words (9 December 12:32, part 10, verbatim):**
> SPACE FORCE (after the globe work and radar stations; proposal with numbers first; combine it with the paid satellite unit already in your Step 4 list: level 5 Airbase, level 2 missile silo, shown in the shop with its level, HP and radar range):
> - Satellites build on the satellites already in the code (the Space section). They are the easier part. Anti-satellite missiles are the hard part: late-game, hard to research, expensive.
> - Satellites are hidden. Only radar stations can spot them.
> - Jamming: radar stations get it at level 4 of 5, which is an expensive one-time upgrade. AWACS get it with a late research upgrade. Same flow as launching a missile: tap the unit, a Jam button shows on the right, pick a target.
> - Targets: satellites, enemy radar stations, enemy AWACS, and enemy anti-air (which misses more often while jammed). A jam lasts 2 hours, with a 12-hour cooldown per jammer.
> - Whoever jams first wins: a jammed radar or AWACS can't jam back until its 2 hours are up. Several jammers can take turns.
> - Each jam costs a medium amount of resources (propose which). Each extra radar station costs more than the last, and so does each extra AWACS, so nobody can build a wall of jammers.
> - Not in: no spaceport, no orbital strike, no separate jamming unit, no other space extras.

And LATER.md, "Radar station": "Buildable in any province, not only in cities. About 300 km vision, more with each level. Enemies can see it, target it and destroy it."

Pictures: shots/2026-12-10/store/ (space-*: jamming and the Radar Station; globe-*: missiles, satellites and impacts on the globe; desktop and phone, drawn over real game shots; source docs/mockups/space-1210.html). Line numbers are at the main session's branch (claude/compassionate-cray-r5zl80, 6798988).

## 1. How CoN does it (what is known)

- CoN has no satellites, no anti-satellite weapons and no jamming action that we could find. It has radar units and buildings that see aircraft by their "radar signature" (LOW or HIGH), and a "Reveal Stealth" upgrade on its Mobile Radar and AWACS (from search text, not checked on the page: conflictnations-wiki.pages.dev/Mobile_Radar.html, /AWACS.html, /Field_of_View.html).
- So Space Force is ours. What we take from CoN is only the feel: radar picks things up, it is a target, and the flow of tapping a unit and then a target, as with CoN's missiles.

## 2. What the game has today

| Part | Today | Where |
|---|---|---|
| Reconnaissance Satellites | Research in the Missiles tab (day 5 / 11 / 17): 3 / 4 / 5 satellites, the third level widens the strip by 15%. A launch costs $220M + 25k electronics + 10k rare, from a Missile Silo or the capital. Each satellite sweeps the world once a game day on a wavy track and identifies everything in a strip 150 km either side. They never end and nothing can hit them | rules/data.js:553-554; rules/air.js:701-712; rules/research.js:105; VIS_KM.sat rules/data.js:718 |
| Who sees satellites | **Everyone sees every satellite** on the flat map | index.html `drawSats` |
| Radar | No radar building. Radar is the AWACS (locates within 500 km, `VIS_KM.aew`; the Phased-Array AWACS identifies within half), and the Mobile SAM / jammer that spot stealth wings next to them | rules/vision.js:96, 175, 207-218 |
| Mobile Jammer | A ground unit (Army Base III) that shoots down drones. Not touched here | rules/data.js:71 |
| Missile launch flow | Tap the silo city or the force, a missile row on the right, pick a target | index.html missile dropdown (being restyled, owner 17:10 part 2) |
| Building cost | Each level costs 1.6 times the last; the Army Base has a rise for each extra one (`riseOf`, `FAC_RISE`) | rules/production.js:84-86 |

## 3. In short

1. **A new building, the Radar Station** (5 levels, any province). It sees aircraft, missiles, ships and satellites far out, and it is the **only** thing that spots satellites.
2. **Satellites become hidden.** Your enemy's satellites are not drawn for you unless one of your (or an ally's) radar stations has them in range.
3. **Anti-Satellite Missile:** the hardest missile research in the game (day 24), fired from Silo III at a satellite your radar has spotted.
4. **Jamming:** Radar Station level IV (an expensive one-time step) and AWACS with a late research. 2 hours on, 12 hours cooldown, costs money and electronics. Targets: satellites, radar stations, AWACS, anti-air.
5. **No wall of jammers:** each extra Radar Station costs 30% more than the last, each extra AWACS 20% more.

## 4. The Radar Station

| | Level I | II | III | IV (jamming) | V |
|---|---|---|---|---|---|
| Radar range | 300 km | 350 km | 400 km | 450 km | 500 km |
| Cost, first station | $60M, 10k materials, 12k electronics | $96M | $154M | **$492M** (twice a normal step) | $393M |
| Build time | 3 days | 3 days | 3 days | **6 days** | 4.5 days |
| Jamming | no | no | no | **yes** | yes |

- **Where:** any province you hold, city or countryside, like the Recruiting Office and the Bunker (`where:'any'`). One per province.
- **Costs** follow the game's own rule (each level 1.6 times the last, rules/production.js:86), with level IV doubled. Electronics in the cost, because it is radar.
- **What it sees, within its range:** it **locates** (the '?' marker, as the AWACS does) aircraft, helicopters, drones, missiles in flight and ships; it **spots satellites** (their type and owner, section 5). It never identifies forces. Ground forces: only in its own province and next to it, like a city. Stealth: by level, in the stealth proposal.
- **Everyone sees it:** it is drawn on the map for every nation, like a city building. It can be bombed and hit by missiles like any building (each hit takes a level; at 0 it is gone).
- **Each extra one costs more:** your second Radar Station costs 1.3 times the first (every level of it), the third 1.69 times, the fourth 2.2 times, the fifth 2.9 times. The same mechanism as the Army Base's rise (`riseOf`), with its own factor of 1.3. A station that is destroyed stops counting.

## 5. Satellites under Space Force

Everything of today's Reconnaissance Satellites stays (research, numbers, launch cost, the daily sweep), with three changes:

1. **Hidden.** Another nation's satellite is drawn only while its position this hour is inside the range of one of your (or an ally's) radar stations. Then you see it, its owner and, for this hour, its strip. Your own and your allies' are always drawn. The globe and the flat map use the same check.
2. **Its owner is told** when it is spotted: a small "Spotted by radar" tag on it, and one dispatch a game day at most.
3. **It can be destroyed:** by an Anti-Satellite Missile (section 6). A satellite has HP: 10 for the Reconnaissance Satellite; the Watch Satellite's HP is in its own proposal.

## 6. The Anti-Satellite Missile (the hard part)

**Research** (Missiles tab, Satellites line, after Reconnaissance Satellites):

| | Anti-Satellite Missile |
|---|---|
| Opens on | **day 24**, the latest research in the Missiles tab (the Nuclear Warhead opens on day 20) |
| Needs | Reconnaissance Satellites II and Anti-Missile Shield II |
| Research cost | **$420M, 120k materials, 160k rare, 12 days** (the Nuclear Warhead: $390M, 90k, 112k, 10 days) |

**The missile:**

| | Anti-Satellite Missile | for comparison: Nuclear Ballistic Missile |
|---|---|---|
| Cost | **$220M**, 20k oil, 30k materials, 10k iron, 30k electronics, 25k rare | $400M, 30k, 40k, 16k, 30k, 30k |
| Build | 96 h, **Missile Silo III** and up | 120 h, Silo II |
| Limits | 1 a silo, 3 a nation; one launch a nation every 24 h | 1 a silo, 3 a nation |
| Target | an enemy satellite that your or an ally's radar station spots **right now** | a province |
| Flight | 1 hour, nothing can shoot it down | |
| Hit | **80%**: 12 damage. A Reconnaissance Satellite (10 HP) is destroyed | |
| Diplomacy | only at a nation you are at war with | |

- Fired with the missile flow: tap the silo city, Anti-Satellite Missile in the row, then tap a spotted satellite on the map or the globe.
- On the globe: a thin bright line climbing to the satellite, and a flash when it hits (the globe proposal draws it).

## 7. Jamming

**Who can jam:**
- A **Radar Station of level IV or V**.
- An **AWACS on station** (in its orbit over the target point), with the new research **Airborne Jamming** in its upgrades (Strategic Air, AWACS line): opens on **day 20**, one level, for any AWACS (decision 9).

**The flow (like a missile launch):** tap the Radar Station's province or the AWACS wing. A **Jam** button shows on the right (on a phone: in the bottom sheet), with the cost and "Ready" or the cooldown left. Tap Jam, pick a target on the map or the globe (only targets in range light up), confirm.

**Range:** the jammer's own radar range (Radar Station 450 or 500 km; AWACS 500 km, more with High-Power Radar).

**Targets** (they must be seen or located by your side at that moment):

| Target | While jammed (2 hours) |
|---|---|
| A satellite (spotted) | sees nothing: no strip, no stare |
| A Radar Station | sees nothing, spots no satellites, cannot jam |
| An AWACS on station | no radar picture, no fighter data-link bonus, cannot jam |
| An anti-air force (Mobile SAM, Mobile Anti-Air, Contract Air Defence; a fleet with frigates or cruisers) | **its anti-air hits 50% less**: half the damage to aircraft, half the chance to hit a missile |

**The rules:**
- **A jam lasts 2 hours.** The jammer then waits **12 hours** (counted from the start of its jam) before it can jam again.
- **Whoever jams first wins:** a jammed Radar Station or AWACS cannot start a jam until its 2 hours are over. A jam already running when its jammer is jammed carries on to its end.
- **Taking turns:** a target that is jammed cannot be jammed again until its jam ends (no wasted jams). Then another jammer can jam it: three stations can keep one enemy radar blind for 6 hours.
- **Cost of one jam:** **$25M and 3,000 electronics** (about 45% of a mid nation's daily electronics; Turkey makes 6,600 a day at the start). An AWACS also uses its normal fuel.
- **What each side sees:** the target gets a jagged violet ring and a countdown ("Jammed 1:42"); its owner gets one dispatch and its panel says what is off. The jammer shows a thin violet beam to the target while it lasts.

**Each extra AWACS costs more:** your second AWACS (alive) costs 1.2 times the first in everything, the third 1.44 times, and so on. Destroyed ones stop counting.

## 8. Not in (as the owner said)

No spaceport, no orbital strike, no new jamming unit (the existing Mobile Jammer keeps its job against drones), no other space extras.

**No gold speed-up for the jamming cooldown** (owner, 11 December). The 12 hours always run in full.

## 9. Computer nations, old saves, the golden run

- **Computer nations:** my default is that they build Radar Stations (one or two, near their capital and front), but do not jam and do not fire Anti-Satellite Missiles at first. If they never build any of it, the golden run stays the same; if they build radar stations, it changes once, with your OK (decision 12).
- **Old saves:** no stations, no jams; satellites already in orbit get 10 HP and become hidden. Nothing is lost.
- **Rules:** a new building in `BUILD` (added last, so `BK` order and the save format keep their places), a new missile in `MISSILES`, two research nodes, the jam state on the jammer and the target (added only when used).

## 10. Order and effort

- After the globe work (missiles in arcs, satellites on the globe) and with the Radar Station's 5 pictures (Gemini, angled style; about $0.25, at most $0.50 with redos; cost shown first).
- Then: radar stations and hidden satellites; then jamming; then the Anti-Satellite Missile; then the Watch Satellite (its own proposal).
- About 4 to 5 days in all, strongest model at high effort (new rules, things you'd see and feel), with headless checks: satellites hidden and spotted, every jam rule, the cost rises, old saves.

## 11. Decisions for the owner (my recommendation in brackets)

1. Radar Station ranges 300 / 350 / 400 / 450 / 500 km by level? [yes]
2. Radar Station costs: $60M, 10k materials, 12k electronics at level I, each level 1.6 times the last, **level IV twice a normal step ($492M, 6 days)**? [yes]
3. What it sees: locates aircraft, missiles, ships and satellites in range, never identifies, ground forces only next to it? [yes]
4. Each extra Radar Station costs 30% more than the last (1.3, 1.69, 2.2, 2.9)? [yes]
5. Each extra AWACS costs 20% more than the last? [yes]
6. Satellites hidden: drawn for others only while in range of their radar station, with a "Spotted" tag and one dispatch a day for the owner? [yes]
7. Anti-Satellite Missile: research on day 24 ($420M, 120k materials, 160k rare, 12 days, needs Reconnaissance Satellites II and Anti-Missile Shield II); the missile $220M + goods, Silo III, 1 a silo, 3 a nation, one launch a day, 80% hit, at war only? [yes]
8. Jam cost: $25M and 3,000 electronics a jam? [yes; other options: oil instead of money, or 2,000 / 5,000 electronics]
9. AWACS jamming: research "Airborne Jamming" on day 20, any AWACS (not only the Phased-Array one)? [yes]
10. Jammed anti-air hits 50% less (damage to aircraft and the chance to hit missiles)? [yes; option: 35% less]
11. A target already jammed cannot be jammed again until it ends; a jam in progress carries on if its jammer gets jammed? [yes]
12. Computer nations build radar stations but do not jam or fire Anti-Satellite Missiles at first (the golden run changes once, with your OK)? [yes]
13. The 5 Radar Station pictures from Gemini in the angled building style, about $0.25 (cost shown again before the batch)? [yes]
