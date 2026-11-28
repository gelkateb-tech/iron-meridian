# Scan look proposal (2026-11-28; proposal only, waiting for the owner)

**SCAN LOOK: proposal only. Nothing is built yet, and no image generation is used: everything below is drawn in code.**

Units that scan get a quiet animation on the map, centred on the point their sight is measured from:

- **Radar units** get a **radar sweep**: a thin line turning around the unit, a soft fading trail behind it, and a faint range ring.
- **Ships, submarines and the Maritime Patrol Aircraft** get a **sonar ping** instead: soft rings that spread out to the range.

It is display only. It changes nothing in the rules, the fog, combat, saves or the rules' flight positions (rules/vision.js flightPos, capOver), and nothing is saved. What you see stays exactly what you see today. The sweep is only an animation, and no contact flashes when the line passes (section 3).

Every range below comes from the rules as they are on master today (rules/vision.js visibleSet, rules/data.js VIS_KM, UNITS[t].vis, rules/air.js UAV_LV, rules/research.js multipliers), plus the Recon Vehicle from branch recon-vehicle (65a7d10, not merged yet).

---

### 1. Every unit it goes on

**Drawn radius.** The radius is the rules range itself: km × KM_W world units (KM_W = 0.1155 world units per km), at the current zoom. In screen pixels:

| Zoom | hexPx | px per km |
|---|---|---|
| Play zoom, desktop | 44 | 0.42 |
| Play zoom, phone | 34 | 0.33 |
| Closest zoom (ZMAX 20) | 240 | 2.31 |

**Centre.** The sweep or ping is centred on the point the rules measure the sight from, so its ring sits on the edge the fog already shows:

- **An aircraft on station** (patrol, orbit, hunt, UAV over its target): the mission's target point. That is flightPos while on station, and the drawn plane flies its racetrack round it.
- **A ground force or fleet:** its drawn spot (dispPos). This eases between the rules' hour-mark spots, so while it marches the ring can lead or trail the fog edge by up to one hour's march. The fog itself moves on the hour.

**Key.** The look is chosen by unit type plus mission, in one table in index.html. A type that does not exist yet (rcn on master) is skipped, so the Recon Vehicle's sweep switches on by itself when recon-vehicle merges.

#### 1a. The units the owner named

| Unit (id) | Name | Look | When it shows | Rules range (km) used for the ring | Drawn radius: desktop play / phone play / closest |
|---|---|---|---|---|---|
| drone | **Recon UAV** | radar sweep | Only on station (a Recon mission, phase 'over', its loiter of 12-24 h). Not on the way out or back: see Q2 | The UAV level's view on station, uavOf(owner).vis: UAV I-V 250 / 300 / 350 / 400 / 500, then Wide-Area Sensors x1.15 / x1.3 (at most 650). Its in-flight 200 is inside that, so it is not drawn | 250: 106 / 82 / 577 px. 500: 212 / 164 / 1155 px. 650: 275 / 213 / 1501 px |
| awacs | **AWACS** | radar sweep (slow) | Only on its Orbit (phase 'over', 16 h). An AWACS in flight sees nothing in the rules (vision.js skips it), so it gets no sweep in flight | visAewKm: 500, then High-Power Radar x1.15 / x1.3 (575 / 650). This is the location-only range ('?' contacts), so the land inside stays fogged as today. With the Phased-Array AWACS (awacs_g2) an inner ring at half the range (250-325) marks where it identifies. It is shown only while selected: Q6 | 500: 212 / 164 / 1155 px. 650: 275 / 213 / 1501 px |
| mpa | **Maritime Patrol Aircraft** | sonar ping | Only on a sea hunt (phase 'over', 12 h, or 18 h with Long-Endurance) | visMpaKm: 400, then Sonobuoy Field x1.2 / x1.4 (480 / 560). Sea only in the rules (ships and submerged subs). Its own 150 km in-flight sight is inside this, so it is not drawn | 400: 169 / 131 / 924 px. 560: 237 / 183 / 1293 px |
| rcn | **Recon Vehicle** (branch recon-vehicle, not on master yet) | radar sweep (quick) | Always, for any force that has a Recon Vehicle in it: standing, marching, or aboard ships | The force's own sight (armyVisKm), which is what the fog uses: 70, or 80 with Mast-Mounted Sensors (rcn_optics x8/7). In a force with Special Forces it is 100 / 150. Signature Reduction changes how others see it, not its own sight, so the ring does not change | 70: 30 / 23 / 162 px. 80: 34 / 26 / 185 px |
| sam | **Mobile SAM (SAM radar)** | radar sweep (quick) | Always, for any force with a Mobile SAM in it | The force's own sight, armyVisKm: 50, the circle the fog clears. Its radar's other rule (it identifies aircraft, and spots stealth bombers, over its own province and the provinces next to it) is counted by province, not as a circle in km. That reach is about 200-300 km: the median distance to a neighbouring province is 216 km, and the farthest neighbour's median is 300. See Q4 | 50: 21 / 16 / 115 px |
| frig, crui, sub, carr | **Ships' sonar: Frigate, Cruiser, Attack Submarine, Aircraft Carrier** | sonar ping (the submarine's fainter and slower: Q8) | Only at sea, standing or sailing. This is the rules' own sonar test: not in the air, not flying, standing in a sea province, with warships (shipsN > 0). In port (a coastal city, a land province) the rules give no sonar, so there is no ping | The fleet's own sight, armyVisKm: 50, the circle the fog clears. Sonar itself is counted in whole sea zones: the fleet's zone and the zones next to it (Towed Sonar on a frigate: two zones out). Sea zones are huge (the median distance to the next zone's point is 1,111 km), so that reach cannot be drawn as an honest circle. See Q5 | 50: 21 / 16 / 115 px |
| asf | **Air Superiority Fighter on patrol** | radar sweep | Only on patrol (phase 'patrol', its 12 h on station). Not on the way out or back | VIS_KM.patrol 200 (in flight it sees 150; on patrol the rules raise it to 200) | 200: 85 / 65 / 462 px |
| jet | **Strike Fighter on patrol** (its Patrol order, a wing of Strike Fighters alone) | radar sweep | Only on patrol (phase 'patrol'). Not on strikes, and not on the way out or back | VIS_KM.patrol 200 | 200: 85 / 65 / 462 px |

Notes on the ships:

- **Corvette, Destroyer, Ballistic Missile Submarine:** not in the game. They are marked slots in BASE_LV (corv, dest, ssbn) with no unit behind them. The ping follows the rules' own test (shipsN: every naval-class unit), so they would get it as soon as they exist.
- **A fleet carrying troops** pings only when it has warships. Transport alone has no sonar in the rules.

The ring shows sight, not the fighters' combat cover. A patrol also fights over the provinces next to its target (capOver), and those are counted by province. The ring is not that cover.

#### 1b. Other units that see or identify (flagged, with a default)

| Unit (id) | What it does in the rules | Default | Why |
|---|---|---|---|
| int, **Interceptor on patrol** | The same patrol as the Air Superiority Fighter: phase 'patrol', VIS_KM.patrol 200 | **In** (radar sweep, as the ASF) | It flies exactly the same patrol and sees exactly the same 200 km. Leaving it out would make two identical patrols look different |
| sdrone, swarm, **Strike Drone, Swarm Drones** | In flight they see 200 km and identify (VIS_DRONE) | **Out** | They are attack drones on strikes. Their sight is a side effect, and a sweep on every swarm would make busy maps busier. Q3 |
| drone, **Recon UAV on the way out or back** | In flight 200 km, identifies | **Out** (on station only) | The trip is short, and the job is the loiter. Q2 |
| spec, **Special Forces** | Sight 100 km (150 with Night Optics), identify inside it. The rules' first "recon unit" | **Out** | Covert raiders, not an emitter: a turning radar line on hidden infantry reads wrong. Q3 |
| jam, **Mobile Jammer** | The same radar rule as the SAM: it identifies aircraft and spots stealth bombers over its province and the provinces next to it. Sight 50 | **Out** | The owner named the SAM radar only, and a jammer jams. Q3 |
| Satellites | A strip 150 km to each side (x1.15 with Reconnaissance Satellites III) along this hour's ground track. Identifies | **Out** | A strip, not a circle, and the satellite already has its own orbit drawing |
| Any other aircraft in flight (bombers, helicopters, Strike Fighters on strikes, the MPA and AWACS on their way, air drops) | 150 km around them as they fly | **Out** | Ordinary sight, not a scan mission |
| Other ground forces and fleets | 50 km | **Out** | Ordinary sight |
| Own land, cities, airbases | Their own land, nothing past the border | **Out** | There is no range to draw. There is no radar station building in the game (BUILD: Army Base, Airbase, Arms Industry, Recruiting Office, Bunker, Missile Silo, Naval Yard) |

**Whose units.** The look is drawn for your own scanners, and for your allies' in a softer tint, because allies' sensors feed your view in the rules (visibleSet counts them). Enemy scanners get none (Q1).

---

### 2. The look

**Radar sweep**

- **The line:** 1.2 css px, from the unit out to the ring, with a slightly brighter tip.
- **Turning:** clockwise. One turn takes:
  - AWACS 10 s (a real rotodome turns at about 6 rpm)
  - Recon UAV and fighter patrols 8 s
  - Mobile SAM and Recon Vehicle 4 s
  
  Each unit starts at its own angle, taken from its id, so neighbours never turn in step.
- **The trail:** a soft wedge 60° behind the line. It fades from the line's brightness to nothing across the wedge, and a little towards the centre.
- **The range ring:** 1 css px, very faint, always there while the sweep shows.

**Sonar ping**

- **A ping:** two soft rings 0.4 s apart. Each grows from the unit's counter to the range in 2.5 s, easing out (fast at first, then slowing), and fades as it grows. Then a rest, so one ping comes every 4 s. The MPA's comes every 5 s, a sonobuoy rhythm.
- **Each ring:** a wide, faint halo stroke under a thin core stroke. No gradients.
- **The range ring:** one very faint static ring at the range, so the reach reads between pings.

**Colours**

| Whose | Radar | Sonar |
|---|---|---|
| Own | pale cyan-white, rgb(170, 235, 255) | aqua-white, rgb(160, 230, 240) |
| Allied | the same, a little bluer, at 70% of own's alpha | the same, a little bluer, at 70% of own's alpha |
| Enemy | none by default (Q1). If wanted: muted red, rgb(240, 110, 100) | none by default (Q1) |

The colours stay the same by day and by night.

**Alpha levels**

| | Ring | Sweep line | Trail (at the line) | Sonar ring (when it starts) |
|---|---|---|---|---|
| Not selected | 0.10 | 0.28 | 0.10 | 0.22 |
| Selected | 0.25 | 0.55 | 0.20 | 0.40 |

"Selected" means the unit itself is selected, or a group or stack it is in.

**Zoom**

- **Play zoom:** every scanner listed above shows where its ring is big enough (rules below). At desktop play zoom (hexPx 44) that means AWACS, UAV, MPA and fighter patrols. The 50-70 km rings of SAMs, ships and the Recon Vehicle are 21-34 px across the counter, so they show only from a little closer, unless selected (Q7).
- **Too small:** nothing is drawn while the ring's radius is under the counter's half-width plus 6 px (about 22 px on desktop, 24 on a phone). Below that the ring would sit under the counter plate.
  - Exception: a selected unit still shows its ring and a short sweep once the radius is 12 px or more.
  - Out at the world view, everything is off.
- **Closest zoom:** AWACS, UAV and MPA rings are bigger than the screen (924-1501 px).
  - The trail fades as the ring grows past the screen's diagonal: its alpha is multiplied by diagonal / radius, never below 0.4. A big wedge passing over the whole screen stays a soft shade, not a flash.
  - The line and the ring stay.
- **Off screen:** a ring whose box misses the screen is skipped.

**Fog.** Only forces you can see get the look. Own and allied scanners are always known to you, and nothing is drawn for a unit the map does not draw. The look sits over the terrain and the fog, and under counters, figures and labels.

**Many units (the budget)**

- **Cap:** at most 16 animated sweeps and 12 animated pings on screen on desktop, 8 and 6 on a phone.
  - Who animates first: the selected unit, then own before allied, then the nearest to the screen's centre.
  - Past the cap a scanner keeps only its faint static ring.
- **Overlap:** with more than 4 animated scanners on screen, every one's alpha is multiplied by √(4 / n). Twelve overlapping AWACS stay as calm as four.

**Phone budget and frame cost**

- **No per-frame gradients.** The trail wedge is baked once into a cached sprite per size bucket: 128, 256 and 512 device px, at most 512 on a phone. It is drawn each frame with one rotated drawImage.
  - The bake uses createConicGradient where the browser has it. Elsewhere, 24 thin wedges of falling alpha are drawn into the sprite once.
  - No shadowBlur and no filters.
- **Per sweep per frame:** 1 drawImage, 1 arc stroke, 1 line.
- **Per ping per frame:** at most 4 arc strokes and the static ring.
- **Cost target:**

  | Where | Animated scanners | Map draw time added |
  |---|---|---|
  | Desktop | 16 | under 0.5 ms a frame |
  | Phone emulation (iPhone 14 Pro, CPU x4) | 8 | under 1.5 ms a frame |

  Pan and zoom frame rate is measured before and after with .test/perf-ui.js (desktop and --phone) and the panfps checks. No fall of more than 2 fps is allowed.
- **Frame rate:**
  - Frames the map already draws (marching forces, flights, the camera) carry the animation at no extra cost.
  - When the animation is the only thing moving, it asks for at most 30 fps on desktop and 20 fps on a phone, through the redraw scheduler (animIn).
  - With the Battery saver it runs at 10 fps, as ambient motion does.
  - While paused with no input it rests, as all ambient motion does (ambIdle).
- **Paused game:** the sweep and the pings stand still, as the patrolling aircraft do (Q9).
- **Reduced motion:** the static range ring only, with no sweep or ping.

---

### 3. No blips

The sweep changes nothing that is shown:

- An enemy force inside a range stays on the map all the time, exactly as today. The line passing over it does not light, flash, brighten or redraw it. Nothing is tied to the line's angle except the line and its trail.
- The animation reads no fog, sight or combat data of its own. It takes the range numbers listed above (the same functions visibleSet calls) and the drawn position of your own and allied units. It writes nothing back to the rules or the save.
- It never calls visibleSet, armyVisible or armyShown, and it never changes their cached sets.

**How it will be tested** (.test/scan-look.js, added to the standard checks):

1. A scripted scene with each unit in 1a on its mission. The listed scanners are drawn, at their rules radius, and nothing else is.
2. **No blips:** with enemy forces inside every range, the foreign counters drawn (ids and positions) and visibleSet / armyShown / armyKnown are identical:
   - with the scan look on and off
   - across 12 sweep angles and 8 ping phases
3. The rules golden fingerprint (tools/golden-12345.txt), headless --check, and nat-oldsave (an old save loads) are unchanged and pass.
4. Pan and zoom frame rate before and after, desktop and phone (section 2).

Screenshots and a short clip (5-8 s, at most 1600 px wide) at play zoom and closest zoom, desktop and phone, go to the shots branch. The Recon Vehicle's shots come from a throwaway local branch that merges recon-vehicle into scan-look. That merge is not committed to scan-look.

**PATROL LOOP** (the owner's second item, a separate job). The sweep of a patrolling fighter or an AWACS is centred on the patrol point, not on the plane, so it is correct with today's wide racetrack too. Once the loop is made small and slow near the centre, the plane flies close to the sweep's hub.

---

### 4. Questions for the owner (default in brackets)

1. **Q1. Enemy scanners:** show a muted red sweep or ping on enemy scanners you have identified? [No. Only your own, plus your allies' in a softer tint, because their sensors feed your view.]
2. **Q2. Recon UAV in transit:** also sweep on its way out and back, at its in-flight 200 km? [No. On station only.]
3. **Q3. The flagged units:** add a sweep to Strike Drones and Swarm Drones in flight, Special Forces and the Mobile Jammer? Interceptors on patrol get it by default, the same as the ASF. [Interceptor yes. The others no.]
4. **Q4. SAM radar radius:** draw the SAM's 50 km sight, the circle the fog clears? Or, instead, an approximate circle for its radar's real reach (its own province and the provinces next to it, about 200-300 km)? The second is not exact, because the rule counts provinces, not km. [50 km sight.]
5. **Q5. Ships' sonar:** ping to the fleet's 50 km sight? Or also, while the fleet is selected, faintly outline the sea zones its sonar actually covers (its zone and the next ones, two zones out with Towed Sonar)? [50 km ping. The sea-zone outline only when selected.]
6. **Q6. Phased-Array AWACS:** show the inner "identifies" ring at half range always, or only when selected? [Only when selected.]
7. **Q7. Small rings at play zoom:** SAMs, ships and the Recon Vehicle (21-34 px at desktop play zoom) show only once the ring clears the counter, unless selected. OK? [Yes.]
8. **Q8. Submarines:** a fainter, slower ping (every 6 s, one ring), as a submarine mostly listens? [Yes.]
9. **Q9. Paused game:** the sweep and the pings stand still while paused, as the patrolling aircraft do? [Yes.]
10. **Q10. A setting:** a "Scan animation" switch in Settings (on by default; off leaves only the faint range rings)? [Yes.]
11. **Q11. Label when selected:** a small chip on the selected scanner's ring, such as "Radar 575 km" or "Sonar 50 km", like the attack-range label? [No. The unit card already says it.]
12. **Q12. Sonar rings and land:** should the MPA's rings be cut to the sea, since it sees only at sea? Cutting costs a clip path per frame. [No. Full rings, faint. The fog already shows what it sees.]
