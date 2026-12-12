**XP and ranks, with the reward celebration: built, not merged.** Branch xp-build (from the lobby branch, with the Victory and Defeat screens merged in). Attached: the 30 insignia sheet, a Victory with a rank up (phone), and the short clip. All 40 pictures and both clips are on shots/2026-12-04/xp-build.

**What's built:**
- **The 30 Gemini insignia** in the glossy icon style, each next to today's code-drawn one at 64, 48 and 24 px.
  - They're behind a switch that's **off**: the code-drawn ones stay until you OK them.
  - In the Dev Build you can turn them on: More > "Rank insignia, new art".
  - The check flagged 6: Staff Sergeant, Sergeant 1st Class, First Lieutenant, Colonel, General of the Army and Commander-in-Chief (wrong counts or a front-on view). Not redone.
  - At 24 px, Staff Sergeant, Sergeant 1st Class and Master Sergeant are hard to tell apart, in both sets.
- **XP exactly as approved:** kills from every kind of fire, and building levels once per province per game.
  - Your XP lines are grouped in the dispatches with a gold "XP" tag.
  - Levels and promotions get their own lines, with a toast and a short brass sound for a promotion.
  - "BATTLE WON" and "FORCE LOST" are off the map and are now dispatch lines.
  - Computer nations get no XP.
  - Your profile (XP, rank, wins) is kept across games. The rules never see it, so the game plays exactly the same (golden same).
  - Dev Build cheats stop XP for that game.
- **Win bonus:** +100 for each member of a winning coalition. **A solo win: +300 (my proposal)**, because a solo winner does the work of about three members.
- **No gold rewards.**
- **Stats:** Solo wins and Coalition wins counters. **Archives:** each game shows Solo win, Coalition win or Defeat.
- **The reward celebration, in your order:**
  1. **Gold:** the reels spin, slow and lock digit by digit, then a coin burst with a coin sound.
  2. **XP:** counts up while the rank bar fills, with kills, buildings and the win bonus under it.
  3. **Rank up:** the new insignia stamps on with a flash, "Rank up!" and a short fanfare.
  4. **VICTORY:** a gold shimmer across it and light confetti.
  - **Defeat:** the XP and the rank bar only, in grey, quiet.
  - Tap anywhere to skip.
  - **Battery saver:** no confetti, and a 0.5 s count-up.
  - Four new sounds made in code (coin, reel tick, stamp, fanfare), following the sound setting. The game already had about 25.
  - Amounts are never random.
  - **The gold reel is off** in every build. In the Dev Build, More > "Victory gold reel" shows it with a placeholder of 1,250 gold. The public build has neither the switch nor the placeholder.
- Mobilize now reads "2 training at once." (the repeated "at most 2" is gone).

**Where the ~800 XP comes from** (3 full 30-day games):
- **Buildings give about 90 XP a game** for everyone (about 20 building levels).
- **The computer at war earned about 60 XP from kills.** A person fighting two wars most of the game gets about 550.
- So for a typical fighter it's about **70% kills, 11% buildings**, and the rest the win bonus. For a quiet builder it's mostly buildings.
- Dropping building XP is one switch.

**Gemini:** about $1.20, at most $1.75, actual **$1.18**. My estimate of your balance is now about $8.70, with buildings step 2 (at most $1.95) still to spend: about $6.75 after it, above the $5 floor.

**Checks:**
- Golden same, and the two new XP tests pass.
- Full checks: 21 of 28 passed first time.
  - pinpoint, controls, feel and patrol-loop passed on reruns.
  - anchor is the known item.
  - Two real failures were fixed: the end-screen picture on a sideways phone, and the lobby test.

**One thing I noticed in the pictures:** a small blue square outline sits in the top-left corner of the Victory screen on both desktop and phone. It looks like a stray focus ring. I'll fix it before the merge.

**Your answers needed** (my suggestion after each):
1. Solo win bonus +300? *(yes)*
2. Keep building XP? *(yes, it's about a tenth of a fighter's XP and gives builders a reason)*
3. On phones the battery saver is on by default, so most phone players won't see confetti. Keep your rule, or show confetti on phones anyway? *(keep the rule)*
4. **The new insignia:** OK the set, or first redo the 6 flagged ones (at most $0.25) and make the three similar sergeant ranks easier to tell apart at small size? *(redo the 6, then OK)*
5. Gas and radiation zones give XP only for their first 6 hours, rebels give half XP, no daily cap, and no XP in the top bar (all as the proposal suggested). Keep? *(yes)*
6. The insignia before your name in the Diplomacy list, and filter chips in the dispatches: build them as a small follow-up? *(yes, later)*
7. **Merge order:** the lobby first (after its quiet-machine test rerun), then xp-build, then replays? *(yes)*
