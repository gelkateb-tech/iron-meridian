# Nuclear Submarine (proposal, 10 December 2026)

Proposal only. No code, no pictures, nothing spent. Waiting for the owner's OK.

**The owner's words (9 December, 12:32, part 8, verbatim; the full line, with its model and effort note, is in docs/OWNER-NOTES-2026-12-09.md):**

> 8. NEW UNIT PROPOSAL: NUCLEAR SUBMARINE (proposal first, wait for my OK; after the Step 2 Missile Defence rules; ...)
> - The regular submarine stays torpedoes only.
> - The Nuclear Submarine can launch any ballistic missile, nuclear ones included. One missile every 24 hours, reloading at sea. It gets its own research line.
> - Propose its stats, cost and research. Then Gemini concept picture, my OK, Tripo (it joins the roster with the other ships).

**Where it comes from.** The Naval Yard V slot `ssbn` already exists (`rules/data.js:137`, marked "Ballistic Missile Submarine, no such ship yet"). The New Ships proposal (docs/NEW-SHIPS-PROPOSAL.md, defaults taken 28 November, not built) gave that ship stats and a 4-6 missile magazine loaded only in port, cruise missiles included. **This proposal replaces that ship's missile rules and research line** with the owner's new words: ballistic missiles only, one every 24 hours, reloading at sea. Its approved stats, its reveal after firing and the computer's caps are kept. The Attack Submarine does not change.

## 1. In short

- A slow, hidden, lightly armed submarine that fires the nation's ballistic missiles from the sea: plain, chemical and nuclear.
- One launch every 24 hours per submarine. It never goes home to reload: each launch takes a missile from the nation's silo stock.
- So every limit on missiles stays exactly as today (stock, silo caps, the 3 nuclear ballistic missiles a nation, the 24-hour nuclear wait). The submarine adds **reach and a launch point nobody can bomb**, not more missiles.
- Firing shows it to everyone for 12 hours. Sonar, maritime patrol aircraft and hunting ships find and sink it as they do the Attack Submarine.

## 2. Stats beside today's ships

| | Frigate (frig) | Attack Submarine (sub) | Cruiser (crui) | Aircraft Carrier (carr) | **Nuclear Submarine (ssbn), new** |
|---|---|---|---|---|---|
| Job | escort, air shield | hidden ship killer, raider | heavy guns, missile shield | floating airbase | **hidden ballistic missile launcher** |
| Cost $M | 52 | 48 | 66 | 124 | **150** |
| Oil / mat / iron / elec / rare (x1,000 in game) | 6/6/12/4/0 | 4/5/10/4/0 | 10/10/20/6/0 | 14/15/32/10/3 | **8/14/26/14/8** |
| Manpower | 6k | 5k | 8k | 10k | **8k** |
| Attack / Defence / HP | 4 / 5 / 14 | 6 / 2 / 9 | 7 / 6 / 20 | 3 / 6 / 26 | **2 / 3 / 14** |
| Damage x vs naval (others 0 for subs) | 1.0 | 2.0 | 1.3 | 0.6 | **1.0, only in a battle** |
| Speed (hexes a day) | 6 | 5.4 | 5.8 | 5 | **5** |
| Build time | 60 h | 60 h | 96 h | 120 h | **132 h** (106 h at Yard V) |
| Upkeep $M a day / fuel | 3 / 1 | 2 / 1 | 5 / 2 | 7 / 2 | **7 / 1** |
| Gun range / blockade | 80 km | 40 km, ships only | 150 km | none (air wing 120 km) | **none** |
| Raids convoys, blockades | yes | yes (x1.3) | yes | no | **no** |
| Shoots missiles (MSL_DEF) | 2 shots x 4 HP | no | 3 shots x 6 HP | no | **no** |
| Hidden at sea | no | yes | no | no | **yes** |
| Launches missiles | no | no (torpedoes only) | no | no | **ballistic: plain, chemical, nuclear** |
| Naval Yard level | I | III | III | V | **V** (the existing slot) |
| Research to build it | none | none | none | Carrier unlock | **Nuclear Submarine unlock** (section 5) |

As data (added at the **end** of UNITS, so the order of today's units does not move):
`ssbn: {name:'Nuclear Submarine', short:'SSB', cls:'naval', cost:150, oil:8, metal:14, iron:26, elec:14, rare:8, mp:8, atk:2, def:3, hp:14, spd:5, build:132, upk:7, fuel:1, req:{b:'yard', l:5}, tech:'u_ssbn', vs:{naval:1.0, soft:0, armored:0, air:0}, role:'Hidden submarine that fires ballistic missiles from the sea.'}`

Model names per doctrine (text only, like every ship): US/NATO SSBN-616, SSBN-726, SSBN-826; Eastern Project 667A, Project 667BDRM, Project 955A; China Type 092, Type 094, Type 096; Europe Resolution, Vanguard, Dreadnought; Export Project 629, S2, S4.

## 3. How it holds and fires missiles (today's missile rules)

| Question | Proposal |
|---|---|
| Which missiles | Ballistic Missile, Chemical Ballistic Missile, Nuclear Ballistic Missile (`bm`, `chem`, `nuc`). Not cruise missiles. Not the ICBM when it comes (question 3). |
| Own stock or the nation's | **The nation's.** The submarine holds no missiles. A launch takes one from the nearest working silo of the nation that stores that kind (`mstock(p)[k]--`, the same stock a silo launch uses). |
| Why the nation's | "Reloading at sea" with no trips home, and nothing new to count: stock limits, `perSilo`, `perNation`, the shared 3 nuclear ballistic missiles (`MSL_GRP.nucBig`), the chemical and nuclear stock lost with a captured city (`wmdSweep`) all stay as they are. |
| "Working" silo | Its stock must be usable now (`mslUp`, rules/production.js:279): a silo knocked out by a strike cannot supply the submarine until it is repaired. Bombing or taking silo cities still starves the fleet. |
| One every 24 hours | Each submarine has its own clock (`a.mslT`, the hour of its last launch). A new submarine leaves the yard ready. The clock runs anywhere. |
| Nation-wide waits | Kept, shared with the silos: chemical ballistic one a nation every 12 h, nuclear ballistic one every 24 h (`cd`, `N.wmdT`). So subs never raise the rate of nuclear launches. |
| Where it may fire | At sea, stopped, not in a battle. |
| Range | Measured from the submarine's sea zone. The nation's ballistic range: 26 hexes (4,680 km), 29 and 32 with Ballistic Missile Range 1 and 2. |
| Targets, warnings, diplomacy | Exactly as a silo launch (`missileCheck` minus the silo lines): at war, never your own land, chemical on land only, the nuclear marks and memory, every seat told of a nuclear launch. |
| Flight and interception | Unchanged: ballistic body, 16 HP, 4 h shortest flight (nuclear 6 h). The defence fires in the last hour, wherever the launch came from. |
| After firing | Its sea zone is shown to every nation for 12 h (identified, as if in sight). Quiet Patrol I: 6 h after a plain or chemical launch; a nuclear launch always 12 h. |
| If it sinks | Nothing is lost but the submarine (it carries no missiles). |
| Launch card | Today's card with "From: <submarine>, <sea zone>", "Missile from the stock at <city> (2 left)", "Ready again in 24 h", and the warning "Firing shows this submarine to everyone for 12 h". The army bar shows "Missile ready" or "Ready in 14 h". |

Code: a new launch path from a force, `launchFromSub(a, to, k)`, because `missileCheck` refuses a sea province as the launch point (rules/air.js:400, "Not your silo"). The missile in flight keeps `from` = the sea zone (for the arc and the range) and `src` = the city whose stock it used.

## 4. Hidden, and who finds it

It is submerged like the Attack Submarine: `subOnly` (rules/vision.js:117) counts `sub` and `ssbn` together, so a fleet of only submarines stays hidden.

| Hunter (today) | Finds it | Hits it |
|---|---|---|
| Any warship, Attack Subs included (sonar, rules/vision.js:97) | its own sea zone and the zones next to it; Frigate with Towed Sonar two zones away | Frigate 4 x 1.0, Cruiser 7 x 1.3, **Attack Sub 6 x 2.0 = 12** (the best ship against it) |
| Maritime Patrol Aircraft on a hunt (rules/air.js:278) | its zone and the zones next to it, 400 km sight, Sonobuoy Field +20% / +40% | add `ssbn:2.5` to its `vsU`, as for the Attack Sub; the hunt's "submarines first" weight counts it too |
| Satellites, UAV, AWACS, recon | no, while submerged | - |
| Everyone | for 12 h after it fires | - |

One maritime patrol aircraft, no research, morale 80 (rules/air.js mpaHunt, combat.js `hurt`): about 10.8 damage before defence, so 7.2 to an Attack Sub (sunk in 2 attacks, about 3 h of a patrol) and 6.2 to a Nuclear Submarine (3 attacks, about 6 h). Generation 2 with Quiet Patrol I (defence 5, HP 18): 4.8 an attack, 4 attacks, about 9 h. A patrol overhead is still its death; staying unseen is its defence.

Quiet Patrol II adds the one new rule: a warship's sonar hears it only in that warship's own sea zone (Towed Sonar: next door too). Maritime patrol is unchanged.

## 5. Research line (Navy, its own column)

Prices from the game's own formulas (`R_PRICE`, data.js) on a $150M unit; materials in the table's units (x1,000 in game). Shown as coming from the Attack Submarine (dashed family line, no requirement). The unlock needs **Conventional Warhead** (`msl2`): without ballistic missiles the submarine has nothing to fire. This is a second exception to "one spine node above" (RES-3), like the Stealth Bomber.

| Step | Opens | Price | Days | Adds |
|---|---|---|---|---|
| **Nuclear Submarine** (unlock) | day 12, needs Conventional Warhead | $165M, mat 20, rare 50 | 6 | Naval Yard V builds it |
| Protection 1 | day 15 | $240M, mat 26, iron 26, elec 11, rare 3 | 2 | defence +12% |
| Quiet Patrol 1 | day 16 | $115M, mat 20, rare 20 | 3 | defence +1; shown 6 h (not 12) after a plain or chemical launch |
| Quiet Patrol 2 | day 21 | $205M, mat 30, rare 26 | 4 | sonar hears it only in the listener's own sea zone (Towed Sonar: next door) |
| Protection 2 | day 22 | $360M, mat 39, iron 39, elec 17, rare 5 | 2 | defence +25% |
| **Generation 2: Strategic Missile Submarine** | day 24 | $390M, mat 50, iron 52, elec 28, rare 68 | 6 | defence +1, HP +4, speed +0.8 |
| Protection 3 | day 28 | $480M, mat 52, iron 52, elec 22, rare 8 | 3 | defence +40%; the line's last step, so it also trains 15% faster |

- No Firepower steps (`noFp`): its attack is not its job.
- Range and warhead upgrades stay on the missile lines (Ballistic Missile Range, Heavier Warhead), so they help silos and submarines alike.
- Nothing shortens the 24 hours (the owner's number). Question 5 offers it as a choice.
- Earliest use: unlock day 18, first submarine about day 23 with a Yard V; nuclear missiles from the sea about day 35 (Nuclear Warhead day 20 plus 10 days, a 120 h missile), before the ICBM (about day 44).

## 6. How the computer uses it (rules/ai.js)

- **Builds** one only with a Yard V, Conventional Warhead, and at war or holding nuclear missiles. Weight 0.8 when no enemy core province is within ballistic range of its own cities (the USA, Japan, Australia and Brazil case), else 0.2. At most 1 a nation, 2 with 6 or more naval cities (the approved caps).
- **Research** weight for the unlock: 0.6 for those far nations with Yard IV or more, else 0.1.
- **Patrols** to a sea zone within range of its best targets (the existing missile target scoring) with no enemy warship seen within 2 zones; stops there.
- **Fires** when its clock is ready and a target scores, ballistic first; nuclear and chemical only under the existing `aiNuc` / `aiChem` rules. Then moves 1-2 zones away to leave the 12 h reveal. Goes home below 50% health.
- **Defends against it:** the anti-submarine count (`enemyMix().sub`, ai.js:368) and the maritime patrol weight (ai.js:425) count `ssbn` like `sub`.

## 7. Missile Defence (Step 2) and the submarine

The Missile Defence rules are the approved defaults of docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md section 1 (3 shots x 8 HP, full strength next door, aim x0.75 against ballistic missiles, $72M, Army Base V, opened by Anti-Missile Shield I). Branch `aa-job3` holds no job 3 commit yet (its head is anti-air job 2, already on master).

- **Same odds from the sea.** A submarine's missile is an ordinary ballistic missile when the defence fires. Chance to stop one lone ballistic missile at the target (from that proposal): 2 Missile Defence 22% (Shield III 51%), 3 Missile Defence 40% (75%), 6 Missile Defence 46% (80%).
- **It does not swamp defences.** One missile a day per submarine. The shot-sharing rule (one budget an hour per defender) only bites when several missiles land in the same hour; a submarine can join a silo salvo timed to land together, and then it counts like any other missile.
- **The computer's Missile Defence trigger** ("an enemy holds ballistic missiles in reach") must count enemy submarines: in reach when the target is within ballistic range plus one day's sailing (5 hexes) of the submarine. The computer plays on the full state (AI-2), so it knows where they are.
- **Nothing defends the submarine** except its escorts: a Frigate or Cruiser in its fleet fires at missiles aimed at that sea zone as today. Missile Defence is a land unit.
- **Order:** built after Missile Defence, so the defenders' table (`MSL_DEF`) and the computer's reach test are written once.

## 8. Balance, with numbers

- **Reach, not volume.** Missiles still come from silo stock. A nation's silos build one missile at a time each (72 h for a Ballistic Missile), so submarines add no missiles, only places to fire them from. The 3 nuclear ballistic missiles a nation and one nuclear ballistic launch a day are unchanged.
- **What it buys.** The far nations get a ballistic war before the ICBM: a submarine in the Norwegian Sea is within 26 hexes of Russia's north-west, which no US city is (docs/MISSILES-PLAN2.md B.2). Everyone gets a launch point a strike cannot knock out.
- **Price of that.** $150M plus $7M a day. Over a 10-day life firing every day: about $22M extra a missile, +16% on a $140M Ballistic Missile, +5% on a $400M nuclear one.
- **Survival.** Effective health (HP x (4 + defence) / 4): Attack Sub 13.5, Nuclear Submarine 24.5, Generation 2 with Quiet Patrol I 40.5. Hidden until it fires; then 12 h in the open, sailing about 2.5 hexes (450 km) in that time.
- **Fighting.** Attack 2 x 1.0 against ships, against the Attack Sub's 12: it loses any duel and needs escorts or empty water.
- **Counters stay real:** ships and Attack Subs near your coasts, maritime patrols, bombing or taking silo cities (the stock it draws from), and Missile Defence at the targets.

## 9. After the OK

1. **Concept pictures (Gemini), the standing rule:** one per doctrine, 5 pictures, a side view in each doctrine's family look on the plain #D9D9D9 background, no markings, an original design that copies no real submarine. Shown on one sheet beside the same doctrine's Attack Submarine so the two read apart. About $0.20-0.30, at most $0.50 with one redo round; cost told first.
   - US/NATO: a very long smooth black hull, a flat-topped sail well forward with planes on it, a long flat deck behind it with two straight rows of round hatches, cruciform tail.
   - Eastern: a huge, wide, very rounded hull, a big rounded sail, the deck behind it raised in a long hump holding the hatches, a heavy built look.
   - China: a long slender smooth hull, a low rounded sail, a modest raised section behind it with hatches, a clean deck.
   - Europe: sleek and polished, hatches flush in a gently raised section, X-shaped tail, a shrouded pump-jet.
   - Export: plain and rugged, an older long hull, a tall sail, three or four large missile tubes in a row behind it, bolt-on fittings.
2. **The owner OKs** the pictures (or asks for redos).
3. **Tripo:** 5 HD models, 40 credits each, **200 credits**, made in the same run as the other ships of the roster.
4. **Build** (after Missile Defence): data, research line, `launchFromSub`, sonar and Quiet Patrol, the launch card and army bar, the computer, tests. Until the Tripo models land it borrows the Attack Submarine's pictures and model, so nothing is redone. Adding a unit changes the golden run, so the owner's OK of this proposal is also the OK to re-record it. Old saves: no change (the line simply appears; a missing clock reads "ready").

## 10. Decisions for the owner (my default in brackets)

1. Stats, cost and build as in section 2: $150M, 2 / 3 / 14, speed 5, 132 h, upkeep $7M, Naval Yard V? [yes, the approved New Ships numbers]
2. Missiles come from the nation's silo stock at each launch, nothing carried, a knocked-out silo cannot supply it? [yes; option: its own magazine of 4, loaded at an own Naval Yard, counted in the nation's limits]
3. Which missiles: plain, chemical and nuclear ballistic; no ICBM later? [yes; option: the ICBM too once it exists]
4. One launch per submarine every 24 h, fired stopped at sea, shown to everyone for 12 h after (6 h with Quiet Patrol I unless nuclear)? [yes]
5. Should research ever shorten the 24 h (for example Rapid Reload, 24 to 18 h, day 26)? [no]
6. Research line as in section 5, the unlock needing Conventional Warhead? [yes]
7. Name: "Nuclear Submarine", and the Attack Submarine's generation 2, today "Nuclear Attack Submarine", renamed "Fast Attack Submarine" so the two are not confused? [yes]
8. Computer: at most 1 (2 with 6+ naval cities), mostly for nations far from their enemies? [yes]
9. Concept pictures, 5 doctrines, about $0.20-0.30, then 200 Tripo credits with the ship roster? [yes, cost told again before spending]
