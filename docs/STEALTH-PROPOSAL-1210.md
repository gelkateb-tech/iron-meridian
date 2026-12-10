# Stealth units (Step 4 proposal d, E4, 10 December 2026)

Proposal only. No game code changed, nothing spent. Waiting for the owner's OK.

**The owner's words (9 December, part E, item 4, verbatim; docs/OWNER-NOTES-2026-12-09.md):**

> 4. Stealth units: work them out. Propose at which levels SAMs and radar detect stealth units, and what each side sees.

**Related owner words (9 December 12:32, part 10, Space Force, verbatim):**

> - Satellites are hidden. Only radar stations can spot them.
> - Jamming: radar stations get it at level 4 of 5, which is an expensive one-time upgrade. AWACS get it with a late research upgrade. ...
> - Targets: satellites, enemy radar stations, enemy AWACS, and enemy anti-air (which misses more often while jammed). ...

**Where it ties in.** The Radar Station (a new building, levels I-V) and jamming are in docs/SPACE-FORCE-PROPOSAL-1210.md. That doc sets the station's ranges (300 / 350 / 400 / 450 / 500 km), costs and jam rules. This doc only sets **which station level shows which stealth unit, and how**. If the owner changes the station's ranges there, the stealth numbers here follow, because they are set as a share of the station's range.

Line numbers are at the main session's branch (claude/compassionate-cray-r5zl80, 6798988). Pictures: shots/2026-12-10/store/ (stealth-*, desktop and phone).

## 1. In short

- Three kinds of hidden unit: **Stealth** (the Stealth Bomber), **Low-observable** (UAV III-V and the Low-Observable Strike Drone, which the research already calls that), and **Submerged** (submarines, found by sound, not radar).
- Three things an enemy can see: **Not seen** (nothing drawn), **Faint contact** (a faint '?' where it flies: no nation, type or size), **Identified** (the full marker, as any enemy wing).
- One table of sensors in km, on the VIS_KM scale. Close-in radar (Mobile SAM, jammer, warships, the Phased-Array AWACS up close) **identifies**. Long-range radar (AWACS, Radar Station) gives **only a faint contact**, and only from Radar Station III. Nothing else sees stealth in flight: not troops, fighters, satellites, UAVs, or your own land.
- The owner of a stealth wing always knows how it is seen: a stealth line on its panel ("Hidden", "Faint contact", "Seen by enemy radar") and a dispatch when that changes.
- A stealth wing is shown identified over its target for the hour it drops its bombs.
- Jamming a radar, AWACS or anti-air force blinds it to stealth for the jam's 2 hours.
- No new stealth unit is decided here. A stealth fighter, a stealth ship and a stealthy Fifth-Generation Fighter are on the decision list.

## 2. What exists today (checked in the code)

| What | Today | Where |
|---|---|---|
| Stealth Bomber | $330M, Airbase V, unlock day 14 (needs Strategic Bomber Upgrade and Stealth Airframes). `lo:{ad:0.35, air:0.4}`: SAMs, the Mobile Anti-Air gun, frigates and cruisers (`LO_AD`) hit it 35% as often as a Heavy Bomber, aircraft 40% | rules/data.js:81, :197-204, :504 |
| Hidden in flight | Only from another nation's view. Seen only from that nation's own (or an ally's) **Mobile SAM or Mobile Jammer standing in the province under it or next to it** (`loSpotted`), which also identifies it | rules/vision.js:206-218, :175 |
| AWACS | A '?' contact within **half** its radar range (250 km; 288 / 325 with High-Power Radar), never identified (`loLocated`). The Phased-Array AWACS does no better against stealth | rules/vision.js:212-215 |
| On the ground (parked) | Seen like any other force | rules/vision.js:209 |
| Where the hiding happens | In the page only (index.html:14318-14321). The rules' `armyView` (what a later server would send each player) does not hide it | rules/vision.js:180-183 |
| UAV III-V (Low-Observable Airframe) | Air defence hits 40% less (55% at UAV V). On the page an enemy UAV III+ is drawn only near your SAM or jammer, or under your AWACS (`uavSpotted`) | rules/air.js:7-8, index.html:9369 |
| Low-Observable Strike Drone (generation 2, day 17) | Air defence hits 30% less. No effect on sight at all | rules/research.js:81, rules/data.js:498 |
| Submarines | Submerged: only warships' sonar (own sea zone and the next ones; Towed Sonar two), a maritime patrol on a hunt (400 km, Sonobuoy Field +20% / +40%) or a battle find them. Sonar identifies | rules/vision.js:95-97, :134-135, :174 |
| Spotted or identified | docs/COMBAT.md section 8 (VIS-2): a '?' plate tells only that something is there; identification gives nation, units, health | rules/vision.js:144-185 |
| The computer | Buys Stealth Bombers only from day 60, at war with a power that fields SAM stacks, one wing of 2 a nation. It plays on the full state, so fog never changes its play | rules/ai.js:527-541 |
| Branch `recruit-stealth` | The first Stealth Bomber commit (11 November, 177e5c09). Its content is already on main in a later form (Airbase V, km-based AWACS contact, tests `.test/stealth*.js`). **Nothing left to merge; it can be closed.** | git |

**Things that don't fit together today (found while checking):**
1. "In or next to its province" is very uneven. Neighbouring land provinces are 159 / 216 / 334 km apart (quarter, median, three quarters; measured on the world map), and the farthest neighbour of a province is 216 / 300 / 420 km. So a SAM in Siberia sees a stealth wing twice as far as one in Europe.
2. Frigates, cruisers and the Mobile Anti-Air gun **shoot** stealth bombers (`LO_AD`) but never **see** them.
3. The Mobile SAM's and jammer's radar also identifies **every** aircraft over its province or the next ones (rules/vision.js:175), not only stealth ones.
4. UAV III+ hiding is page-only; the Low-Observable Strike Drone is not hidden at all.
5. A later online server sending `armyView` would leak hidden stealth wings (docs/ONLINE-SERVER.md anti-cheat). The fix is part of this job (section 11).

## 3. How Conflict of Nations does it (layout and features only)

All from search text, not checked on the pages:
- Radar alone does not see stealth. Some units get a separate "Reveal Stealth" ability by research: the Mobile Radar and the AWACS around day 25 (one doctrine earlier), its theatre air-defence unit around day 28; the Mobile SAM later in the game. Any hidden enemy inside the sight range of a unit with Reveal Stealth is shown. ([Mobile Radar](https://conflictnations-wiki.pages.dev/Mobile_Radar.html), [AWACS](https://conflictnations-wiki.pages.dev/AWACS.html), [Theatre Defense System](https://conflictnations-wiki.pages.dev/Theatre_Defense_System.html), [Field of View](https://conflictnations-wiki.pages.dev/Field_of_View.html))
- Its stealth fighters are invisible until close, and stealthy while not attacking. ([Stealth Strike Fighter](https://conflictofnations.wiki.gg/wiki/Stealth_Strike_Fighter))
- Naval patrol aircraft reveal submarines; recon units reveal special forces. ([Naval Patrol Aircraft](https://conflictofnations.wiki.gg/wiki/Naval_Patrol_Aircraft), [player guide](https://www.levelwinner.com/?p=37118))
- Helicopters fly low and avoid most radar (from the same search text).

Ours differs on purpose: a graded ladder (faint contact, then identified) instead of an on/off "reveal", so radar investments pay off step by step and each side can read what the other knows.

## 4. Which units are stealth

| Grade | Units | Hidden from | Today |
|---|---|---|---|
| **Stealth** | Stealth Bomber (in flight) | everything except the radar in section 5 | as today, with km ranges |
| **Low-observable** | UAV III, IV, V; Low-Observable Strike Drone (in flight) | everything except the radar in section 5 (more of it sees them than sees the bomber) | UAV III+ page-only; strike drone not hidden (decision 2) |
| **Submerged** | Attack Submarine; Nuclear Submarine if approved | everything except sonar and maritime patrol (as today) | unchanged |

Their combat factors stay where they are (bomber 0.35 / 0.4, UAV 0.6 / 0.45, strike drone 0.7). Special Forces stay hidden by their own rule (only seen up close by forces); not part of this.

**Candidates, none decided (decisions 3-5):**
- **Stealth fighter.** Two ways. (a) No new unit: the Air Superiority Fighter's generation 2, "Fifth-Generation Fighter" (day 14), becomes Low-observable in flight. No new picture or model. (b) A new unit (for example at Airbase V). It needs a Gemini concept picture per doctrine first (about $0.25 for 5) and Tripo (about 200 credits), and changes the golden run. My recommendation: neither now; if you want one, (a).
- **Stealth drone.** Already in the game: UAV III+ and the Low-Observable Strike Drone. Nothing new needed.
- **Stealth ship.** For example a "Stealth Corvette" generation 2 (docs/NEW-SHIPS-PROPOSAL.md lists the name; the Corvette is not built). Seen by other ships only within 25 km instead of 50. My recommendation: not now; revisit with the new ships.

## 5. The detection ladder (who sees what, in km)

Measured from the sensor to the aircraft at the hour mark, the same circles as all other sight (`visIn`). What your allies' sensors see, you see (as today).

| Sensor | Low-observable drones | Stealth Bomber | Today (bomber) |
|---|---|---|---|
| Your land, troops (50 km), aircraft (150), fighter patrols (200), cities, satellites, UAVs | not seen | not seen | not seen |
| **Mobile Anti-Air gun** | identified within 50 km (generation 2 Gun-Missile System: 100) | not seen | not seen |
| **Mobile Jammer** | identified within 150 km | identified within 150 km | in or next to its province |
| **Mobile SAM** | identified within 150 km | identified within 150 km | in or next to its province |
| **Long-Range SAM** (SAM generation 2, day 13) | identified within 200 km | identified within 200 km | same as the SAM |
| **Frigate, Cruiser** | identified within 100 km | identified within 100 km | not seen (but they shoot it) |
| Aircraft Carrier, submarines | not seen | not seen | not seen |
| **AWACS** (500 km; 575 / 650 with High-Power Radar) | faint contact in its whole range | faint contact within half (250 km) | same |
| **Phased-Array AWACS** (AWACS generation 2, day 17) | identified within half (250), faint contact beyond | **identified within a quarter (125 km)**, faint contact within half | faint contact within half |
| **Radar Station I** (300 km) | faint contact within half (150) | not seen | (new building) |
| **Radar Station II** (350 km) | faint contact within half (175) | not seen | |
| **Radar Station III** (400 km) | faint contact in its whole range (400) | **faint contact within half (200)** | |
| **Radar Station IV** (450 km, the jamming level) | faint contact, 450 | faint contact within half (225) | |
| **Radar Station V** (500 km) | faint contact, 500 | **faint contact in its whole range (500)** | |

Why these numbers:
- **150 km** for the SAM and jammer is today's "in or next to" made even: the same reach everywhere, a little under the median distance to a neighbouring province's point (216 km). **200 km** with Long-Range SAM matches its text "covers neighbouring provinces at full strength" (rules/data.js:458).
- **Warships 100 km**: they already shoot it; now they also see it close by, a bit less than a SAM.
- **Radar Stations never identify**, as the Space Force doc says ("It never identifies forces"). They are the early warning; SAMs, jammers, warships and the Phased-Array AWACS are the eyes that name the enemy.
- **Level III** is the first level that sees the bomber, so one cheap station cannot cancel a $330M bomber. **Level V** covers 500 km, so a full network warns early but still needs close-in radar to identify.
- Low-observable drones are cheaper and less hidden: every radar sees them a step earlier.

**Satellites:** never see a stealth aircraft in flight (as today), nor a submerged submarine. They see parked aircraft and surfaced fleets like any force. (The owner's "satellites are hidden; only radar stations spot them" is about seeing the satellites themselves: the Space Force doc.)

**Submarines (the sound ladder, unchanged):** warship sonar (own sea zone and the next ones; Frigate Towed Sonar two), a maritime patrol on a hunt (400 km, Sonobuoy Field +20% / +40%), a battle, and the Nuclear Submarine's 12 h reveal after firing (docs/NUCLEAR-SUB-PROPOSAL-1210.md, Quiet Patrol 2 if approved). Radar Stations, AWACS and satellites never hear a submarine (decision 15). New: the same owner warning as the bomber (section 7), as "Heard by enemy sonar".

## 6. Spotted and identified (COMBAT.md section 8, VIS-2)

The three states map onto the existing two-level rule:
- **Not seen** = not shown (`armyShown` false).
- **Faint contact** = shown, not identified (`unk:true`), drawn as today's '?' plate but faint, with a thin dashed ring (decision 9). Hover / tap: "Faint radar contact. An unknown stealth aircraft. Seen by: your AWACS over Malatya. To identify it: a Mobile SAM within 150 km, a Phased-Array AWACS within 125 km."
- **Identified** = the full marker (picture, counter, nation colour), as any identified enemy wing. Hover and Army Info as today.

## 7. What the owner of the stealth wing sees

- **Stealth line on the wing panel**, under the status (as the UAV's "stealth 40%" line, index.html:16509). Three states:
  - green, eye crossed: **Hidden from enemy radar**;
  - amber: **Faint contact on enemy radar** ("an enemy AWACS shows a '?' where it flies");
  - red: **Seen by enemy radar: identified** ("an enemy Mobile SAM within 150 km has it on radar").
  It names the **kind** of sensor, not where it stands (decision 11).
- **On the map:** a small "SEEN" or "CONTACT" tag next to the wing while it is seen (nothing while hidden).
- **A dispatch** when its state gets worse: "1st Stealth Bomber Wing is seen by enemy radar near Aleppo." At most once per state per mission.
- **Army Info** gets a "Stealth · in flight" block: hidden from, faint contact by, identified by (with km), and its state now. The Air & drone guide row and the strike-plan text (index.html:16495, :16790, :16822) get the same ladder.
- Submarines: the fleet panel gets "Heard by enemy sonar" in the same way.

Mockups: stealth-desk-own-wing-seen.jpg, stealth-phone-own-wing-seen.jpg, stealth-desk-army-info.jpg, stealth-phone-army-info.jpg.

## 8. What the enemy sees

| State | Map | Dispatch | Panel / tap |
|---|---|---|---|
| Not seen | nothing | none | nothing |
| Faint contact | faint '?' plate with a dashed ring, where it flies | "Faint radar contact near Adana: an unknown stealth aircraft." Once per wing per mission | "Faint radar contact", who sees it, what would identify it |
| Identified | full wing marker and counter | "Syrian Stealth Bombers (3) seen near Adana by your Mobile SAM." Once per wing per mission | full, as any wing |
| It bombs | **shown identified over the target for 1 hour** to the target's owner and allies (decision 12) | today's strike report, unchanged | full |

A faint contact says "stealth" openly (decision 9): the faint look gives it away anyway, and it tells the player what to do (put up fighters, move a SAM).

Mockups: stealth-desk-enemy-wing.jpg, stealth-phone-enemy-wing.jpg (the real game map; the "Identified" column is the game's own drawing with a SAM next door).

## 9. Jamming (ties into docs/SPACE-FORCE-PROPOSAL-1210.md section 7)

- A **jammed Radar Station or AWACS** shows no stealth contacts or identifications for the jam's 2 hours (it "sees nothing").
- A **jammed anti-air force** (Mobile SAM, Mobile Anti-Air, Contract Air Defence, a fleet with frigates or cruisers) also loses its stealth sight for those 2 hours, on top of hitting 50% less.
- So the attacker's play is: jam the target's SAMs or radar, then send the bombers in during the 2 hours. That uses the Space Force jam as it is; nothing new to build for it.
- The **Mobile Jammer unit** (anti-drone vehicle) is not "jamming" in that sense. It keeps its job and its stealth sight (150 km). The two names stay as the Space Force doc has them.

## 10. Combat effects

**Today:** detection does not change combat at all. A raid always runs the target province's anti-air (`aaFire` before the drop, rules/air.js:372) and any fighter patrol over the target or next door (`capOver`, :282), at 35% / 40% of their hits on a Heavy Bomber. Example: one Mobile SAM does about 20 to a Heavy Bomber wing and 7 to a stealth wing; one Air Superiority Fighter about 36 and 14.

**Option (decision 14), "cued fire":** if the defender has the wing **identified** at the hour of the raid (by any sensor of its own or an ally's), its anti-air hits it at 50% (SAM 10 instead of 7) and its fighters at 55% (20 instead of 14). A faint contact changes nothing. A jammed sensor gives no cue. This gives radar networks a real fighting role, without making the bomber stronger anywhere: undetected raids stay exactly as today.

My recommendation: yes. The other way (fighters can only intercept a bomber that is at least a contact) would make the bomber much stronger, so I don't suggest it.

## 11. The computer, old saves, golden run, build

- **Computer:** it plays on the full state (AI-2), so the ladder never changes its choices. It keeps its stealth rules (day 60, one wing of 2). If cued fire is chosen: when stealth raids hit it (`S.airHit`), it weights Long-Range SAM and a Radar Station up to level III in the hit provinces a little higher. Radar Station building in general is the Space Force doc's.
- **Rules, not the page:** one function `loSeen(a, n)` in rules/vision.js returns 0 not seen, 1 faint contact, 2 identified, from a sensor table `LO_KM` in rules/data.js (the km above). `armyView` uses it, so a later server never sends a hidden wing. The page's `loHidden`, `loLocated` and `uavSpotted` calls (index.html:9369, :14318-14321) read it instead. The SAM and jammer's identification of ordinary aircraft (rules/vision.js:175) moves to the same 150 / 200 km circle (note 3 in section 2).
- **Old saves:** nothing new is saved except, only when used, the hour a wing's bombing reveal ends and the "already told" marks on a wing. Old saves load; a game with no Radar Stations simply has no station rows.
- **Golden run:** the ladder, the warnings and the reveal only change what seats are shown; the computer ignores fog and nothing is saved, so the golden stays the same. Cued fire is a rules change, but no stealth aircraft or Low-observable drone exists in the 10-day golden game (the Stealth Bomber is researched at the earliest about day 23, UAV III about day 17), so it should stay the same too; the run must still be done to prove it. The Radar Station itself (Space Force doc) and any new stealth unit change the golden run and need your OK.
- **Tests:** `.test/stealth.js` and `.test/stealth-ui.js` change their fog cases (province to km); new cases for warships, the Phased-Array AWACS, each Radar Station level, jamming, the reveal after bombing, `armyView` never sending a hidden wing, and the owner's stealth line. `node tools/split-golden.js 10 12345` must print "GOLDEN same".

## 12. Order and size

- Build it **together with or right after the Radar Station** (Space Force doc, step "radar stations and hidden satellites"), and the jamming hook with the jamming step. Building the ladder first would mean touching the same sight code twice (standing rule 1).
- About 1.5-2 days. strongest model, high effort (new rules and what each side sees).
- No Gemini or Tripo needed, unless a new stealth unit is chosen (decision 3 or 5).

## 13. Mockups (shots/2026-12-10/store/, HTML over real game shots, Turkey vs Syria; source docs/mockups/stealth-1210.html)

- stealth-desk-own-wing-seen.jpg, stealth-phone-own-wing-seen.jpg: your own Stealth Bomber wing over Aleppo, seen by an enemy SAM: red stealth line on the panel, "SEEN" tag on the map, the dispatch; on desktop, a legend of the three states.
- stealth-desk-enemy-wing.jpg, stealth-phone-enemy-wing.jpg: an enemy Stealth Bomber wing over Adana, as Turkey sees it: not seen, faint contact (with the tap card), identified.
- stealth-desk-army-info.jpg, stealth-phone-army-info.jpg: Army Info with the new "Stealth · in flight" block.

## 14. Decisions for the owner (my recommendation in brackets)

1. Three grades: Stealth (Stealth Bomber), Low-observable (UAV III-V, Low-Observable Strike Drone), Submerged (submarines)? [yes]
2. The Low-Observable Strike Drone becomes hidden in flight like UAV III+ (today it only takes fewer hits)? [yes]
3. A stealth fighter: none, the Fifth-Generation Fighter made Low-observable, or a new unit? [none now; if yes, the Fifth-Generation Fighter, no new art]
4. A stealth drone as a new unit? [no: UAV III+ and the Low-Observable Strike Drone already are]
5. A stealth ship (for example a Stealth Corvette)? [not now; with the new ships]
6. SAM and jammer see stealth within 150 km, Long-Range SAM 200 km (today: their province and the next)? [yes; other option: SAMs see stealth only after a research step, as in CoN]
7. Frigates and cruisers see stealth within 100 km; the Mobile Anti-Air gun sees Low-observable drones within 50 km (100 with generation 2) but never the bomber? [yes]
8. AWACS as today (faint contact within half range); the Phased-Array AWACS identifies the bomber within a quarter of its range (125 km)? [yes]
9. Radar Station: no stealth at I-II, the bomber as a faint contact within half its range at III-IV and in its whole range at V; Low-observable drones a step earlier; never identified? [yes]
10. Faint contacts drawn faint with a dashed ring and named "unknown stealth aircraft" (other option: the same '?' as any contact, saying nothing about stealth)? [faint, named stealth]
11. The owner's stealth line names the kind of sensor that sees the wing (SAM, AWACS, Radar Station), not where it is (other options: no warning; or name the place)? [kind, not place]
12. A stealth wing is shown identified over its target for 1 hour when it bombs? [yes]
13. Dispatches: one for the defender at first contact and at identification, one for the owner when the wing becomes seen; at most once per state per mission? [yes]
14. Cued fire: an identified stealth wing is hit at 50% (anti-air) and 55% (fighters) instead of 35% / 40%? [yes]
15. Submarines: radar, AWACS and satellites never find them; sonar and maritime patrol as today; the fleet panel says "Heard by enemy sonar"? [yes]
16. A jammed radar, AWACS or anti-air force sees no stealth for the jam's 2 hours? [yes]
17. Build it with or right after the Radar Station, strongest model at high effort, about 1.5-2 days? [yes]
18. Close the old `recruit-stealth` branch (its content is on main)? [yes]
