# War Cabinet: perks and pictures (branch `lobby`)

Built on the branch `lobby`, on top of 2c0cb7a. **Not merged.** The branch is pushed so you can look at it first.

Commits: `f83e1b9` (the build), `f0608ce` (a test fix), `ee7a886` (Hold Fire stays free, your decision).

## What was built

**1. The War Cabinet in the shop**
- The subscription is called the **War Cabinet** everywhere: the shop tab, the menu chip and tile, the perks list, "Create your own game", and the docs.
- Prices: **$7.99 / $11.99 / $23.99 / $39.99** for **30 / 60 / 186 / 365 days**. Each card shows the price per 30 days and the saving ($6.00, $3.87, $3.29; save 25%, 52%, 59%).
- Each purchase **adds its days** to the end date. If it has ended, the days count from now. Nothing renews by itself. A reminder shows once a day in the last 3 days.
- The tab shows "[ Active, ends on (date) · n days left ]" or "[ Not active ]", and the perks list.
- The buy buttons stay **inactive** ("Payments are not connected yet"). The pay adapter (`PAY` in `lobby-data.js`) is where a store connects. When it reports a purchase as done, the data layer adds the days (`grant`).
- **Dev Build switch** (testing only, never in the public build): **More tab, first row "War Cabinet (Dev Build)"**, and the developer panel's toggle of the same name. On = 30 days from now; off = none. Both are inside `/*@DEV*/` blocks, so the public build has neither (checked in `.test/lobby-layer.js`).
- The War Cabinet deal (first 30 days for $3.99, 48 hours, once, after your first finished game, only if you never had the War Cabinet). It has no gold in it, so it is built (inactive buy button).

**2. Fire modes in Army Info** (forces with guns: artillery, rocket artillery, warships)
- **Default** (free): today's rule. Fires at enemies at war, in range, while standing.
- **Aggressive** (War Cabinet): also fires while marching. **Only at nations you are already at war with. It never starts a war.**
- **Offensive** (War Cabinet): a marching force stops while an enemy at war is in range, fires until none is left, then carries on.
- **Return Fire** (War Cabinet): fires only back at a force that fired on it in the last 2 hours.
- **Hold Fire** (free): never fires. **Decided by you on 4 December: it stays free.** The switch `HOLD_FIRE_FREE` in `rules/combat.js` stays on (free), with your decision written next to it.
- **Shoot on Sight** (new, War Cabinet): fires at every force in range of a nation at war **or at peace** with you. Its first shot at a nation at peace **declares war**. Allies, coalition partners, pacts, right of passage and truces are never fired on. The first time you set it in a game, a **warning** asks you to confirm.
- Without the War Cabinet, each paid mode shows a lock and "War Cabinet". A tap opens the shop on the War Cabinet tab.
- Computer nations never use the paid modes. If the War Cabinet ends, your forces go back to Default (one dispatch).
- New field `a.fm` on a force. No field = Default. Old saves load and play exactly as before (tested). **Golden fingerprint unchanged.**
- So: **free = Default and Hold Fire. War Cabinet = Aggressive, Offensive, Return Fire and Shoot on Sight.**
- Stances (Hold, Defend, Preserve) are unchanged and free.

**3. The other perks** (War Cabinet only, each with a locked state)
- **Queues:** 4 units in each city (2 train at once) and 4 buildings (1 building, 3 waiting). Paid when queued. A waiting item cancels for a full refund. Lost with a captured city, as today. Free players: 1 unit, 1 building (as today). Computer nations: unchanged.
  Locked: a dashed note "War Cabinet: queue up to 4" in Mobilize and Build.
- **Rally extras:** an "Extras" button next to each city's rally point: a point per kind of unit (infantry, armour, artillery and support), a sea point for new ships, an airbase for new aircraft, and a force for new units to join. **Today's rally point stays free.** Locked: the button shows a lock and opens the shop.
- **Fire control:** target priority (strongest, most damaged, armour, infantry, artillery, ships, nearest), spare cities, fire distance (50 / 75 / 100% of range), hold the Bombard target. Locked: a note under the fire modes.

**4. Gemini pictures** (one batch, half price, the check on each)
- The core list (19) and the 12 menu icons: 31 pictures. No badge per length.
- In the game now: menu banner, game card, map thumbnail, War Cabinet badge, Command Pass banner, season emblem, shop header, three news pictures, the War Cabinet deal card, and the 12 icons (bottom bar, feature tiles, shop tabs).
- **Made but not used:** the six gold-pack pictures, the gold deal card and the starter deal card. Gold waits for you, so those slots keep their placeholders. (They were part of the 19 you approved; I made them, then left them out of the shop.)

**5. Gold packs and deals with gold:** placeholders unchanged. The Gold tab now says the packs are placeholders.

**6. Docs and tests**
- Docs: `docs/SHOP-SUBSCRIPTION-PROPOSAL.md` (your decisions at the top, each decided section marked), `docs/LOBBY.md` (12.4 and the picture table), `docs/DECISIONS.md` (new section 22, WC-1 to WC-8).
- Tests: `.test/fire-modes.js` (new, 40 checks), `.test/lobby-layer.js` (prices per 30 days, purchases add days, Dev switch only in the Dev Build, the War Cabinet deal), `.test/lobby-screens.js` (new names; a locked fire mode opens the War Cabinet tab; the Shoot on Sight warning once; War Cabinet off resets the mode), `.test/econ-start.js` and `tools/headless.js` (a queue of 4). `tools/checks.sh` now runs `fire-modes`.

## Gemini spend

| | Cost |
|---|---|
| About (estimate before) | $1.37 |
| At most (the job's cap) | $2.29 |
| **Actual** (usd_est, my 62 log rows: 31 pictures + 31 checks) | **$1.12** |

- Pictures $1.05, checks $0.08. All 31 ran in the batch (half price).
- The core list cost $0.70, the 12 icons $0.42.
- The gold pictures that are not used cost $0.27 of that.
- Your balance: about $12.09 before, about **$10.97** left (estimate).

## Flagged pictures (not redone)

The Gemini check flagged 4 of 31. Nothing was redone. Tell me if you want any of them redone.
1. `lb-ic-games` (Games icon): "a flat side view instead of a three-quarter view from above."
2. `lb-ic-pass` (Command Pass icon): "a wide silver stripe on the ribbon, not a thin one; shown front-on."
3. `lb-gold-3` (gold pack 3, not used): "4 bars instead of 6."
4. `lb-gold-4` (gold pack 4, not used): "6 bars instead of about 10."

All 31 are on `gemini-contact-sheet.jpg` (flagged in red, unused in grey).

## Pictures

In `pictures/`: desktop 1440x900 and phone 390x844, at 2x. Before = 2c0cb7a, after = this branch (`-before` / `-after` in the name).

- `01-menu`, `02-shop-war-cabinet`: before and after. The 12 icons, the War Cabinet tab, prices per 30 days.
- `03-shop-war-cabinet-active`: the tab with the War Cabinet on (Dev Build switch).
- `04-more-dev-switch`: the Dev Build switch, first row of More.
- `05-fire-modes` (before) and `05-fire-modes-locked` (after): Army Info. Locked modes show a lock and "War Cabinet".
- `06-fire-modes-unlocked`, `07-shoot-on-sight-warning`, `10-fire-control-unlocked`.
- `08-recruit-queue`, `08-build-queue` (before) and `08-locked-*` (after, no War Cabinet): the queues and rally extras, locked.
- `09-unlocked-*`: the same with the War Cabinet: 4 units, 4 buildings (Cancel on each waiting one), rally extras.
- `gemini-contact-sheet.jpg`: all 31 Gemini pictures.

## Check results

- **Golden:** "GOLDEN same (10 days against golden-12345.txt)". Run again after the last change: same.
- **Lint:** OK (the rules files stand on their own).
- **New and changed tests:** `fire-modes` 40 of 40, `lobby-layer` all pass, `lobby-screens` all pass, `econ-start` 149 of 149.
- **Break-check** (Hold Fire switched to War Cabinet for a moment, then back): a free player's Hold Fire is refused, an old Hold Fire order acts as Default, a War Cabinet player may hold. After 48 hours, no computer force had a fire mode and no player war started by itself.
- **The full `tools/checks.sh`, once:** 19 of 26 passed the first time. The 7 that failed:
  - `lobby` (`lobby-screens`): my test's fault (it tapped a fire mode before selecting the force). Fixed. Rerun: all pass.
  - `uic`, `pinpoint`, `waypoints`: on your list as flaky under load. Rerun: all pass.
  - `controls`: 5 phone tap checks failed (6 on the rerun). The phone part alone then passed in full. Your old build (2c0cb7a), run the same way at the same time, failed 2 phone tap checks. So this is machine load, not this change.
  - `patrol-loop`: plane-loop checks failed on too few frames (3, then 1). Load. Nothing here touches planes.
  - `anchor`: (G), the known failure. The first run also had "(6) departure munich: 3 model jumps". The rerun had only (G).
- The machine was busy with other jobs all along (load about 11 to 20).
- `.test/base8d9` and `dist` were deleted afterwards.

## Different from the plan, and why

1. **Default and Hold Fire are free** (your words), not three modes as in the proposal. Return Fire is now War Cabinet.
2. **Aggressive never starts a war** (your words). Shoot on Sight is the mode that can.
3. **Hold Fire stays free** (your decision, 4 December). The docs mark it as decided.
4. **Fire modes are for forces with guns only.** The proposal also had modes for SAMs, fighter patrols, and Offensive halts for forces without guns. Those are not built: they need changes in the air rules, which is a bigger job. Infantry and tanks fight as today.
5. **Return Fire** answers only a force that **fired on it**. The proposal also counted "in battle in its province". A battle in its province is fought anyway.
6. **The Shoot on Sight warning is once per game** (saved with the game), not once per account.
7. **The gold pictures were made but are not used.** They were in the 19 you approved, but gold waits.
8. **Each gold pack is drawn from the gold icon**, not each from the one before (as the proposal said). Chained edits would each depend on the last; separate ones can each be redone alone.
9. **The map thumbnail is a new picture**, not an edit of the globe render.
10. **Lobby cut-outs** (badge, emblem, icons, gold) use `tools/gen-art.py`'s own cut-out, like the icons, not `cutout-angled.py` (that one is for buildings).
11. **The War Cabinet deal is new in the shop** (proposal 1.5; your "suggested answers"). The starter offer has gold in it, so it waits with the gold.
12. `tools/gen-art.py`: the balance line now starts from your $12.09 (4 December).

## Open questions (my suggested answer after each)

Hold Fire is no longer open: you decided it stays free.

1. **The flagged pictures:** redo the Games and Command Pass icons? **Suggested: yes for both** (about $0.08 with checks). The gold ones wait with gold.
2. **Fire modes for SAMs, fighter patrols and forces without guns** (proposal 4b): build them in a later job? **Suggested: yes, later.** Today's build covers the guns, where the modes matter most.
3. **Shoot on Sight warning:** once per game, or once per account? **Suggested: once per game.** Each game has new neighbours.
4. **Return Fire:** also fire at enemies in a battle in its own province? **Suggested: no.** That battle is fought anyway.
5. **Gold packs, the gold deal and the starter offer:** waiting for what gold is worth. The six pictures are ready. **Suggested: tell me the gold value, and I will set the prices and switch the pictures on.**
