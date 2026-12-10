# Nuclear Submarine (proposal, 10 December 2026)

Proposal only. No code, no pictures, nothing spent. Waiting for the owner's OK.

**The owner's words (9 December, 12:32, part 8, verbatim; the full line, with its model and effort note, is in docs/OWNER-NOTES-2026-12-09.md):**

> 8. NEW UNIT PROPOSAL: NUCLEAR SUBMARINE (proposal first, wait for my OK; after the Step 2 Missile Defence rules; ...)
> - The regular submarine stays torpedoes only.
> - The Nuclear Submarine can launch any ballistic missile, nuclear ones included. One missile every 24 hours, reloading at sea. It gets its own research line.
> - Propose its stats, cost and research. Then Gemini concept picture, my OK, Tripo (it joins the roster with the other ships).

**Where it comes from.** The Naval Yard V slot `ssbn` already exists (rules/data.js:133 and :137, "Ballistic Missile Submarine ... no such ship yet"). The New Ships proposal (docs/NEW-SHIPS-PROPOSAL.md, defaults taken 28 November, not built) gave that ship its stats and a magazine of 4-6 missiles loaded only in port, cruise missiles included. **This proposal replaces that ship's missile rules and research line** with the owner's new words. Its approved stats, its reveal after firing and the computer's caps are kept. The Attack Submarine does not change.

Line numbers are at commit d2ba6bcd.

## 1. In short

- A slow, hidden, lightly armed submarine that fires the nation's ballistic missiles from the sea: plain, chemical and nuclear.
- One launch every 24 hours per submarine. It never goes home to reload: each launch takes a missile from the nation's silo stock.
- So every missile limit stays as today: stock, silo limits, 3 Nuclear Ballistic Missiles a nation, one nuclear ballistic launch a nation every 24 h. The submarine adds **reach and a launch point nobody can bomb**, not more missiles.
- Firing shows it to everyone for 12 hours. Sonar, maritime patrol aircraft and hunting ships find and sink it as they do the Attack Submarine.

## 2. The owner's words, and what this proposal adds

| Owner's word | This proposal | Follows or adds |
|---|---|---|
| Regular submarine: torpedoes only | No change to the Attack Submarine's rules | follows |
| Any ballistic missile, nuclear included | Ballistic, Chemical Ballistic, Nuclear Ballistic; the ICBM too once it exists | follows ("any") |
| One every 24 hours | Each submarine's own 24 h clock; nothing shortens it | follows |
| Reloading at sea | Each launch draws one missile from the nation's silo stock; no magazine, no trips home | **reading of the words** (decision 2) |
| Its own research line | Navy column, 7 steps (section 6) | follows |
| (not said) | Fires only when stopped at sea, not in a battle | adds (decision 4) |
| (not said) | Shown to everyone for 12 h after it fires (from the approved New Ships rule) | adds (decision 4) |
| (not said) | Unlock needs Conventional Warhead | adds (decision 6) |
| (not said) | Quiet Patrol 2: surface sonar hears it only in the listener's own sea zone | **new rule** (decision 7) |
| (not said) | The Attack Submarine's generation 2 renamed "Fast Attack Submarine" | **changes an existing name** (decision 8) |

## 3. Stats beside today's ships

| | Frigate (frig) | Attack Submarine (sub) | Cruiser (crui) | Aircraft Carrier (carr) | **Nuclear Submarine (ssbn), new** |
|---|---|---|---|---|---|
| Job | escort, air shield | hidden ship killer, raider | heavy guns, missile shield | floating airbase | **hidden ballistic missile launcher** |
| Cost $M | 52 | 48 | 66 | 124 | **150** |
| Oil / mat / iron / elec / rare (x1,000 in game) | 6/6/12/4/0 | 4/5/10/4/0 | 10/10/20/6/0 | 14/15/32/10/3 | **8/14/26/14/8** |
| Manpower | 6k | 5k | 8k | 10k | **8k** |
| Attack / Defence / HP | 4 / 5 / 14 | 6 / 2 / 9 | 7 / 6 / 20 | 3 / 6 / 26 | **2 / 3 / 14** |
| Damage x vs ships | 1.0 | 2.0 | 1.3 | 0.6 | **1.0, only in a battle** |
| Speed (hexes a day) | 6 | 5.4 | 5.8 | 5 | **5** |
| Build time | 60 h | 60 h | 96 h | 120 h; 96 h in practice (only Yard V builds it, x0.8) | **132 h; 106 h in practice (only Yard V)** |
| Upkeep $M a day / fuel | 3 / 1 | 2 / 1 | 5 / 2 | 7 / 2 | **7 / 1** |
| Gun range | 80 km | 40 km, ships only | 150 km | none | **none** |
| Raids convoys, blockades | yes, 80 km | yes, 40 km (raids x1.3) | yes, 150 km | yes, air wing 120 km | **no** |
| Shoots missiles (MSL_DEF) | 2 shots x 4 HP | no | 3 shots x 6 HP | no | **no** |
| Hidden at sea | no | yes | no | no | **yes** |
| Launches missiles | no | no (torpedoes only) | no | no | **ballistic: plain, chemical, nuclear** |
| Naval Yard level | I | III | III | V | **V** (the existing slot) |
| Research to build it | none | none | none | Carrier unlock | **Nuclear Submarine unlock** (section 6) |

As data (added at the **end** of UNITS, so the order of today's units does not move):
`ssbn: {name:'Nuclear Submarine', short:'SSB', cls:'naval', cost:150, oil:8, metal:14, iron:26, elec:14, rare:8, mp:8, atk:2, def:3, hp:14, spd:5, build:132, upk:7, fuel:1, req:{b:'yard', l:5}, tech:'u_ssbn', vs:{naval:1.0, soft:0, armored:0, air:0}, role:'Hidden submarine that fires ballistic missiles from the sea.'}`
Plus `UNIT_NICK.ssbn = 'Nuclear sub'` and `ssbn:2.5` in the Maritime Patrol Aircraft's `vsU`. It stays out of `BLOCKADE_KM` and `RANGE_KM`, so it never raids, blockades or shells.

Model names per doctrine (text only, like every ship): US/NATO SSBN-616, SSBN-726, SSBN-826; Eastern Project 667A, Project 667BDRM, Project 955A; China Type 092, Type 094, Type 096; Europe Resolution, Vanguard, Dreadnought; Export Project 629, S2, S4.

## 4. How it holds and fires missiles (today's missile rules)

| Question | Proposal |
|---|---|
| Which missiles | Ballistic, Chemical Ballistic, Nuclear Ballistic (`bm`, `chem`, `nuc`); the Nuclear ICBM once it exists. No cruise missiles. |
| Own stock or the nation's | **The nation's.** The submarine holds no missiles. A launch takes one from the nearest working silo that stores that kind (`mstock(p)[k]--`, the same stock a silo launch uses). |
| Why the nation's | "Reloading at sea" with no trips home, and nothing new to count: stock limits, `perSilo`, `perNation`, the shared 3 (`MSL_GRP.nucBig`), and the chemical and nuclear stock lost with a captured city (`wmdSweep`, rules/air.js:578) all stay as they are. |
| "Working" silo | Its stock must be usable now (`mslUp`, rules/production.js:279). A silo knocked out by a strike cannot supply the submarine until it is repaired. Bombing or taking silo cities still starves the fleet. |
| One every 24 hours | Each submarine has its own clock (`a.mslT`, the hour of its last launch). A new submarine leaves the yard ready. The clock runs anywhere. |
| Nation-wide waits | Kept, shared with the silos: Chemical Ballistic one a nation every 12 h, Nuclear Ballistic one every 24 h (`cd`, `N.wmdT`). Subs never raise the rate of nuclear launches. |
| Where it may fire | At sea, stopped, not in a battle. |
| Range | Measured from its sea zone: 26 hexes (4,680 km); 29 and 32 with Ballistic Missile Range 1 and 2. |
| Targets, warnings, diplomacy | Exactly as a silo launch (`missileCheck` without the silo lines): at war, never your own land, chemical on land only, the nuclear marks and memory, every seat told of a nuclear launch. |
| Flight and interception | Unchanged: ballistic body, 16 HP, always 4 h in flight (nuclear 6 h; the shortest flight rule, so a launch from close by gives no less warning). The defence fires in the last hour, wherever the launch came from. |
| After firing | **The submarine** is shown to every nation for 12 h, wherever it sails (identified, as if in sight). With Quiet Patrol 1: 6 h after a plain Ballistic Missile; chemical and nuclear always 12 h (as the approved New Ships rule: "conventional missiles only"). |
| If it sinks | Nothing is lost but the submarine. |
| Launch card | Today's card with "From: <submarine>, <sea zone>", "Missile from the stock at <city> (2 left)", "Ready again in 24 h" and the warning "Firing shows this submarine to everyone for 12 h". The army bar shows "Missile ready" or "Ready in 14 h". |

Code: a new launch path from a force, `launchFromSub(a, to, k)`, because `missileCheck` refuses a sea province as the launch point (rules/air.js:400, "Not your silo"). The missile in flight keeps `from` = the sea zone (for the arc, the range and who sees the launch) and `src` = the city whose stock it used.

Why the submarine, not its sea zone, is shown: the approved text said "its sea zone". In 12 h it sails about 2.5 hexes, and the next sea zone's centre is about 6.7 hexes away (median over neighbouring sea zones), so in practice it is the same; showing the boat is simpler and cannot catch other ships by accident.

## 5. Hidden, and who finds it

It is submerged like the Attack Submarine: `subOnly` (rules/vision.js:117) counts `sub` and `ssbn` together, so a fleet of only submarines stays hidden. **A Frigate or Cruiser in its fleet ends that:** the fleet is seen like any surface fleet.

| Hunter (today) | Finds it | Hits it |
|---|---|---|
| Any warship, Attack Subs included (sonar, rules/vision.js:97) | its own sea zone and the zones next to it; a Frigate with Towed Sonar two zones away | Frigate 4 x 1.0, Cruiser 7 x 1.3, **Attack Sub 6 x 2.0 = 12** (the best ship against it) |
| Maritime Patrol Aircraft on a hunt (`mpaHunt`, rules/air.js:278) | its zone and the zones next to it, 400 km sight, Sonobuoy Field +20% / +40% | `ssbn:2.5` in its `vsU`, as for the Attack Sub; the hunt's "submarines first" weight counts it too |
| Satellites, UAV, AWACS, recon | no, while submerged | - |
| Everyone | for 12 h after it fires | - |

One Maritime Patrol Aircraft, no research, morale 80 (`mpaHunt` attacks on arrival, then every 3 h; `hurt` in rules/combat.js): about 10.8 damage before defence. That is 7.2 to an Attack Sub (sunk in 2 attacks, 3 h) and 6.2 to a Nuclear Submarine (3 attacks, 6 h). Generation 2 with Quiet Patrol 1 (defence 5, HP 18): 4.8 an attack, 4 attacks, 9 h. A patrol overhead is still its death; staying unseen is its defence.

Quiet Patrol 2 adds the one new rule: a warship's sonar hears it only in that warship's own sea zone (Towed Sonar: next door too). Maritime patrol is unchanged.

## 6. Research line (Navy, its own column)

Prices from the game's own formulas (`R_PRICE`, rules/data.js:407) on a $150M unit; materials in the table's units (x1,000 in game). Shown as coming from the Attack Submarine (dashed family line, no requirement). The unlock needs **Conventional Warhead** (`msl2`): without ballistic missiles the submarine has nothing to fire. RES-3 already makes exceptions to "one spine node above" for the missile line and the Stealth Bomber; this is one more, done the same way (`req` on the line, like the Stealth Bomber's).

| Step | Opens | Price | Days | Adds |
|---|---|---|---|---|
| **Nuclear Submarine** (unlock) | day 12, needs Conventional Warhead | $165M, mat 20, rare 50 | 6 | Naval Yard V builds it |
| Protection 1 | day 15 | $240M, mat 26, iron 26, elec 11, rare 3 | 2 | defence +12% |
| Quiet Patrol 1 | day 16 | $115M, mat 20, rare 20 | 3 | defence +1; shown 6 h (not 12) after a plain Ballistic Missile |
| Quiet Patrol 2 | day 21 | $205M, mat 30, rare 26 | 4 | sonar hears it only in the listener's own sea zone (Towed Sonar: next door) |
| Protection 2 | day 22 | $360M, mat 39, iron 39, elec 17, rare 5 | 2 | defence +25% |
| **Generation 2: Strategic Missile Submarine** | day 24 | $390M, mat 50, iron 52, elec 28, rare 68 | 6 | defence +1, HP +4, speed +0.8 |
| Protection 3 | day 28 | $480M, mat 52, iron 52, elec 22, rare 8 | 3 | defence +40%; the line's last step, so it also trains 15% faster |

- No Firepower steps (`noFp`): attack is not its job.
- Range and warhead upgrades stay on the missile lines (Ballistic Missile Range, Heavier Warhead), so they help silos and submarines alike.
- Nothing shortens the 24 hours (the owner's number).

**Timing against the other units (earliest days, a nation that rushes it):**

| | Opens | Earliest in use |
|---|---|---|
| Aircraft Carrier (for comparison) | day 7 | day 13 researched, then 96 h at a Yard V |
| **Nuclear Submarine** | day 12 | researched day 18; first boat about day 23 if a Yard V is ready (106 h) |
| Nuclear missiles, from a silo or a submarine | Nuclear Warhead day 20, 10 days | first Nuclear Ballistic Missile about day 35 (108 h at Silo II) |
| Stealth Bomber (for comparison) | day 14 | researched day 23 |
| Nuclear ICBM (later, docs/MISSILES-PLAN2.md D) | research day 28 | about day 44 |

So the far nations (the USA, Japan, Australia, Brazil) can fire nuclear missiles from the sea about 9 days before the ICBM. The approved New Ships answer (question 7) accepted exactly this, with the 12 h reveal on every nuclear launch as the brake.

## 7. How the computer uses it (rules/ai.js)

- **Builds** one only with a Yard V, Conventional Warhead and Ballistic Missiles in stock or building, at war or holding nuclear missiles. Weight 0.8 when no enemy core province is within ballistic range of its own cities (the USA, Japan, Australia and Brazil case), else 0.2. At most 1 a nation, 2 with 6 or more naval cities (the approved New Ships caps).
- **Yard V:** today the computer takes its main yard past III only with Carrier Aviation (`aiYardUp`, ai.js:643-652). The Nuclear Submarine unlock must open that too, or the computer never builds one.
- **Research** weight for the unlock: 0.6 for those far nations with a Yard IV or higher, else 0.1.
- **Patrols** to a sea zone within range of its best targets (the existing missile target scoring), with no enemy warship seen within 2 zones; stops there.
- **Fires** when its clock is ready and a target scores, plain Ballistic first; chemical and nuclear only under the existing `aiChem` / `aiNuc` rules. Then sails 1-2 zones away while it is shown. Goes home below 50% health.
- **Defends against it:** the anti-submarine count (`enemyMix().sub`, ai.js:368) and the maritime patrol weight (`w.mpa`, ai.js:425) count `ssbn` like `sub`.
- **Missile threat:** `aiMslThreat` (ai.js:215) looks only at where enemy missiles are stored: a stock counts if it is within range of the computer's capital or silo cities. A US city is never in range of Moscow, so it must also count an enemy submarine: a threat when the target is within ballistic range plus one day's sailing (5 hexes) of the submarine and its nation holds Ballistic Missiles. The computer plays on the full state (AI-2), so it knows where the submarine is. Missile Defence's own trigger (approved defaults, "an enemy holds ballistic missiles in reach") uses the same test.

## 8. Missile Defence (Step 2) and the submarine

The Missile Defence rules are the approved defaults of docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md section 1 (3 shots x 8 HP, full strength next door, aim x0.75 against ballistic missiles, $72M, Army Base V, opened by Anti-Missile Shield I). Branch `aa-job3` holds no job 3 commit yet (its head is anti-air job 2, already on master).

- **Same odds from the sea.** A submarine's missile is an ordinary ballistic missile when the defence fires. Chance to stop one lone ballistic missile (from that proposal, no shield / Shield III): 2 Missile Defence 22% / 51%, 3 Missile Defence 40% / 75%, 6 Missile Defence 46% / 80%.
- **It does not swamp defences.** One missile a day per submarine. The shot-sharing rule (one budget an hour per defender) bites only when several missiles land in the same hour. A submarine can join a silo salvo timed to land together, and then it counts like any other missile.
- **Nothing defends the submarine** but escorts: a Frigate or Cruiser in its fleet fires at missiles aimed at that sea zone, as today. But escorts also give its position away (section 5). Missile Defence is a land unit.
- **Order:** built after Missile Defence, so the defenders' table (`MSL_DEF`) and the computer's threat test are written once.

## 9. Balance, with numbers

**Volume: none added.** Missiles still come from silo stock, built in city queues: a Ballistic Missile takes 72 h (43 h at Silo V), a Nuclear Ballistic 120 h (108 h at Silo II). To fire every day, one submarine needs three Ballistic Missiles always in the build queues. The nuclear limits do not move: at most 3 held, one launch a nation a day, from silos and subs together.

| Per day | One submarine | A nation (all subs and silos) |
|---|---|---|
| Plain Ballistic launches | 1 | as many as its stock (silos have no wait between launches today) |
| Chemical Ballistic | 1 | 1 every 12 h; at most 6 held |
| Nuclear Ballistic | 1 | 1 every 24 h; at most 3 held (with the ICBM later) |

**Reach: this is what it buys.**
- A submarine in the Norwegian Sea II, IV or V reaches Moscow (20-24 hexes). No US city reaches any Russian city (docs/MISSILES-PLAN2.md B.2).
- A submarine in the Mediterranean Sea VII reaches 36 of the 67 other capitals. The best land city in B.2 reaches 34 (Turkey, Adana). Any nation with a Yard V gets that reach, a few days' sailing from home.
- Flight time does not shrink: a ballistic flight is always 4 h (nuclear 6 h), from any distance.

**Price.** $150M plus $7M a day. Over a 10-day life firing every day: about $22M extra a missile, +16% on a $140M Ballistic Missile, +5% on a $400M nuclear one. Against the approved New Ships boat: no salvo of 4 at once, but no trips home either (a 72 h load per missile in port). Over 10 days at sea it fires up to 10, against one load of 4-6 and a trip home before.

**Survival.** Effective health (HP x (4 + defence) / 4): Attack Sub 13.5, Nuclear Submarine 24.5, generation 2 with Quiet Patrol 1: 40.5. Hidden until it fires, then shown for 12 h, sailing about 2.5 hexes (450 km) in that time.

**Fighting.** Attack 2 x 1.0 against ships, against the Attack Sub's 12: it loses any duel and needs empty water, or escorts that give it away.

**Counters stay real:** ships and Attack Subs near your coasts, maritime patrols, bombing or taking the silo cities it draws from, and Missile Defence at the targets.

**Numbers kept from the approved New Ships proposal** ($150M, 2 / 3 / 14, 132 h, $7M upkeep, Yard V): checked and kept. The 24 h clock, not the price, is what limits it, and the stock rule keeps the nation's totals where they were.

## 10. After the OK

1. **Concept pictures (Gemini; the standing rule):** one per doctrine, 5 pictures, in the usual unit view (front three-quarter from slightly above, plain #D9D9D9 background, docs/ART-BIBLE.md), each doctrine's family look, no markings, an original design that copies no real submarine. Shown on one sheet beside the same doctrine's Attack Submarine so the two read apart. About $0.25 (about $0.05 a picture), at most $0.50 with one redo round; cost told first.
   - US/NATO: a very long smooth black hull, a flat-topped sail well forward with planes on it, a long flat deck behind it with two straight rows of round hatches, cruciform tail.
   - Eastern: a huge, wide, very rounded hull, a big rounded sail, the deck behind it raised in a long hump holding the hatches, a heavy built look.
   - China: a long slender smooth hull, a low rounded sail, a modest raised section behind it with hatches, a clean deck.
   - Europe: sleek and polished, hatches flush in a gently raised section, X-shaped tail, a shrouded pump-jet.
   - Export: plain and rugged, an older long hull, a tall sail, three or four large missile tubes in a row behind it, bolt-on fittings.
2. **The owner OKs** the pictures (or asks for redos).
3. **Tripo:** 5 HD models, 40 credits each, **200 credits**, with the other ships of the HD roster. The roster is being made now (owner 05:55, 10 December), so the sooner the pictures are OK'd, the more likely it joins that run. If not, it is a separate run later; nothing is made twice.
4. **Build** (after Missile Defence): data, research line, `launchFromSub`, sonar and Quiet Patrol, the launch card and army bar, the computer, tests. Until the Tripo models land it borrows the Attack Submarine's pictures and model, so nothing is redone. A new unit changes the golden run, so it is re-recorded with this rules change. Old saves: no change (the line simply appears; a missing clock reads "ready").

## 11. Decisions for the owner (my default in brackets)

1. Stats, cost and build as in section 3: $150M, 2 / 3 / 14, speed 5, 132 h (106 h at the Yard V that builds it), upkeep $7M, Naval Yard V? [yes, the approved New Ships numbers]
2. "Reloading at sea" read as: each launch draws a missile from the nation's silo stock; nothing carried; a knocked-out silo cannot supply it? [yes; option: its own magazine of 4, loaded at an own Naval Yard and counted in the nation's limits]
3. Which missiles: plain, chemical and nuclear ballistic, and the ICBM once it exists (your "any ballistic missile")? [yes; option: not the ICBM, since it already reaches the whole map]
4. One launch per submarine every 24 h, fired only when stopped at sea and not in a battle; the submarine shown to everyone for 12 h after (6 h with Quiet Patrol 1 after a plain missile)? [yes]
5. Should research ever shorten the 24 h (for example Rapid Reload, 24 to 18 h, day 26)? [no: 24 h is your number]
6. Research line as in section 6, the unlock opening on day 12 and needing Conventional Warhead? [yes]
7. Quiet Patrol 2, a new rule: surface sonar hears it only in the listener's own sea zone? [yes; option: Quiet Patrol 1 only]
8. Name it "Nuclear Submarine", and rename the Attack Submarine's generation 2 (today "Nuclear Attack Submarine") to "Fast Attack Submarine" so the two are not confused? [yes]
9. Computer: at most 1 (2 with 6+ naval cities), mostly for nations far from their enemies, with its yard allowed to climb to V for it? [yes]
10. Concept pictures, 5 doctrines, about $0.25, then 200 Tripo credits with the HD ship roster? [yes, cost told again before spending]
