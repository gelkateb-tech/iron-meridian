# Missiles, CoN style: warheads instead of missiles (plan, 11 December 2026)

**Status: plan only. Nothing is built, no rules or game code changed, no pictures made, nothing spent. Waiting for the owner's answers (section 11).**

The owner's words (11 December 02:02, part 2, verbatim; the whole message is in docs/OWNER-NOTES-2026-12-10.md, "ANSWERS PART 2"):

> 2. MISSILES, CoN STYLE (Opus, high; a plan first, show me before building, it's a big rules change):
> - Research and build three warheads: conventional, chemical, nuclear. Missiles themselves are not built.
> - The launcher decides the missile: a cruise launcher fires a cruise missile, a ballistic launcher a ballistic one, and so on. Each shot uses up warheads, and ballistic uses more per shot than cruise. Match CoN's numbers.
> - The missile panel shows only the three warhead counts plus the silos, in the new panel's style that I liked (on ui-polish-1210), with new Gemini warhead pictures.
> - Naval mines come later: add them to LATER.md.
> - Tell me what happens to missiles already built in old saves.

The same message, point 1 (explosions), which this plan must fit: "Chemical: vivid yellow-green gas. Every chemical missile, cruise or ballistic, bursts in the air and scatters bomblets that release the gas." "Globe: ballistic missiles and ICBMs show, flying in their arcs and exploding where they land." "Tap a missile in flight like a unit: a card with its type, owner, warhead (enemy ones too), target, time to impact and HP."

**Naval mines:** already in LATER.md ("Added 11 Dec 2026": "Naval mines (after the CoN-style missiles/warheads change)."). Nothing to add.

Contents: 1 in short; 2 today, from the code; 3 what is known about CoN; 4 the new model; 5 numbers; 6 rules changes; 7 the UI; 8 the computer; 9 old saves; 10 the golden and the expected effect; 11 the owner's questions; 12 build plan, risks and tests.

---

## 1. In short

- **Three warheads are researched and built; missiles are not.** A nation keeps one stockpile of each: conventional, chemical, nuclear. Warheads are built in a city's production queue, as missiles are today.
- **The launcher decides the missile.** A launch site fires a cruise or a ballistic missile (later an ICBM); the player picks the warhead. Each shot takes warheads from the stockpile: **cruise 1, ballistic 2, ICBM 3** (suggested; CoN's exact numbers could not be confirmed, section 3).
- **The launchers in the first build are the ones the game already has:** a city with an Army Base, Airbase or Naval Yard is a cruise launcher (conventional only); a Missile Silo is a cruise and a ballistic launcher (every warhead its level allows). CoN's mobile launcher units, ship launchers and the Nuclear Submarine come later as new units, each through the concept picture, the owner's OK and Tripo (question 1).
- **Everything a missile does in flight and on impact stays as today:** range, speed, HP in flight, interception, the blast, gas and radiation, diplomacy. A missile in flight is still one of today's six kinds (cruise or ballistic body, times three warheads), so the explosions job, the tap card and the globe arcs need nothing new from this plan.
- **The missile panel:** three warhead tiles plus the silos row, in the ui-polish-1210 style. Three new Gemini warhead pictures, about $0.21 for two options each.
- **Old saves (owner's decision, section 9):** every stored missile becomes the warheads it would now take to fire it (a Cruise Missile 1 conventional, a Ballistic Missile 2 conventional, a Chemical Ballistic Missile 2 chemical, and so on). Missiles in production are refunded in full. Missiles in flight land as they were fired.
- **The golden:** expected the same. Measured: no computer nation builds a missile in the 10-day golden game (section 10).

---

## 2. Today, from the code

| Part | Where | What it does today |
|---|---|---|
| The six missiles | `MISSILES`, rules/data.js:172 | Cruise `cm`, Ballistic `bm`, Chemical Cruise `ccm`, Chemical Ballistic `chem`, Nuclear Cruise `ncm`, Nuclear Ballistic `nuc`. Each has a body (`car`: cm or bm), a warhead (`wmd`: none, chem, nuc), price, goods, build hours, range, speed, the silo level it needs, limits and its blast |
| Research | rules/data.js:550-563 | Cruise Missiles `msl1` (day 1, 6 d): cruise missiles from any Army Base, Airbase or Naval Yard city. Conventional Warhead `msl2` (day 6, 8 d): Missile Silos, ballistic missiles. Chemical Warhead `msl_chem` (day 10). Nuclear Warhead `msl_nuc` (day 20, needs Heavier Warhead). Range, speed, Heavier Warhead, Anti-Missile Shield |
| Built and stored | `buildMissile`, `mslWhy`, `mslDone`, `mstock`, rules/production.js:246-301 | A missile is a queue item (`{t, h, h0, msl:true}`) in a city; when done it goes into that province's stock `S.mstock[p] = {cm, bm, ccm, chem, ncm, nuc, wo}`. Silo I builds everything but the Nuclear Ballistic Missile (Silo II). A city without a silo builds Cruise Missiles only, at most 2 stored plus queued. Chemical and nuclear limits per silo and per nation (`perSilo`, `perNation`, the shared `nucBig` cap of 3). Silo levels II to V build 10% faster each (`mslH`) |
| Captured stock | `wmdSweep`, rules/air.js:641 | Chemical and nuclear stock is destroyed when the city changes hands (M8); cruise and ballistic stock passes to the captor (Q19) |
| Launch | `missileCheck`, `launchMissile`, rules/air.js:461-486 | Fired from the province that stores it: from a silo, or (cruise) from a city with a working Army Base, Airbase or Naval Yard. Range from there. Per-kind waits for chemical and nuclear (`cd`, clocks in `N.wmdT`). The missile in flight: `S.inflight` entries `{id, owner, k, from, to, t, dt, hp, def, vic, all}` |
| In flight and impact | `mslDefend`, `missileTick`, `missileImpact`, `chemImpact`, `nucImpact`, `hazHour` | HP by body (cruise 12, ballistic 16), the defence's shots in the last hour, the blast by kind, gas and radiation zones (`S.haz`), opinion and alliances (`wmdLaunch`) |
| The panel | `mslDDSync`, index.html:15233 | The crate in the top bar opens a dropdown of six missile tiles plus a silos row. ui-polish-1210 (35ee35ff, not merged) redraws it as the framed panel the owner liked: two columns of tiles (cruise left, ballistic right) and the silos across the bottom |
| City panel | `citySiloHTML`, index.html:17024 | One row a missile: count, price, build time, range, HP, limits, Build and Aim buttons |
| Aiming | `aimMsl`, `mslPick`, `mslCfHTML`, `mslFire`, index.html:17044-17075 | Tap a target in the range ring; chemical and nuclear missiles (and plain ones unless "quick" is set) get a launch card first |
| The computer | `aiMissiles`, `aiChem`, `aiNuc`, `aiWmdBuild`, `aiMslThreat`, `aiSamFeed`, silo building; rules/ai.js:133-262, 955-970 | Builds cruise and ballistic missiles in silo cities (and cruise missiles in base cities at war), chemical and nuclear ones only at war with strict caps; fires at enemy stacks with a 35% chance to get through or a salvo; defends with Mobile SAMs |
| Save | `restore`, rules/state.js:407 | `S.mstock`, queue items with `msl:true`, `S.inflight`, `N.wmdT`, `S.wmd`, `S.haz`. No migration for missiles (the v74 save loads as is) |

**Launchers that do not exist today:** no mobile launcher units, no ship or submarine fires missiles (the Nuclear Submarine is a proposal waiting for the owner, docs/NUCLEAR-SUB-PROPOSAL-1210.md; the `ssbn` slot at Naval Yard V is empty), and the ICBM is not built (docs/MISSILES-PLAN2.md D, "later").

**Measured today** (the real rules, scratch probe, 60 days; the computer plays every nation except one seat that declares war on its neighbours on day 2 and then does nothing):

| Game | Missiles built by day 60 | Fired | Silos |
|---|---|---|---|
| Classic world, seed 12345 (Germany vs France) | 0 | 0 | 0 |
| Classic world, seed 7 | 4 cruise | 4 cruise | 0 |
| Nations world, seed 12345 (Russia vs China, Poland, Ukraine) | 10 cruise, 1 ballistic | 0 | 1 |
| Nations world, seed 7 | 16 cruise, 2 ballistic | 2 cruise | 2 |
| Any all-computer game (no wars: the computer never starts one) | 0 | 0 | 0 |

No chemical or nuclear missile was built or fired in any of them.

---

## 3. What is known about CoN's warheads (sources and confidence)

This session could search the web but could not open the two community wikis (conflictofnations.wiki.gg and conflictnations-wiki.pages.dev do not resolve from here). What follows comes from search-result excerpts of those wikis and from the owner's own notes on CoN's research screen (docs/RESEARCH-REFERENCE.md).

| Point | What the sources say | Confidence |
|---|---|---|
| Warheads, not missiles, are built | "Warheads are produced in cities, like any other unit. Produced warheads act as currency, and are automatically deducted whenever you launch" a chemical cruise or ballistic missile. Cruise missiles: "you must produce conventional, chemical, or nuclear warheads. Every missile that you launch will automatically consume the specified number of warheads." | High (two wiki pages say the same) |
| Three warheads | Conventional, chemical, nuclear; chemical and nuclear "contaminate the area after impact" | High |
| The launchers | Cruise Missile Launcher ("mobile land-based launcher for low-flying guided cruise missiles used against military ground and sea units"); Ballistic Missile Launcher (mobile, "able to carry conventional, chemical or nuclear warheads"); ICBM Launcher ("designed for nuclear warhead delivery"); ballistic missiles also from Ballistic Missile Submarines; cruise missiles also "delivered by fighters, heavies, submarines, Cruise Missile Launcher, destroyers, and cruisers" | Medium-high (wiki excerpts; the list of ship and aircraft carriers may be dated) |
| Research order | The owner's notes: warhead chain conventional (day 1), chemical (3), nuclear (5); cruise missile (2); ballistic missile (6) | High for the order (the owner's notes of the real screen) |
| ICBM warheads | "Designed for multiple nuclear warhead delivery": nuclear only | Medium |
| **Warheads per shot** (cruise, ballistic, ICBM) | **Not found.** The wikis say "the specified number" without the number in any excerpt. The owner's "ballistic uses more per shot than cruise" is the only firm point | **Unknown** |
| Warhead price, goods, build time | Not found. One excerpt says fuel is used to make warheads | Unknown (low for the fuel point) |
| Silos | No CoN silo found: CoN's launchers are mobile units. The Missile Silo is our own | Medium |
| Damage | One patch note (February 2025, community mirror of a staff post) changed conventional ballistic damage to "35/40/45/60/65/80" (by target class, not said which) | Low (mirror, no context) |

So the per-shot numbers below are **our proposal, not CoN's**, and question 2 asks the owner for a CoN screenshot so they can be matched exactly.

---

## 4. The new model

### 4.1 Warheads

| Warhead | Research (id kept) | Built in | Stock limit (a nation) |
|---|---|---|---|
| Conventional | **Conventional Warhead** (`msl1`, today's "Cruise Missiles", renamed), day 1, 6 days, price unchanged | any city of yours with an Army Base, Airbase or Naval Yard, or a Missile Silo | none |
| Chemical | Chemical Warhead (`msl_chem`), day 10, unchanged | a Missile Silo city (any level) | **12** |
| Nuclear | Nuclear Warhead (`msl_nuc`), day 20, unchanged | a Missile Silo city (any level) | **6** |

- A nation's warheads are **one stockpile**, not kept city by city (CoN: "act as currency"). The stockpile counts built warheads; warheads in production count toward the limits too (as stored plus queued today).
- **Why 12 and 6:** today a nation may hold at most 6 Chemical Ballistic Missiles and 3 Nuclear Ballistic Missiles. At 2 warheads a ballistic shot, 12 and 6 keep exactly those ballistic maximums. The per-silo caps go (there is nothing stored in a silo any more).
- `msl2`, today's "Conventional Warhead", goes back to the name **Ballistic Missiles**: Missile Silos can be built (the ballistic launcher). It still needs `msl1`, so **the silo still needs Conventional Warhead first**, as the owner asked on 25 November. Ids are kept, so old saves need no research conversion (question 3).

### 4.2 Launchers: the launcher decides the missile

| Launcher | Fires | Warheads it may carry | Warheads a shot |
|---|---|---|---|
| **City launcher**: a city of yours with a working Army Base, Airbase or Naval Yard (any level) | cruise missile | conventional only | 1 |
| **Missile Silo I** | cruise or ballistic missile (the player picks) | conventional, chemical; nuclear on the cruise missile only | cruise 1, ballistic 2 |
| **Missile Silo II and up** | cruise or ballistic | all three | cruise 1, ballistic 2 |
| Missile Silo III and up, **later** (the ICBM job, docs/MISSILES-PLAN2.md D) | ICBM | nuclear only | 3 |
| Later units (question 1): mobile cruise and ballistic launchers, the Cruiser, the Nuclear Submarine | their own body | as their type | as their body |

- The six launch choices are exactly today's six missiles, with today's research and silo levels: conventional cruise (`cm`), conventional ballistic (`bm`), chemical cruise (`ccm`), chemical ballistic (`chem`), nuclear cruise (`ncm`), nuclear ballistic (`nuc`). Internally a shot is still one of these six keys, so every rule of flight and impact reads as today.
- **Chemical and nuclear only from a silo**, as today (today's chemical and nuclear missiles are built and stored only in silos). Base cities fire conventional cruise missiles only (question 5).
- **Launch rate.** A city launcher fires at most **2 cruise missiles in 24 hours** (today a city without a silo holds at most 2). A silo has no rate limit, as today (it could salvo its whole stock). The chemical and nuclear waits stay per kind and per nation: chemical cruise 8 h, chemical ballistic 12 h, nuclear cruise 12 h, nuclear ballistic 24 h (question 7).
- **Range** is measured from the launcher, as today. A knocked-out silo or a city whose every base is knocked out cannot launch (today's `mslDown`).
- Any launcher of a nation may fire any warhead the nation holds (within the rules above): the stockpile is national.

### 4.3 What a shot does (unchanged)

| Shot | Range | Flight | HP | Effect on impact |
|---|---|---|---|---|
| Conventional cruise | 2,880 km (+360 a Range step) | 2-3 h | 12 | power 7 on enemy forces, war damage 12, links cut 48 h |
| Conventional ballistic | 4,680 km (+540) | 4 h | 16 | power 16 (19 with Heavier Warhead), morale −25, one building level wrecked, war damage 22, links 72 h |
| Chemical cruise | 2,880 km | 2-3 h | 12 | blast 5, gas 8 h (12 with Persistent Agent): 2.5% health an hour, fights 20% worse |
| Chemical ballistic | 4,680 km | 4 h | 16 | blast 9, gas 12 h (18) |
| Nuclear cruise | 2,880 km | 3 h | 12 | 30% of health (armour and ships 25%), buildings out 24 h, one level wrecked, radiation 24 h |
| Nuclear ballistic | 4,680 km | 6 h | 16 | 50% (40%), 12% next door, buildings out 48 h, two levels wrecked, radiation 48 h |

Diplomacy, the nuclear launch warning to every seat, the victim's allies joining, CBRN Defence, the Bunker: all as today (docs/MISSILES.md 7-9, docs/MISSILES-PLAN2.md B-C).

---

## 5. Numbers: warheads per shot, prices and build times

### 5.1 Warheads per shot: cruise 1, ballistic 2, ICBM 3

- CoN's numbers were not found (section 3). The owner fixed the order: ballistic more than cruise.
- **2 for ballistic** fits our own weapons: a ballistic missile hits 2.3 times as hard as a cruise missile (power 16 against 7), and costs 2.8 times as much (conventional) or 1.5 times (chemical, nuclear). 2 is the one whole number close to all three.
- **3 for the ICBM** keeps docs/MISSILES.md 6.3's ICBM price: $600M, three nuclear warheads at $200M.
- If the owner sends CoN's real numbers, the table changes in one place (`MSL_BODY` in section 6) and the prices of 5.2 are set again by the same rule.

### 5.2 The three warheads

Rule used: a **ballistic shot costs and takes what today's ballistic missile does** (half each, as it uses 2), so the strategic weapon keeps its balance; the cruise shot then lands near today's cruise missile.

| Warhead | Price | Oil / materials / iron / electronics / rare | Build (Silo I; -10% a level from Silo II) |
|---|---|---|---|
| Conventional | **$60M** | 10 / 12 / 5 / 8 / 4 | 36 h |
| Chemical | **$90M** | 10 / 12 / 5 / 8 / 6 | 42 h |
| Nuclear | **$200M** | 15 / 20 / 8 / 15 / 15 | 60 h |

Goods are half of today's ballistic kind of each warhead, rounded (conventional rounded so a cruise shot stays near today's Cruise Missile goods). What one shot costs, against today:

| Shot | Today | New | Change | Build hours today / new |
|---|---|---|---|---|
| Conventional cruise | $50M | $60M | +20% | 36 / 36 |
| Conventional ballistic | $140M | $120M | −14% | 72 / 72 |
| Chemical cruise | $110M | $90M | −18% | 54 / 42 |
| Chemical ballistic | $170M | $180M | +6% | 84 / 84 |
| Nuclear cruise | $260M | $200M | −23% | 96 / 60 |
| Nuclear ballistic | $400M | $400M | same | 120 / 120 |
| ICBM, later | $600M (plan) | $600M | same | 144 (plan) / 180 |

- The biggest change is the nuclear cruise shot: 23% cheaper and much quicker to make. The nuclear stock limit (6) and its 12 h wait keep it in check: at most 6 nuclear cruise shots, against today's 2 Nuclear Cruise plus 3 Nuclear Ballistic.
- Warheads take a city's production queue one at a time at its head (as missiles do today, `prodHour`), so two conventional warheads for a ballistic shot take 72 h in one city, or 36 h in two.
- Question 4 asks the owner to OK these prices.

---

## 6. Rules changes (for the build)

**rules/data.js**
- New `WARHEADS = {conv, chem, nuc}`: name, short, price, goods, build hours, research (`msl1`, `msl_chem`, `msl_nuc`), where built (`site`: 'host' or 'silo'), stock limit (`cap`: null, 12, 6), picture key.
- New `MSL_BODY = {cm:{per:1, city:true, silo:1}, bm:{per:2, silo:1}, icbm:{per:3, silo:3}}`: warheads a shot, and where the body may fire.
- `MISSILES` stays as the six **shot profiles** (body x warhead): its keys, range, speed, minH, HP body, blast and `cd` stay; `cost`, goods, `build`, `perSilo`, `perNation`, `grp` go (or are kept as data nobody reads; the build removes them so no panel shows a stale price). A new field `wh` names the warhead (conv, chem, nuc).
- Research texts: `msl1` "Conventional Warhead": "build conventional warheads; any city with an Army Base, Airbase or Naval Yard fires them as cruise missiles (1 a shot)"; `msl2` "Ballistic Missiles": "Missile Silos can be built: they fire cruise and ballistic missiles (2 warheads a shot)"; Chemical and Nuclear Warhead: "build chemical (nuclear) warheads in a Missile Silo city". The silo's description is rewritten to match.

**rules/production.js**
- `N.wh = {conv, chem, nuc}` (the stockpile; missing reads 0). `whQueued(n, w)`, `whHeld(n, w)` (built plus queued, for the limits).
- `whWhy(n, p, w)`, `canBuildWarhead`, `buildWarhead(n, p, w)`: queue item `{t:w, h, h0, wh:true}` (a new flag, so an old queue item `{t:'chem', msl:true}`, a Chemical Ballistic Missile, is never misread as a warhead). `whDone` adds to `N.wh`. `prodHour` treats `wh` items as it treats `msl` items today (head of the queue only; waits while the launcher line is down).
- `mstock`, `mslStored`, `mslHeld`, `mslNation`, `mslGrp`, `mslDone`, `MSL_CITY`, `MSL_WK` are retired after the migration (section 9). `mslUp` becomes `launchUp(n, body)`: launchers able to fire now, or the hours until the first knocked-out one works again (the "Damaged" tag).
- `mslSite`, `mslHost`, `mslDown`, `mslH` stay (warheads use `mslH`'s silo speed-up).

**rules/air.js**
- `missileCheck(n, from, to, k)` checks the launcher instead of the stock: the right launcher at `from` for the body of `k` (a silo of the level, or a working base city for conventional cruise), research, enough warheads (`N.wh[w] >= per`), the city launcher's 2-in-24-h rate (`S.mlr[p]`: launch hours of the last day), then everything it checks today (range, waits, at war, land only, never at own land).
- `launchMissile` takes `per` warheads from `N.wh` instead of one missile from `mstock(from)`. Everything after that (in flight, defence, impact, zones, opinion) is unchanged and keyed by `k` as today.
- `wmdSweep` goes: nothing is stored in a city to capture or destroy (question 8).

**rules/ai.js** (section 8), **rules/state.js** (`whMigrate`, section 9), **rules/api.js** (export `buildWarhead`; `launchMissile` keeps its signature).

---

## 7. The UI

### 7.1 The missile panel (the crate in the top bar)

- **Kept as built on ui-polish-1210** (not changed by this plan): the steel-bevel framed panel, the notch under the crate, the title bar, the tile shape (picture in a small shield, name, large count, coloured status tag), the silos row across the bottom, the phone layout.
- **Contents change:** three warhead tiles plus the silos row, nothing else.
  - Each tile: the new warhead picture, the name (Conventional, Chemical, Nuclear), the **warhead count**, and the tag: green "Ready" with the shots it makes ("3 cruise or 1 ballistic"), teal "+2 building", amber "Locked" (research), grey "None", red "Damaged" (every launcher that could fire it is knocked out). Chemical and nuclear also show the limit ("4 / 12").
  - Silos row: the count and "Tap to go there", as today.
  - Title bar: "Missiles" with the warheads ready (or the shots ready; question 9).
- Suggested layout: the three tiles in one row over the silos row on desktop; on phones three narrow tiles in one row or stacked (question 9 shows the owner a sheet before it is final).
- Tap a tile: as today's tiles (locked: what to research; none: where to build it; ready: go to the nearest launcher that can fire it).

### 7.2 New Gemini pictures (none made in this job)

| Picture | Use | Options | Est. cost |
|---|---|---|---|
| `wh-conv` conventional warhead | panel tile, city panel, launch card | 2 | $0.07 |
| `wh-chem` chemical warhead (yellow-green hazard band, matching the explosions job's "vivid yellow-green gas") | the same | 2 | $0.07 |
| `wh-nuc` nuclear warhead (radiation trefoil band) | the same | 2 | $0.07 |
| **Total** | | 6 pictures | **about $0.21** (plus the Gemini check, under $0.02) |

- Style: the painted look of the map counters and side buttons (docs/ART-BIBLE.md), a warhead nose cone seen at three-quarters, no real-world emblems, no text. One try per name, no automatic retry (ART-5); the owner picks one of two per warhead.
- Optional, not needed for the rules: three research-node icons for the renamed nodes (`ri-msl1` today shows a cruise missile), about $0.20 more. Asked in question 9.
- Price basis: tools/gen-art.py's estimate, about $0.034 a 1K picture.

### 7.3 Other screens

- **City panel** (`citySiloHTML`): two parts. "Warheads": one row a warhead this city can build (price, build time, limit, Build). "Launch": one row a launcher here (City launcher, Silo cruise, Silo ballistic), with a button for each warhead it may carry ("Conventional · uses 1"), greyed with the reason when it cannot fire (research, silo level, not enough warheads, the wait, the city launcher's rate).
- **Aiming and the launch card** (`mslCfHTML`, `mslAimHint`): as today, plus the line "Uses 2 nuclear warheads (4 left)".
- **Messages:** unchanged names ("Nuclear Ballistic Missile launched from ..."); warheads finished: "2 conventional warheads ready in Kassel."
- **Research screen:** the two renamed nodes and new texts.
- **Help texts** that name building missiles (silo text, research texts, the Air & drone guide if it mentions missiles): updated.
- **Missiles in flight, the tap card, the globe:** nothing new: a missile in flight still carries its body and warhead (`MISSILES[k].car`, `.wmd`), which is what the explosions job's card and arcs read.

---

## 8. The computer

Same doctrine as today, read through warheads:

- **Builds:** conventional warheads where it builds cruise and ballistic missiles today (silo cities; base cities at war), keeping 2 to 6 in stock (today: up to 3 of each kind a silo); "saving for its first ballistic missile" (MS2) becomes saving for 2 conventional warheads. Chemical warheads: only at war, at most 2 a silo (one ballistic shot; today one chemical missile a silo). Nuclear: only at war, at most 2 in all (one nuclear ballistic shot, or two nuclear cruise shots; today one nuclear missile in all). Never under $250M left (as today).
- **Fires:** for each launcher it holds, the same target search as today (`aiFoePw`, `aiChem`, `aiNuc`, the 35% odds rule, salvos of 2 to 3). Body choice: ballistic from a silo when it has 2 warheads and the target is in ballistic range and worth it (the power-60 threshold as today); otherwise cruise (power 30). Chemical and nuclear rules unchanged (answer a strike in kind, nuclear only in answer or when desperate).
- **Defends:** `aiMslThreat` counts enemies at war that hold warheads and have a launcher in range of its capital or silos (today: stored missiles in range). The SAM response (`aiSamFeed`) unchanged.
- **Measured after the build** with the same 60-day probe as section 2: built, fired, shot down, by kind; it should stay within about 50% of today's counts (it is a small number today).

---

## 9. Old saves: what happens to missiles already built (the owner's decision)

**Without a conversion step**, an old save's missiles would sit in `S.mstock` where nothing reads them any more: unusable and invisible. So the build must do something. Proposed (question 10):

| In the old save | What it becomes | Why |
|---|---|---|
| A stored Cruise Missile | **1 conventional warhead** | the warheads its shot now takes |
| A stored Ballistic Missile | **2 conventional warheads** | |
| A stored Chemical Cruise / Chemical Ballistic Missile | **1 / 2 chemical warheads** | |
| A stored Nuclear Cruise / Nuclear Ballistic Missile | **1 / 2 nuclear warheads** | |
| A missile in production (any place in the queue) | taken off the queue, **full price refunded** (money and goods) | a waiting unit already cancels for a full refund; a half-built missile has no half-warhead to become |
| A missile in flight | **lands as it was fired**, unchanged | it already left; flight and impact rules are unchanged |
| Chemical or nuclear stock its builder no longer holds (`wo` not the holder) | **nothing** (it already counts as destroyed today, M8) | |
| Conventional stock in a captured city | goes to **the city's holder** | it was already the holder's to fire (Q19) |
| Chemical and nuclear waits (`N.wmdT`) | kept | same keys |

- Where the warheads go: the stockpile of the nation that holds the city.
- Over the new limit (a nation with 2 Nuclear Cruise and 3 Nuclear Ballistic Missiles gets 8 nuclear warheads, over 6): **kept**; it builds no more until it is under the limit.
- Value: a Cruise Missile ($50M) becomes a $60M warhead, a Ballistic Missile ($140M) two worth $120M; chemical and nuclear about even. Nobody loses a shot they had.
- Each seat gets one message on load: "Missiles now fire warheads: your 3 Cruise Missiles and 1 Ballistic Missile became 5 conventional warheads. 1 missile in production was refunded ($140M)."
- It runs once (`whMigrate`, flag `S.whv = 1`), after the other migrations, and empties `S.mstock`.

**Other choices the owner could make instead:** (b) refund every stored missile at full price, no warheads; (c) keep old missiles as a separate legacy stock fired as before until used up (more code, two systems side by side for a while). Suggested: the conversion above.

---

## 10. The golden and the expected effect

- This is a rules change, so the golden is allowed to change only with the owner's OK.
- **Expected: the 10-day golden stays the same.** Measured (scratch probe on today's rules, `tools/split-golden.js`'s set-up, seed 12345): in 10 days 2 nations finish Cruise Missiles research, none researches Ballistic Missiles, **no missile is built or fired, no silo is built**. Research ids and research prices do not change, and the build keeps the computer's dice in the same order until its first warhead, so nothing before day 10 should differ.
- If it differs, the build stops, finds the first day that differs and reports why before recording a new golden (question 12).
- In longer games, at war: shot prices move as in 5.2 (conventional cruise +20%, conventional ballistic −14%), so expect the computer to fire a few more ballistic and a few fewer cruise missiles than the section 2 table. Chemical and nuclear use by the computer stays at about none (its rules do not change).
- For a person: missiles become easier to manage (one stockpile, fire from any launcher in range) and a silo is no longer something whose stock is captured or lost with its city.

---

## 11. The owner's questions

Ask these **one at a time, in this order**; each has a suggested answer in brackets. Nothing is built until they are answered.

1. **Which launchers does the first build have?** [Today's launch sites become the launchers: a base city is a cruise launcher, a silo is a cruise and ballistic launcher. CoN's mobile launcher units (a cruise launcher truck, a ballistic launcher truck), the Cruiser firing cruise missiles and the Nuclear Submarine come later, each as a new unit through the concept picture, your OK and Tripo. The plan is built so each one is a line in the launcher table.]
2. **Warheads per shot.** CoN's real numbers could not be found from here. [Cruise 1, ballistic 2, ICBM 3. If you can, send a CoN screenshot of a launcher's info card showing its warheads a shot, and I match it exactly.]
3. **Research names.** [Cruise Missiles becomes "Conventional Warhead" (day 1; it also lets base cities fire cruise missiles); today's "Conventional Warhead" goes back to "Ballistic Missiles" (Missile Silos); Chemical and Nuclear Warhead stay. Research days stay ours (10 and 20), not CoN's 3 and 5.]
4. **Warhead prices and build times.** [Conventional $60M 36 h, chemical $90M 42 h, nuclear $200M 60 h: a ballistic shot costs what today's ballistic missile does.]
5. **Chemical and nuclear shots only from a silo?** [Yes, as today; base cities fire conventional cruise missiles only.]
6. **Stock limits.** [Chemical 12, nuclear 6, conventional none; per-silo limits go; the launch waits stay.]
7. **Launch rate of a base city.** [At most 2 cruise launches in 24 hours; silos no limit, as today.]
8. **A captured or lost city.** [Warheads are the nation's stockpile: nothing is captured or destroyed with a city. This replaces two earlier answers: Q19 (captured cruise and ballistic stock passed to the captor) and M8 (chemical and nuclear stock destroyed).]
9. **The panel.** [Three warhead tiles in one row over the silos row, each with its count and the shots it makes; the title shows warheads ready. Gemini: 3 warhead pictures, 2 options each, about $0.21; no new research icons. You see a sheet, desktop and phone, before it goes on a Dev Build.]
10. **Old saves (your decision).** [Convert: each stored missile becomes the warheads its shot now takes; missiles in production refunded in full; missiles in flight land as fired.]
11. **The ICBM.** [Not in this build; it stays the later ICBM job, now as a Silo III launcher using 3 nuclear warheads.]
12. **The golden.** [It should stay the same; if it changes, I show you why before recording a new one.]

---

## 12. Build plan, risks and tests

**Work order (rule 1):** after the owner's answers; after ui-polish-1210 is merged (the panel is rebuilt on its style, so merging it first avoids redoing it); before the Nuclear Submarine and any launcher unit (they draw from the stockpile); independent of the explosions build (it reads the missile in flight, which does not change). **Opus, high** for steps 1-6 (rules, the computer, old saves); **Sonnet, medium** for step 7's texts; the Gemini pictures **Sonnet, medium** (cost first).

| Step | What | Test |
|---|---|---|
| 1 | Data: `WARHEADS`, `MSL_BODY`, `wh` on `MISSILES`, research texts, silo text | page loads, no errors; golden same |
| 2 | Production: `N.wh`, warhead queue items, limits, `whDone` | `.test/missiles.js` new section: build each warhead where allowed and refused elsewhere (research, site, limit), silo speed-up, queue order with units |
| 3 | Launch: `missileCheck` and `launchMissile` on warheads, the city rate, `launchUp`; retire `mstock` readers | each of the six shots from each launcher kind: allowed or refused with the right reason; warheads taken (1 / 2); range from the launcher; knocked-out silo; waits; every flight and impact test of `.test/missiles.js` sections on HP, defence, zones and diplomacy still passes unchanged |
| 4 | Old saves: `whMigrate` | the fixtures `.test/fixtures/missiles-oldsave.json` and `missiles-v74-save.json` plus a new one made from today's master with every kind stored, queued and in flight: counts converted as in section 9, refunds exact, over-limit kept, in-flight missiles land, the message, saves again and reloads the same |
| 5 | The computer | the 60-day probe of section 2 (classic and nations world, seeds 12345 and 7, a seat at war): built / fired / shot down by kind against today's table; `.test/ai-wars.js --strict` |
| 6 | Golden | `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints GOLDEN same; if not, stop and report (question 12) |
| 7 | UI: the panel on ui-polish-1210's style, the city panel, the launch card, hint, texts | shots desktop 1600 px and phone (iPhone 14 Pro), before and after: panel with nothing researched, conventional only, all three, a damaged silo; city panel of a base city and a Silo II city; the launch card for a nuclear ballistic shot. Sheet to the owner before a Dev Build |
| 8 | Gemini warhead pictures | cost first; one try a name; sheet of the two options each; the owner picks |
| 9 | Full check run | `tools/checks.sh` in the background |

**Risks**
- **Old saves:** a missed reader of `S.mstock` (map counters, dealings, the developer panel) would show stale numbers or throw. Mitigation: grep for `mstock`, `mslStored`, `mslHeld`, `mslNation`, `mslUp`, `buildMissile`, `perSilo`, `perNation` across rules/ and index.html (today: about 20 places in index.html, rules/ai.js, air.js, core.js, production.js, state.js) and the old-save fixtures in step 4.
- **Key clash:** `chem` and `nuc` are both a warhead name and an old missile key. Warhead queue items carry `wh:true`, the stockpile lives in `N.wh`, and the migration reads only `msl:true` items, so nothing is read twice.
- **Balance:** the nuclear cruise shot gets cheaper and faster (5.2). The limit of 6 and the 12 h wait bound it; the step 5 probe and a person-against-computer test game check it.
- **The national stockpile changes reach:** a nation may fire from any silo it holds, so stock built far from the front is no longer stuck. Intended (CoN's model), but it makes a second silo near the front more useful: the computer's silo-site rule already builds there.
- **CoN numbers unconfirmed** (section 3): the per-shot numbers live in one table so a change is one edit plus the prices.
- **Golden:** guarded by step 6; the computer's dice order is the likeliest cause of a change.
- **ui-polish-1210 not merged:** step 7 waits for it, or rebases on it.
