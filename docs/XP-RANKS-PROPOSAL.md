# XP and player ranks: proposal (2026-12-03)

**Status (2026-12-04): approved by the owner "as it is" and built on the branch `xp-build`** (xp.js counts the XP, the page keeps it, the lobby's data layer keeps the profile; the win bonus +100 a coalition member, +300 a solo win; the reward celebration on the Victory and Defeat screens). `xpdemo.js` is gone: the real thing replaced it. The text below is the proposal as approved.

The owner's request (21:39): battle won / force lost off the map and into the reports; XP for kills and buildings like Conflict of Nations; CoN's 30 ranks and 220 levels; one insignia per rank. **This is a proposal. Nothing is in the game yet.** No rule, no save and no golden changes. The page can show the look behind a switch: open the game with `?xpdemo=1` (off by default, so the Dev Build plays exactly as before).

What is on the branch `xp-ranks`:

- this document, with all numbers;
- `rank-insignia.js`: the 30 insignia drawn in code, the rank table and the level maths (not wired into the game);
- `xpdemo.js`: the look of the new lines and of the insignia in the real page, only with `?xpdemo=1`;
- `tools/xp-table.js`: works out the XP table from the rules' own prices (`node tools/xp-table.js`), so the table cannot drift from the prices;
- pictures in `docs/xp-ranks/` (desktop and phone).

Pictures:

| What | Desktop | Phone |
|---|---|---|
| Dispatches feed with the new lines | ![](xp-ranks/desktop-dispatches.webp) | ![](xp-ranks/phone-screens.webp) (all phone screens side by side: toasts, promotion toasts, feed, diplomacy, profile) |
| Toasts: battle won + grouped XP | ![](xp-ranks/desktop-toasts-battle.webp) | (in the phone strip) |
| Toasts: promotion + level | ![](xp-ranks/desktop-toasts-promotion.webp) | (in the phone strip) |
| Diplomacy list: insignia before your name | ![](xp-ranks/desktop-diplomacy.webp) | (in the phone strip) |
| Your profile: insignia, rank card, XP bar | ![](xp-ranks/desktop-profile.webp) | (in the phone strip) |
| The 30 insignia at 48, 24 and 16 px | ![](xp-ranks/desktop-insignia-sheet.webp) | ![](xp-ranks/phone-insignia-sheet.webp) |

To see it yourself: open the Dev Build (or the test page) with `?xpdemo=1` added to the address, start a game, open Dispatches, Diplomacy and your profile. The first line of the feed, "XP demo: open the 30 rank insignia", opens the sheet. `?xpdemo=1&xpsheet=1` opens the sheet straight away.

---

## a. Battle won / Force lost: off the map, into the reports

### What is removed from the map (sound included)

| Removed | Where (master 80d5d86) |
|---|---|
| The check that a battle ended in a win or a loss, and the call that starts the banner | `fpEnded` index.html:5847-5852 (called every frame from `fpEmbers` 5858) and `fpResult` 5854 |
| The banner itself: green glow, two closing rings and "BATTLE WON"; red glow, collapsing ring and "FORCE LOST" | `fpBattleMark`, the `won` / `fallen` branch, index.html:5907-5913 |
| The two sounds: `won` (two short rising brass notes) and `fallen` (one low falling note) | `SFX.won` index.html:5625, `SFX.fallen` 5626, their gaps in `SFX_GAP` 5629, the comment 5623 |

What stays as it is: the battle ember, first contact (the red ring and the "contact" crack, `fpContact` 5843-5846), the battle start line and alarm (rules/tick.js:250-254), and the capture flourish with the province name (`fpCapDraw` 5785). The owner did not ask to remove these.

Tests to change with it: `.test/fp-battle.js:37-46` and `66-68` (they expect the `won` / `fallen` sounds and marks) and `.test/fp-final.js:71-75` ("BATTLE WON and FORCE LOST are still drawn"). They will check the opposite: no mark, no sound, and the report line is there.

### The report lines that replace them

Two lines that already exist in the rules are reworded, so there is still **one line per event** (no new duplicates):

| Event | Today | Proposed |
|---|---|---|
| A battle you fought ends (`battleReport` rules/combat.js:268-281) | "Battle of Szczecin won after 6 h: you lost 2 units, they lost 9. Click for the report." | **"Battle won in Szczecin** after 6 h: you lost 2 units, they lost 9. Tap for the report." Also "Battle lost in ..." and "Battle ended in ..." (a draw). |
| One of your forces is wiped out (rules/tick.js:295) | "2nd Armoured Group was destroyed at Gdańsk." | **"Force lost in Gdańsk**: 2nd Armoured Group (4 units)." |

- The colours stay: won = green (good), lost = red (bad), ended = blue (info). Tapping a battle line opens its battle report, as today; tapping a force line goes to the province.
- The first words are bold, so the feed reads at a glance.
- The "First Blood" achievement looks for `^Battle of .* won` (index.html:14827). Its pattern changes to `^Battle won in` with the wording. Old saves keep their old lines; both patterns are accepted.
- The won/lost test of the report (combat.js:278: you hold the province and no enemy at war is there) is used, not the banner's own test. They agree almost always; the report's is the one saved with the game and works for every seat.

### Which tab or filter they sit under

There is one list today: **Dispatches** (desktop: the right panel's third tab; phone: the bell opens the bottom sheet). There is no filter and no grouping. Battle lines, XP lines, level and promotion lines all go into Dispatches, and pop up as toasts like every other line (Settings, Toasts: all / bad only / none). Question 4 proposes three filter chips at the top of Dispatches: **All · Battles · XP**. Battle won / Force lost would sit under **Battles**; the XP, level and promotion lines under **XP**.

---

## b. The XP rule

**Like CoN: your player XP = military XP + economic XP.** Military XP comes from every enemy unit you defeat: more for stronger, dearer and more upgraded units. Economic XP comes from every building level you finish building (and from roads, railways and annexing a city). XP never goes down. It belongs to the player, not to the game, and is kept from game to game.

The formula (round numbers, all in `tools/xp-table.js`):

1. **Value** of a unit or building = its money price ($M) + 3 × its oil, materials, iron and electronics (in thousands) + 6 × its rare materials (in thousands). The 3 is about the Market price of 1,000 units of a raw resource; rare materials count double. Manpower is left out (every nation gets it back each day).
2. **Unit XP** = value ÷ 20 × tier × level factor, rounded, at least 1.
   - **tier** = 1 + 0.1 for each base level above I that the unit needs (Army Base II = 1.1, Airbase V = 1.4), + 0.2 for the elite units (Special Forces, Paratroopers, Air Superiority Fighter, Stealth Bomber).
   - **level factor** = 1 + 0.15 for each upgrade level above 1: level 1 ×1.00, 2 ×1.15, 3 ×1.30, 4 ×1.45, 5 ×1.60, 6 ×1.75, 7 ×1.90, 8 ×2.05. The level is the enemy nation's level of that unit type when it falls (1 + research steps done, at most 8, as on the unit card).
   - Swarm Drones: a card is 6 drones, so each drone is worth a sixth of the card.
3. **Building XP** = value of the level you built ÷ 30, rounded, at least 1. The base price is used: no 40% rise for more provinces, no Combat Engineers half price, so the same level gives the same XP everywhere. (A building is safe XP, a kill is not, so buildings count a bit less per dollar.)

Example: Motorized Infantry is worth $25M → 25 ÷ 20 = 1.25 → **1 XP** at level 1 (the owner's "+1 XP for defeating enemy Infantry"), 3 XP at level 8. A level 8 Stealth Bomber is the top: **114 XP**.

---

## c. The XP table

### Units (every upgrade level, 1 to 8)

"value" is in $M as above; "base" = value ÷ 20 × tier, before the level factor.

| Unit | value | needs | tier | base | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Swarm Drones (each of the 6 drones of a card) | 12 | Army Base II | 1.1 | 0.67 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Motorized Infantry | 25 | Army Base I | 1.0 | 1.25 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 3 |
| Marines | 49 | Army Base I | 1.0 | 2.45 | 2 | 3 | 3 | 4 | 4 | 4 | 5 | 5 |
| Recon UAV | 59 | Airbase I | 1.0 | 2.95 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 6 |
| Paratroopers (elite) | 48 | Army Base II | 1.3 | 3.12 | 3 | 4 | 4 | 5 | 5 | 5 | 6 | 6 |
| Mobile Artillery | 78 | Army Base I | 1.0 | 3.90 | 4 | 4 | 5 | 6 | 6 | 7 | 7 | 8 |
| Mobile Jammer | 70 | Army Base III | 1.2 | 4.20 | 4 | 5 | 5 | 6 | 7 | 7 | 8 | 9 |
| Infantry Fighting Vehicle | 77 | Army Base II | 1.1 | 4.24 | 4 | 5 | 6 | 6 | 7 | 7 | 8 | 9 |
| Special Forces (elite) | 71 | Army Base III | 1.4 | 4.97 | 5 | 6 | 6 | 7 | 8 | 9 | 9 | 10 |
| Strike Drone | 102 | Airbase II | 1.1 | 5.61 | 6 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| Main Battle Tank | 106 | Army Base II | 1.1 | 5.83 | 6 | 7 | 8 | 8 | 9 | 10 | 11 | 12 |
| Mobile SAM | 98 | Army Base III | 1.2 | 5.88 | 6 | 7 | 8 | 9 | 9 | 10 | 11 | 12 |
| Attack Helicopter | 125 | Airbase I | 1.0 | 6.25 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| Frigate | 136 | Naval Yard I | 1.0 | 6.80 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
| Interceptor | 140 | Airbase I | 1.0 | 7.00 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
| Attack Submarine | 117 | Naval Yard III | 1.2 | 7.02 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
| Rocket Artillery | 121 | Army Base III | 1.2 | 7.26 | 7 | 8 | 9 | 11 | 12 | 13 | 14 | 15 |
| Strike Fighter | 166 | Airbase II | 1.1 | 9.13 | 9 | 10 | 12 | 13 | 15 | 16 | 17 | 19 |
| Maritime Patrol Aircraft | 173 | Airbase III | 1.2 | 10.38 | 10 | 12 | 13 | 15 | 17 | 18 | 20 | 21 |
| Air Superiority Fighter (elite) | 195 | Airbase I | 1.2 | 11.70 | 12 | 13 | 15 | 17 | 19 | 20 | 22 | 24 |
| Cruiser | 204 | Naval Yard III | 1.2 | 12.24 | 12 | 14 | 16 | 18 | 20 | 21 | 23 | 25 |
| AWACS | 252 | Airbase III | 1.2 | 15.12 | 15 | 17 | 20 | 22 | 24 | 26 | 29 | 31 |
| Heavy Bomber | 324 | Airbase III | 1.2 | 19.44 | 19 | 22 | 25 | 28 | 31 | 34 | 37 | 40 |
| Aircraft Carrier | 355 | Naval Yard V | 1.4 | 24.85 | 25 | 29 | 32 | 36 | 40 | 43 | 47 | 51 |
| Stealth Bomber (elite) | 696 | Airbase V | 1.6 | 55.68 | 56 | 64 | 72 | 81 | 89 | 97 | 106 | 114 |

Not in the table:

- **Missiles** are not units that fall in battle; shooting one down in flight gives XP (see "Other work" below). The units a missile destroys give their normal XP to the side that fired it.
- **Mercenaries** (the `merc-build` branch only, not on master): Contract Riflemen, Guards, Air Defence and Drone Team have no research, so they are always level 1. If that branch merges, they get the same formula: about 1 XP each (value 18-41, tier 1.0-1.2).
- **Rebels** use the unit they are (mostly Motorized Infantry), at level 1; see d.

### Buildings (each level)

| Building | I | II | III | IV | V | all five |
|---|---:|---:|---:|---:|---:|---:|
| Army Base | 1 | 5 | 8 | 16 | 25 | 55 |
| Airbase | 6 | 9 | 14 | 26 | 42 | 97 |
| Arms Industry | 2 | 5 | 8 | 14 | 23 | 52 |
| Recruiting Office | 1 | 4 | 7 | 13 | 22 | 47 |
| Bunker | 3 | 5 | 7 | 10 | 14 | 39 |
| Missile Silo | 11 | 18 | 29 | 51 | 82 | 191 |
| Naval Yard | 6 | 9 | 14 | 26 | 41 | 96 |


Arms Industry I is half price in the rules, so its XP is half too (2). Province buildings planned in the docs (Hospital, Field Hospital, Local Industry) are not in the rules on any branch; they would get XP from the same formula once they have prices.

### Other work and missiles

Roads and railways use the base price of one link (length and terrain left out, so a long mountain road gives no more XP than a short one). Annex City is a construction like a building. A missile shot down gives half its value ÷ 20 to the side that shot it down.

| Other work | value | XP |
|---|---:|---:|
| Track (one link) | 19 | 1 |
| Road (one link) | 61 | 2 |
| Highway (one link) | 151 | 5 |
| Railway (one link) | 166 | 6 |
| High-speed rail (one link) | 385 | 13 |
| Annex City (town) | 50 | 2 |
| Annex City (city) | 80 | 3 |
| Annex City (large city) | 120 | 4 |
| Annex City (metropolis) | 180 | 6 |
| Cruise Missile shot down | 164 | 4 |
| Ballistic Missile shot down | 398 | 10 |
| Chemical Cruise Missile shot down | 278 | 7 |
| Chemical Ballistic Missile shot down | 452 | 11 |
| Nuclear Cruise Missile shot down | 608 | 15 |
| Nuclear Ballistic Missile shot down | 928 | 23 |


### How much XP a game gives, and how many games to each rank

What I measured: a 30-day all-computer game (seed 12345, the nations world, 6 wars started by the test harness on days 10 and 20: `node tools/headless.js --seeds 12345 --days 30 --stats --provoke 3`).

- **742 units fell** in battles and strikes, and **96% of them were infantry** (709 infantry, 29 artillery, 4 frigates). That count includes rebels and independent defenders. The nations themselves lost about 400 units and were credited with about 540 kills.
- **The computer's armies are almost all infantry** (78% of the units it fields, and nearly all of what dies), at upgrade level 3 to 5 by mid-game. So a kill against them is worth **about 2 to 2.5 XP** (Motorized Infantry is 2 XP at levels 3-7). Measured with the formula above, at each victim's real level: Italy 54 kills for 83 XP (1.5 a kill; many were rebels, at half XP), Kazakhstan 2.0, Uzbekistan 1.9, Poland 2.5.
- A computer nation at war killed or lost 30 to 85 units in 10-20 days of war. The best one (Italy) earned about 200 XP in the whole game, kills and buildings together.
- Building: a computer nation gained 18 building levels in 30 days (the median; the busiest 26), worth about 4-5 XP a level.

Every enemy in a game today is a computer nation, so a person's victims are mostly infantry too. A person fights much more than the computer, so the **number of kills below is a guess**; the **XP a kill is measured**:

| A 30-day game (about 3 hours at 1×) | Kills | XP a kill (average) | Military XP | Building levels | Economic XP (with roads) | Total |
|---|---:|---:|---:|---:|---:|---:|
| Quiet (one short war) | 100 | 2 | 200 | 30 | 150 | **about 350** |
| Typical (two wars, most of the game at war) | 250 | 2.2 | 550 | 45 | 230 | **about 800** |
| Conqueror (wars all game, a big empire) | 600 | 2.5 | 1,500 | 70 | 450 | **about 2,000** |

(The average kill: about 96 in 100 are infantry at 2 XP, the rest artillery, ships and the odd tank at 5-10 XP. Later in a game the enemy's levels rise, so the Conqueror's kills are worth a bit more. If future computer armies use more tanks, aircraft and ships, the XP a kill goes up: about 4 if half of them were not infantry. The average building level is about 4-5 XP: many Army Base I, Arms Industry I-II and Recruiting Office I-II, a few higher.)

Games to reach each rank:

| Rank | XP | Typical player (800 a game) | Conqueror (2,000 a game) |
|---|---:|---:|---:|
| Private | 50 | the first game | the first game |
| Specialist | 1,250 | 2 games | 1 game |
| Corporal | 10,000 | about 13 games (40 h) | about 5 games |
| Sergeant | 13,750 | about 17 games (50 h) | about 7 games |
| Second Lieutenant | 161,250 | about 200 games | about 80 games |
| Captain | 246,250 | about 310 games (900 h) | about 125 games |
| General | 751,250 | about 940 games | about 375 games |
| Commander-in-Chief | 981,250 | about 1,230 games | about 490 games |

**Compared with CoN (a guess, not checked):** in CoN a game runs for weeks in real time, and most players I have read about sit between Private and Sergeant after their first months; officers are long-time players and generals are rare. With these numbers a typical player here is a Corporal after about two weeks of evenings (13 games) and an officer only after hundreds of games: quick first promotions, then a long climb, as in CoN. It may feel slow. If the owner wants it faster, one number changes everything: divide by 10 instead of 20 for units (and 15 instead of 30 for buildings) and every game gives twice the XP, so a typical player is a Corporal after about 6-7 games (question 2).

---

## d. What counts as a kill

| Case | XP? | Proposal |
|---|---|---|
| An enemy unit destroyed in a battle you fight in | yes | Full table value. The rules know each side's losses per battle step (`S.bt[p].s[o].lost`, rules/tick.js:283), not who killed what. |
| Shared battles (you and an ally, or two attackers) | split | **Split by damage dealt** (recommended): in each battle step, each side that hit that enemy gets the share of the XP that matches its share of the damage (the step already adds up every side's fire per enemy, rules/tick.js:272-273). Fractions are kept and added up, so nothing is lost to rounding. "To the one who killed it" is not possible: a battle step has no single killer. |
| Allied help | split | Your ally's share is your ally's; you get only your share. You never get XP for your ally's kills alone. |
| Ranged fire (artillery, ships), air strikes, UAV missiles, maritime patrol, air defence and dogfight shoot-downs | yes | Full value to the side that fired (combat.js:355, air.js:251, 263-264, 273-302, 325-326). |
| Missiles (cruise, ballistic, chemical, nuclear) | yes | The units they destroy, full value, to the side that fired (air.js:502-503, 586-588, 610-613). A missile shot down: half its value ÷ 20 (air.js:468-469). |
| Rebels | half | Half XP, with the fractions kept and added up (two rebel Motorized Infantry give 1 XP). A rising comes from your own occupation, so full XP would pay for stirring one up. |
| Your own units lost, disbanded, starved, lost at sea, to attrition, storms, gas or radiation zones | no | No XP to anyone. Nobody defeated them. (Gas and radiation zones count for the side that fired the missile only for units that fall in the hours after the strike: question 6.) |
| Buildings destroyed or captured | no | No XP for wrecking buildings (CoN's military score counts units). A city taken gives no XP by itself; the units that defended it do. |
| A building level built | yes | Once per level per province per game. Rebuilding a level that was bombed gives nothing again. Buildings you capture, annex or receive in a deal give nothing. |

**Against the computer?** **Yes, XP in every game, as CoN does.** Today every game is against computer nations, so without it nobody could ever be promoted. When online play arrives, games with people can show their XP apart (question 7), but the rank counts both.

**Against farming:**

1. XP only for enemies **at war with you** when they fall (no XP in a "friendly fight", no XP from units of a nation you are at peace with).
2. No XP for disbanding, for your own losses, or for attrition.
3. A building level gives XP once per province per game; buying levels back after bombing them yourself gives nothing.
4. **A save reloaded gives nothing twice.** Each game gets an id; the profile keeps the most XP each game has ever given. Loading an earlier save and fighting the same battle again only adds XP once you pass that mark (see h).
5. A daily cap is not needed at first: a 30-day game gives about 800 XP on average and the biggest war days a few hundred. If farming shows up, add a cap of 400 XP per game day (question 8).
6. Games played with the developer mode switched on (its free units, money and speeds) give no XP.

---

## e. Notifications: wording, grouping and look

### Wording

| Event | Line (kind) |
|---|---|
| Kills in one battle | "+30 XP for defeating enemy Motorized Infantry ×6, Main Battle Tank ×2, Mobile Artillery in Szczecin" (XP) |
| Kills outside a battle (strikes, ranged fire, missiles, shoot-downs) | "+14 XP for defeating enemy Attack Helicopter, Frigate near Gdańsk (air strikes)" (XP) |
| A missile shot down | "+10 XP for shooting down an enemy Ballistic Missile over Berlin" (XP) |
| A building level finished | "+5 XP for building Army Base II in Berlin" (XP) |
| A road, railway or annexation | "+6 XP for building a Railway: Berlin – Hamburg"; "+3 XP for annexing Kraków" (XP) |
| A new level | "Level 25 reached" (XP) |
| A new rank | "**Promoted to Corporal**" (promotion) |

- Full unit names ("Motorized Infantry", not "Infantry"): the feed puts a unit picture in front of a line only when it finds a full unit name (`textUnit`, index.html:3911-3913).
- The words differ from the field commanders' promotions ("(name) promoted to General: ...", rules/combat.js:182), which start with the commander's name. A player promotion always starts with "Promoted to".

### Grouping (so the feed does not flood)

- **One XP line per battle**, written when the battle ends, right under its "Battle won in ..." line. It lists every enemy type you defeated in that battle, most XP first, with "×n" for more than one. More than four types: "and 3 more types". A long battle still gives one line.
- **Outside battles**: one line per province per game hour, all your strikes, ranged fire and missile kills there together.
- **Buildings**: one line per level finished (they finish one at a time per city).
- A level and a promotion reached by the same gain come right after it, as their own lines. Several levels at once: one line, "Levels 25-27 reached".
- XP counts at once (the profile's total moves as kills happen); only the line waits for the battle's end.

### Look (see the pictures at the top)

- **XP lines**: a small gold "XP" tag at the start, a gold left stripe (new kind `xp`, colour #e8b93a, next to the green good / red bad / blue info).
- **Level line**: your rank insignia (18 px) instead of the tag.
- **Promotion**: the new insignia (24 px), the words in gold and bold, a soft gold glow along the line. Its toast always shows (even with Toasts set to "bad only"), because it is rare.
- **Desktop**: Dispatches tab in the right panel; toasts top left of the map, at most two at a time, 4.5 s each, as today.
- **Phone**: the same lines in the Dispatches sheet (the bell); toasts across the top of the map, as today. The insignia stay at 16-24 px, which the sheet shows is readable.
- **Phone toasts and the map rail**: on a phone the toast column runs the full width of the map, so the end of a long line slides under the buttons on the right (home, reports, army, theme) and the red badge, and words are hidden. This is already so on master for any long toast; the grouped XP lines are long enough to hit it nearly every time. The demo stops its toasts about 54 px short of the right edge, clear of the rail. **The real build needs the same for every toast**, not only the XP lines (one CSS rule for phones).
- No new sound. A promotion could get a short brass chord later (question 9).

---

## f. Ranks and levels

The owner's 30 ranks, copied exactly:

| # | Rank | Levels | Minimum XP |
|---:|---|---|---:|
| 1 | Recruit | 1 | 0 |
| 2 | Private | 2-3 | 50 |
| 3 | Private 2nd Class | 4-6 | 200 |
| 4 | Private 1st Class | 7-9 | 600 |
| 5 | Specialist | 10-12 | 1,250 |
| 6 | Specialist 2nd Class | 13-15 | 2,750 |
| 7 | Specialist 1st Class | 16-19 | 4,250 |
| 8 | Lance Corporal | 20-24 | 6,250 |
| 9 | Corporal | 25-29 | 10,000 |
| 10 | Sergeant | 30-34 | 13,750 |
| 11 | Staff Sergeant | 35-39 | 18,750 |
| 12 | Gunnery Sergeant | 40-44 | 23,750 |
| 13 | Sergeant 1st Class | 45-49 | 30,000 |
| 14 | Master Sergeant | 50-59 | 36,250 |
| 15 | First Sergeant | 60-69 | 51,250 |
| 16 | Sergeant Major | 70-79 | 71,250 |
| 17 | Warrant Officer | 80-89 | 96,250 |
| 18 | Chief Warrant Officer | 90-99 | 126,250 |
| 19 | Second Lieutenant | 100-109 | 161,250 |
| 20 | First Lieutenant | 110-119 | 201,250 |
| 21 | Captain | 120-129 | 246,250 |
| 22 | Major | 130-139 | 296,250 |
| 23 | Lieutenant Colonel | 140-149 | 351,250 |
| 24 | Colonel | 150-159 | 411,250 |
| 25 | Brigadier General | 160-169 | 481,250 |
| 26 | Major General | 170-179 | 561,250 |
| 27 | Lieutenant General | 180-189 | 651,250 |
| 28 | General | 190-199 | 751,250 |
| 29 | General of the Army | 200-209 | 861,250 |
| 30 | Commander-in-Chief | 210-220 | 981,250 |


**The XP for every level**: inside each rank the levels are spread evenly between that rank's minimum and the next rank's minimum, rounded to whole XP. Example: Private 2nd Class is levels 4-6 from 200 to 600 XP: 200, 333, 467.

| Rank | XP for each level (level: XP) | step |
|---|---|---:|
| Recruit | 1: 0 | - |
| Private | 2: 50 · 3: 125 | 75 |
| Private 2nd Class | 4: 200 · 5: 333 · 6: 467 | 133 |
| Private 1st Class | 7: 600 · 8: 817 · 9: 1,033 | 217 |
| Specialist | 10: 1,250 · 11: 1,750 · 12: 2,250 | 500 |
| Specialist 2nd Class | 13: 2,750 · 14: 3,250 · 15: 3,750 | 500 |
| Specialist 1st Class | 16: 4,250 · 17: 4,750 · 18: 5,250 · 19: 5,750 | 500 |
| Lance Corporal | 20: 6,250 · 21: 7,000 · 22: 7,750 · 23: 8,500 · 24: 9,250 | 750 |
| Corporal | 25: 10,000 · 26: 10,750 · 27: 11,500 · 28: 12,250 · 29: 13,000 | 750 |
| Sergeant | 30: 13,750 · 31: 14,750 · 32: 15,750 · 33: 16,750 · 34: 17,750 | 1,000 |
| Staff Sergeant | 35: 18,750 · 36: 19,750 · 37: 20,750 · 38: 21,750 · 39: 22,750 | 1,000 |
| Gunnery Sergeant | 40: 23,750 · 41: 25,000 · 42: 26,250 · 43: 27,500 · 44: 28,750 | 1,250 |
| Sergeant 1st Class | 45: 30,000 · 46: 31,250 · 47: 32,500 · 48: 33,750 · 49: 35,000 | 1,250 |
| Master Sergeant | 50: 36,250 · 51: 37,750 · 52: 39,250 · 53: 40,750 · 54: 42,250 · 55: 43,750 · 56: 45,250 · 57: 46,750 · 58: 48,250 · 59: 49,750 | 1,500 |
| First Sergeant | 60: 51,250 · 61: 53,250 · 62: 55,250 · 63: 57,250 · 64: 59,250 · 65: 61,250 · 66: 63,250 · 67: 65,250 · 68: 67,250 · 69: 69,250 | 2,000 |
| Sergeant Major | 70: 71,250 · 71: 73,750 · 72: 76,250 · 73: 78,750 · 74: 81,250 · 75: 83,750 · 76: 86,250 · 77: 88,750 · 78: 91,250 · 79: 93,750 | 2,500 |
| Warrant Officer | 80: 96,250 · 81: 99,250 · 82: 102,250 · 83: 105,250 · 84: 108,250 · 85: 111,250 · 86: 114,250 · 87: 117,250 · 88: 120,250 · 89: 123,250 | 3,000 |
| Chief Warrant Officer | 90: 126,250 · 91: 129,750 · 92: 133,250 · 93: 136,750 · 94: 140,250 · 95: 143,750 · 96: 147,250 · 97: 150,750 · 98: 154,250 · 99: 157,750 | 3,500 |
| Second Lieutenant | 100: 161,250 · 101: 165,250 · 102: 169,250 · 103: 173,250 · 104: 177,250 · 105: 181,250 · 106: 185,250 · 107: 189,250 · 108: 193,250 · 109: 197,250 | 4,000 |
| First Lieutenant | 110: 201,250 · 111: 205,750 · 112: 210,250 · 113: 214,750 · 114: 219,250 · 115: 223,750 · 116: 228,250 · 117: 232,750 · 118: 237,250 · 119: 241,750 | 4,500 |
| Captain | 120: 246,250 · 121: 251,250 · 122: 256,250 · 123: 261,250 · 124: 266,250 · 125: 271,250 · 126: 276,250 · 127: 281,250 · 128: 286,250 · 129: 291,250 | 5,000 |
| Major | 130: 296,250 · 131: 301,750 · 132: 307,250 · 133: 312,750 · 134: 318,250 · 135: 323,750 · 136: 329,250 · 137: 334,750 · 138: 340,250 · 139: 345,750 | 5,500 |
| Lieutenant Colonel | 140: 351,250 · 141: 357,250 · 142: 363,250 · 143: 369,250 · 144: 375,250 · 145: 381,250 · 146: 387,250 · 147: 393,250 · 148: 399,250 · 149: 405,250 | 6,000 |
| Colonel | 150: 411,250 · 151: 418,250 · 152: 425,250 · 153: 432,250 · 154: 439,250 · 155: 446,250 · 156: 453,250 · 157: 460,250 · 158: 467,250 · 159: 474,250 | 7,000 |
| Brigadier General | 160: 481,250 · 161: 489,250 · 162: 497,250 · 163: 505,250 · 164: 513,250 · 165: 521,250 · 166: 529,250 · 167: 537,250 · 168: 545,250 · 169: 553,250 | 8,000 |
| Major General | 170: 561,250 · 171: 570,250 · 172: 579,250 · 173: 588,250 · 174: 597,250 · 175: 606,250 · 176: 615,250 · 177: 624,250 · 178: 633,250 · 179: 642,250 | 9,000 |
| Lieutenant General | 180: 651,250 · 181: 661,250 · 182: 671,250 · 183: 681,250 · 184: 691,250 · 185: 701,250 · 186: 711,250 · 187: 721,250 · 188: 731,250 · 189: 741,250 | 10,000 |
| General | 190: 751,250 · 191: 762,250 · 192: 773,250 · 193: 784,250 · 194: 795,250 · 195: 806,250 · 196: 817,250 · 197: 828,250 · 198: 839,250 · 199: 850,250 | 11,000 |
| General of the Army | 200: 861,250 · 201: 873,250 · 202: 885,250 · 203: 897,250 · 204: 909,250 · 205: 921,250 · 206: 933,250 · 207: 945,250 · 208: 957,250 · 209: 969,250 | 12,000 |
| Commander-in-Chief | 210: 981,250 · 211: 994,250 · 212: 1,007,250 · 213: 1,020,250 · 214: 1,033,250 · 215: 1,046,250 · 216: 1,059,250 · 217: 1,072,250 · 218: 1,085,250 · 219: 1,098,250 · 220: 1,111,250 | 13,000 (proposed) |


**Question (the last rank):** Commander-in-Chief (levels 210-220, from 981,250 XP) has no next rank to spread towards. **Proposed: 13,000 XP a level**, so level 220 needs 1,111,250 XP. Reason: above Colonel each rank's band grows by 10,000 XP (80,000, 90,000, 100,000, 110,000, 120,000 for 10 levels), so the next band would be 130,000 for 10 levels. The proposal stops at level 220 (no level 221). See question 1.

---

## g. Where the rank shows

There is **no player account** today. The person is kept per game only: `S.ppl[n] = {name, motto, pid, since}` (rules/dealings.js:11, 32-46); without a name it is "Commander". A new game starts as "Commander" again. So "the name" today is that per-game name. Proposal:

| Place | Today | With ranks |
|---|---|---|
| Your profile (Diplomacy, your row, `dpProfileHTML` index.html:7046-7054) | flag, name, motto, "Playing Germany since day 1" | the insignia (22 px) before the name, and a **rank card** under it: big insignia, rank, level, total XP, a bar to the next level, "XP to level 27 · Sergeant at 13,750 XP · military 7,640, economic 3,540 · kept across games". It replaces the line "The online record (games played, wins, ranking) arrives with online play" in part. |
| Diplomacy list rows (`dpRowsHTML` 6852-6862) | nation, person icon and name, "You" | the insignia (16 px) between the person icon and the name, for every person. Computer leaders get none. |
| A nation page of another person (`dpNationHTML` 6917-6920) | name, Add friend, motto | the insignia (22 px) before the name |
| Chat, trades, friends (`dpWho` 6808, `NET` 6768-6769) | name | the insignia (16 px) before the name |
| Top bar (nation chip, 3397, 14112) | flag and nation name only | nothing today (no person name there); question 5 |
| The lobby job (main menu / profile, planned) | "placeholder insignia, rank and XP bar" | can use `rank-insignia.js` as it is |

**Kept across games**: the rank, level and XP live in the player's profile (h), not in a save. Every game shows the same rank. The per-game name stays per game; the profile also keeps a player name, used as the default name in every new game (the player can still change it per game).

---

## h. Storage until there are player accounts

**A player profile in the browser's localStorage, apart from the saves.**

- Key `iron-meridian-profile` (the saves use `iron-meridian-save-v5` and `iron-meridian-slot-N`; the settings `iron-meridian-settings`). Contents: `{v:1, name, xp, mil, eco, level, games:{<game id>: {nation, started, best}}, made}`.
- Every game gets a **game id** when it starts (a new field in the save; old saves get one when loaded). As XP is earned, the profile adds it at once and writes `best` for that game id = the most XP that game has ever given. Reloading an earlier save of the same game adds nothing until that game passes its `best` again. So several saves of one game cannot count the same battle twice.
- **Several saves at once** (several games): each has its own id; all feed the one profile.
- **Old saves**: they load as before, get an id, and start giving XP from where they are. **Nothing is back-filled**: the old statistics count kills but not which units or levels, so there is nothing fair to rebuild. Everyone starts as **Recruit, 0 XP, level 1**.
- **Clearing saves** (the game's own "delete" buttons) does not touch the profile: it is a separate key. **Clearing the browser's site data** deletes it, like the saves.
- **Moving to a new device**: Settings gets "Export profile" (a short text code: the profile, base64, with a checksum) and "Import profile". Importing keeps the higher XP of the two, never adds them.
- **When accounts arrive**: on the first sign-in the game offers to move the local profile to the account once. The server keeps it as "carried over from this device" and from then on only the server counts XP (from games it runs).
- **Cheating, plainly**: in single player it **cannot be fully prevented**. Anyone can edit localStorage or the export code. The checksum only stops typing mistakes, not a determined cheat. That is acceptable while ranks are only shown to yourself; online ranks must come only from games the server ran, and a carried-over profile can be marked as such or capped (question 10).

---

## i. Insignia: drawn in code or with Gemini

**Recommended: drawn in code (done, `rank-insignia.js`).** Free, sharp at every size and screen, tiny (no picture files: about 16 KB of code for all 30, with the rank table), easy to change (a colour, a stripe, a star), and it already matches the glossy Style 2 look of the resource icons (ART-8): thick navy outline, bright metal or enamel that runs light to dark from the top, a white shine on the upper half, a light rim and a soft shadow.

The design (our own, not CoN's):

| Ranks | Look |
|---|---|
| Recruit, Private, Private 2nd and 1st Class | olive green (the helmet green of the manpower icon): a plain stripe, then 1, 2, 3 chevrons |
| Specialist, 2nd and 1st Class | a navy enamel shield with 1, 2, 3 gold chevrons; 1st Class also gets a gold frame round the shield |
| Lance Corporal, Corporal | 2, 3 gold chevrons |
| Sergeant, Staff Sergeant, Gunnery Sergeant, Sergeant 1st Class | 3 gold chevrons and 1, 2, 2 + a silver star, 3 rockers (the rockers set well apart, so 1 and 2 do not merge) |
| Master Sergeant, First Sergeant, Sergeant Major | a crimson shield with gold chevrons and rockers; then a big silver diamond; then a silver star and a gold laurel |
| Warrant Officer, Chief Warrant Officer | a teal enamel tab with 1, 2 gold diamonds |
| Second and First Lieutenant, Captain | a gold bar, a silver bar, two silver bars |
| Major, Lieutenant Colonel | a gold leaf, a silver leaf |
| Colonel | silver wings with a shield and a gold star |
| Brigadier General to General of the Army | 1, 2, 3, 4 gold stars on a navy board; 5 stars in a ring on a navy disc |
| Commander-in-Chief | a big gold star on a crimson medal in a gold laurel |

Every insignia differs from both neighbours in shape or count, not only in colour. At 16 px (the size next to a name in Diplomacy) the families read at once (olive, navy shield, gold stripes, crimson shield, teal tab, bars, leaf, wings, stars, medal). Inside a family, the pairs that differed only by one thin stripe or a tiny device got a bigger difference after the check: Specialist 1st Class has a gold frame (2nd Class has none), Staff Sergeant's two rockers sit well apart (Sergeant has one), and First Sergeant has a big silver diamond (Master Sergeant has none). The devices of the senior sergeants (Gunnery Sergeant's star, First Sergeant's diamond, Sergeant Major's star) are silver, so they stand out on the gold stripes. The laurels round Sergeant Major and Commander-in-Chief have fewer, fatter leaves, so at 16 px they read as a wreath, not loose specks. At 24 px and above every rank is clear.

**How they match the Style 2 icons, and two deliberate differences:** like the resource icons they have a glossy fill from light to dark, a white shine on the top half, a light rim, a navy outline and a soft drop shadow. But they are flat and seen from the front, not in 3/4 view (they are badges), and their navy outline is thicker so they read at 16 px.

**The Gemini option, cost** (from `assets/art-src/gen-art-log.jsonl` on the branch `art-gold-g2`, also on `art-gemini-1203`; the `icon-g2-*` rows are not yet in the copy on this branch or on master. These are the Style 2 resource icons, made the same way, batch: 12 pictures and 12 checks): a picture cost **$0.025-0.047, about $0.035**; its Gemini check about **$0.002**.

- 30 insignia × $0.035 = $1.05, + 30 checks × $0.002 = $0.06 → **about $1.10**.
- With one redo for half of them (likely: small symbols, exact counts of stripes and stars are hard for image models): + 15 × $0.037 → **at most about $1.70**.
- Plus the work to cut them out and make 3 sizes each; and a picture made at 128 px gets soft at 16 px, where code stays sharp. A Gemini set would also not count stripes reliably, so each one needs checking by eye.

So: code-drawn is free, sharper and already done. Gemini only if the owner wants a more painted, 3D look (question 3). **No Gemini picture was made in this round.**

---

## j. Open questions for the owner

1. **The last rank's step.** Commander-in-Chief has no next rank. *Suggested:* 13,000 XP a level, so level 220 = 1,111,250 XP; no levels after 220.
2. **Speed.** A typical game gives about 800 XP (measured: the computer's armies are almost all infantry, about 2.2 XP a kill): Corporal after about 13 games, Captain after about 310. *Suggested:* keep it (CoN-like long climb) and look again after real games. If it feels too slow, doubling is one number (Corporal after about 6-7 games).
3. **Insignia: code or Gemini?** *Suggested:* the code-drawn set as shown (free, sharp); say which ones you want changed.
4. **Dispatch filters.** *Suggested:* add three chips at the top of Dispatches, All · Battles · XP (and the battle and XP lines sit under them).
5. **Top bar.** There is no person name there. *Suggested:* nothing in the top bar for now; the rank shows on the profile, in Diplomacy, chat and the lobby. (Option: a 16 px insignia next to the flag.)
6. **Gas and radiation zones.** *Suggested:* units that fall in a zone within its first hours give XP to the side that fired the missile; after that, nobody.
7. **Against the computer.** *Suggested:* full XP in every game (as CoN). Later, with online play, the profile can show "XP against people" apart.
8. **A daily cap.** *Suggested:* none for now; 400 XP per game day if farming appears.
9. **A promotion sound.** *Suggested:* a short three-note brass chord, quieter than the capture fanfare, only for promotions (not for levels or XP lines).
10. **Moving the local profile to an account.** *Suggested:* once, on the first sign-in, marked "carried over"; online rankings use only server-counted XP.
11. **Rebels.** *Suggested:* half XP (fractions added up), so stirring up a rising does not pay.
12. **Building XP once per level per province per game** (no XP for rebuilding bombed levels, captured or gifted buildings). *Suggested:* yes.

Nothing merges without the owner's OK.

---

## Checks run on this branch

- Golden: `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints **GOLDEN same** (no rule changed).
- `node tools/split-lint.js`: LINT OK. `node tools/build.js`: both builds verify (the two new files ship in both, off unless `?xpdemo=1`).
- Page tests that touch battle results and reports: `.test/fp-battle.js` ALL PASS, `.test/fp-final.js` ALL PASS (the banners are still there: removing them waits for the owner's OK), `.test/dealings.js` all checks passed.
- The prototype ran on desktop (1440 × 900) and phone (390 × 844) with no page errors.
- Phone toasts (after the review): the demo toasts end at 326 px on a 390 px phone, clear of the red badge (337 px) and the map rail (344 px); the same 11 px gap at 360 and 430 px wide.
- Pictures retaken after the review fixes: the phone strip has no hidden words, the desktop sheet has 4 wide columns, the sample player is level 25 (just promoted to Corporal).
