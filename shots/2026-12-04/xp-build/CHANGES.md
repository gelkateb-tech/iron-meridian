# XP and ranks + the reward celebration (branch `xp-build`)

Not merged. Everything is on the branch `xp-build` (commit 40d2f48, pushed), ready for you to look at.

## What I built

**0. The two branches first.** `xp-ranks` (the proposal, the 30 code-drawn insignia) and `vd-screens` (the Victory and Defeat screens) are merged into this branch. The Victory and Defeat screens look as they did; the reward panel sits under the title.

**1. The 30 rank insignia (Gemini).** All 30 in one batch, in the glossy icon style of the lobby icons (three-quarter view from above, light from the top left), no text or letters. Each picture was guided by a flat diagram of the code-drawn insignia, so the shapes and counts match the rank. The contact sheet shows each one beside the code-drawn one, at 64, 48 and 24 px, on dark and light (`insignia-sheet-desktop.jpg`, and `insignia-sheet-24px-check.jpg` at true size).
- They are in the game behind a switch that is **off**. The code-drawn insignia stay the default until you OK the new ones.
- Dev Build: More > "Rank insignia, new art" turns them on (only on that device).
- At 24 px, the ranks that differ only by how many rockers they have (Staff Sergeant, Sergeant 1st Class, Master Sergeant) are hard to tell apart. That is true in both sets.

**2. XP in the game.**
- Kills and buildings give XP, using the approved formula: unit XP = value / 20 x tier x level factor; building XP = value / 30, once per level per province per game. Roads, railways and Annex City count like buildings. A missile shot down gives half its value / 20. Rebels give half XP.
- Kills are counted where they happen: battles, shelling, air strikes, dogfights, air defence, missiles, gas and radiation zones (the first 6 hours only), and convoy escorts. In a shared battle, each side gets XP by its share of the fire.
- The XP lines are grouped as the proposal says. A battle gets one line when it ends, placed right under its "Battle won in ..." line. Kills outside battles get one line per province, kind of fire and hour. A building level gets one line.
- Levels and promotions get their own lines. A promotion always gets a toast and a short brass sound, even with toasts set to "bad only". Ordinary XP toasts never push a promotion toast off the screen.
- The map no longer shows "BATTLE WON" or "FORCE LOST", and their two sounds are gone. These are now dispatch lines: "Battle won in X after N h: ..." and "Force lost in X: name."
- Computer nations get no XP. Only your seat is counted.
- The profile (total XP, rank, wins) is kept across games in the lobby's data layer (`lobby-data.js`, key `iron-meridian-profile`). The game's own XP record goes into the save file next to the game. The rules never see it, so the game plays exactly the same (golden check: same).
- Loading the same save again pays nothing twice.
- A game played with the Dev Build's cheats (free units, free research or free money) gives no more XP after that point, and says so once in the dispatches.
- **The win bonus:** +100 XP for each member of a winning coalition. **A solo win gives +300 (my proposal).** One constant each, `WIN_COALITION` and `WIN_SOLO` in `xp.js`. Why 300: a solo winner does the work of about three coalition members, and 300 is still well under half of a typical game's XP, so the bonus never matters more than how you played.
- **No gold rewards.**
- Your profile in the game (Diplomacy > your page) now has a rank card. It shows the insignia, the rank, the level, the bar to the next level, this game's XP split into kills and buildings (plus the win bonus), and your solo and coalition wins.
- The main menu and the lobby profile show the real rank, level and XP bar.

**3. Stats and Archives.**
- Profile > Stats has two new counters, **Solo wins** and **Coalition wins**. It also has a line with your rank, level and XP (kills and buildings).
- Archives shows the kind of each game as a chip: **Solo win**, **Coalition win** or **Defeat** (a game you left shows only "Left", as before). The same chip appears on the game's sheet.

**4. The XP split.** Building XP can be switched off with one constant, `XP_BUILDINGS` in `xp.js`. It is on, as approved. See the table below.

**5. The reward celebration**, on the Victory and Defeat screens, in your order:
1. Gold won: slot-machine reels spin, slow down and lock in digit by digit, then a coin burst with a coin sound.
2. XP earned: counts up while the rank bar fills. Under the number: kills, buildings and the win bonus.
3. Rank up: if the rank changes, the bar waits full at the end of the old rank. Then the new insignia stamps on with a flash, "Rank up!" and a short fanfare.
4. A gold shimmer crosses VICTORY and light confetti falls.
- Every amount is fixed by the result: the XP is this game's record, and the gold is the amount already earned. Nothing is random (only where the confetti pieces fly).
- **Defeat:** the XP and the rank bar only, in grey, with no ticks, stamp, shimmer or confetti.
- **Tap anywhere** (not on a button) to skip to the end state.
- **Battery saver** (and reduced motion): no confetti, and a short count-up of about 0.5 s instead of about 2.5 s.
- **Sound:** the game already had about 25 sounds made in code. I added four the same way, with no sound files: a coin, a small reel tick, a stamp and the promotion fanfare. They follow the sound setting like every other sound.
- **The gold reel is off.** No build shows it. In the Dev Build, More > "Victory gold reel" turns it on, with a placeholder of 1,250 gold. The switch and the placeholder exist only in the Dev Build: the public build has neither (checked by `tools/build.js` and by a test).

**6. Mobilize wording.** "2 training at once, at most 2." now reads "2 training at once." "At most N" stays only when fewer than N are training, for example "1 training at once (Army Base I opens a second line), at most 2."

## The XP split (question 4: how much of the 800 is buildings, how much is kills)

I measured 3 full 30-day games, headless (`node tools/headless.js --games 3 --days 30 --provoke 3 --xp`), seeds 12345, 13354 and 14363. The test harness starts 3 wars every 10 days. Every nation played by the computer was counted as if it were a person. The table shows the nations that were at war.

| Game (seed) | Nations at war | Kills XP (average) | Building XP (average) | Buildings' share | Best nation (kills + buildings) |
|---|---|---|---|---|---|
| 12345 | 10 | 48 | 83 | 63% | Italy 118 + 131 |
| 13354 | 12 | 68 | 96 | 59% | Mozambique 132 + 119 |
| 14363 | 10 | 60 | 94 | 61% | Yemen 103 + 98 |
| **Average** | | **59** | **91** | **about 60%** | |

What this means:
- **Buildings give about 90 XP a game.** That is about 20 building levels, 3 roads or railways and the odd Annex City. This number is solid: a person builds about as much as the computer does.
- **Kills are where a person differs.** The computer at war earns about 60 XP from kills (about 25-30 kills). The proposal's "about 800" assumed a person who fights two wars for most of the game: about 250 kills, or 550 XP.
- So for that typical person, the split is about **550 kills (70%) / 90 buildings (11%) / win bonus 100-300 (the rest)**. For a quiet builder it is the other way round, mostly buildings.
- None of the 3 games was decided within 30 days, so no win bonus was paid in them.
- If you drop building XP (`XP_BUILDINGS = false`), a typical fighter loses about a tenth of the XP, and a builder loses most of it.

## Gemini spend

- **About $1.20** (your figure; my note before the batch said about $0.95). **At most $1.75. Actual: $1.18** (the usd_est sum of my 60 log rows: 30 pictures and 30 checks, rows 3043-3102 of `assets/art-src/gen-art-log.jsonl`).
- One batch at half price. Nothing was redone.

## Insignia the check flagged (not redone; please look at the sheet)

1. **rk-11 Staff Sergeant**: the first rocker is fused to the chevrons, and it faces nearly front-on.
2. **rk-13 Sergeant 1st Class**: it has an extra, fourth rocker piece.
3. **rk-20 First Lieutenant**: the bar is tilted instead of upright.
4. **rk-24 Colonel**: there is an extra wing layer on the left.
5. **rk-29 General of the Army**: it faces front-on, not three-quarter.
6. **rk-30 Commander-in-Chief**: it has 11 leaves instead of 10.

## Checks

- **Golden check: same.** The game plays exactly as before.
- **New tests, all passing:** `.test/xp-unit.js` (30 checks: the XP table against the formula, the rank table, a kill/building/win example, old profiles, the switches) and `.test/xp-page.js` (the page: old saves and profiles still load, the XP lines, save and load with no double pay, the rank card, the Mobilize line, the celebration full, skipped, with Battery saver, with the gold reel, and on Defeat, and no Dev toggle in the public build). Both are now part of `tools/checks.sh`.
- **`tools/checks.sh`, all 28 checks:** 21 passed on the first run. Seven failed on the first run while three other check runs were going on the same machine:
  - pinpoint, controls and feel: passed on a rerun (they need frames on time).
  - patrol-loop: failed on the first rerun (a different step each time; it times the fighter's loop on screen) and passed on the second.
  - anchor: fails only on the known (G) step, as before.
  - fp-final and lobby: real failures, now fixed. fp-final: on a phone held sideways (740x360) the picture was 37% of the screen, under the 40% the check asks for; the reward panel is now tighter there (41%). lobby: the Archives check still expected "XP —"; it now expects the kind of win and the XP. And on the phone, toasts (the War Cabinet's, then the won game's XP toasts) covered the Help sheet's Main menu button; the test now clears the toasts first, as it already did in one other place. Both pass now.
- Also passing: lint, the public build check (no Dev switches in it), headless, balance, nations-balance, eco, stack duel, the old-save checks (natold, lobby-layer), fp-battle.

## What is different from the plan, and why

- **`xpdemo.js` is removed.** The real thing replaces the demo (`?xpdemo=1` no longer does anything).
- **"Force lost in X: name."** has no unit count. The rules know only the size lost in the last battle step, not the whole force.
- **Dev Build cheats stop XP** for that game (the proposal's d 6).
- **The insignia before your name in the Diplomacy list** (shown in the proposal's pictures) is not built yet. The rank shows in your profile, the main menu, the lobby profile and the end screens. It is a small follow-up if you want it.
- **The Dispatch filter chips** from the proposal are not built. The XP lines are marked by a gold edge and an "XP" tag instead.
- **Battery saver is on by default on phones**, so most phone players will see the light version (no confetti) unless they turn it off. That follows your rule; see question 3.
- **The end-screen picture is a little shorter** when the reward panel is under it, so the buttons still fit with nothing to scroll on every size we test (1440x900 down to a phone held sideways at 740x360). The picture is still the biggest part of the screen. On 360x740 with the gold reel on, it is 39% of the screen.

## Open questions (with my suggested answers)

1. **Solo win bonus: +300?** *Suggested:* yes (three coalition shares). It is one constant.
2. **Building XP:** keep it? *Suggested:* keep it. It is about 10% of a fighter's XP, and it gives builders a reason to play. The switch is ready if you drop it.
3. **Battery saver on phones** hides the confetti for most phone players. *Suggested:* keep the rule as you wrote it, since confetti is the costly part. Or show confetti on phones anyway; the light version would then follow reduced motion only.
4. **The new insignia:** OK the set, or redo the 6 flagged ones first? *Suggested:* redo the 6 flagged ones (about $0.25 at most) and look at the 24 px row again. Staff Sergeant, Sergeant 1st Class and Master Sergeant are hard to tell apart at 24 px in both sets.
5. **Gas and radiation zones** give XP only for their first 6 hours (the proposal's suggestion; otherwise a zone would keep paying for days). *Suggested:* keep.
6. **Rebels give half XP** (the proposal's suggestion). *Suggested:* keep.
7. **No daily XP cap** for now (the proposal's suggestion; add 400 a game day if farming shows up). *Suggested:* keep.
8. **No XP number in the top bar** (the proposal's suggestion: the rank lives in the profile and the end screens). *Suggested:* keep.
9. **The last rank step is 13,000 XP a level**, as approved. *Suggested:* keep, and look again after real games.
10. **The placeholder gold (1,250)** is shown only with the Dev toggle. When you set victory gold, it becomes the amount per placing, and the reel shows it the same way.

## Pictures and clips (in this folder)

| What | Desktop | Phone |
|---|---|---|
| Profile with rank and XP bar (main menu) | 01-profile-rank-xp-bar-desktop.jpg | 01-profile-rank-xp-bar-phone.jpg |
| Profile rank card in the game | 01b-profile-in-game-desktop.jpg | 01b-profile-in-game-phone.jpg |
| XP lines in the dispatches | 02-xp-lines-desktop.jpg | 02-xp-lines-phone.jpg |
| A promotion (toast and line) | 03-promotion-desktop.jpg | 03-promotion-phone.jpg |
| Victory, gold reel ON (Dev toggle): reels, XP count, rank up, shimmer and confetti, end | 04-victory-gold-1..5-desktop.jpg | 04-victory-gold-1..5-phone.jpg |
| Victory, gold reel OFF (as shipped): XP count, rank up, shimmer and confetti, end | 05-victory-1..4-desktop.jpg | 05-victory-1..4-phone.jpg |
| Defeat: XP count, end | 06-defeat-1..2-desktop.jpg | 06-defeat-1..2-phone.jpg |
| Battery saver Victory | 07-battery-saver-victory-1..2-desktop.jpg | 07-battery-saver-victory-1..2-phone.jpg |
| Stats with Solo wins and Coalition wins | 08-stats-solo-coalition-wins-desktop.jpg | 08-stats-solo-coalition-wins-phone.jpg |
| Archives with the kind of win, and one game's sheet | 09-archives-kind-of-win-desktop.jpg, 09b-archive-coalition-win-desktop.jpg | 09-…-phone.jpg, 09b-…-phone.jpg |
| Clip: Victory (rank up, gold reel on), then Defeat | clip-victory-defeat-desktop.webm | clip-victory-defeat-phone.webm |
| The 30 insignia | insignia-sheet-desktop.jpg, insignia-sheet-24px-check.jpg | |

The stills of the celebration were taken in slow motion (a test-only switch), so each moment could be caught. The clips run at real speed.
