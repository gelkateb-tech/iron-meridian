# Daily login rewards (Step 4 proposal f, E5, 10 December 2026)

Proposal only. No code, no Gemini pictures, nothing spent. Waiting for the owner's OK. Every gold number here is a suggestion until the owner says OK.

**The owner's words (verbatim):**

> 5. Daily login rewards, using the lobby we built: a 7-day streak with a calendar, plus free daily gold (100 a day for now, like CoN). All gold amounts are placeholders until I set gold's value. *(9 Dec, E5)*

> This unblocks gold packs, victory gold, daily gold (100 was a placeholder) and article prices ... They were all set on the old scale. *(9 Dec 11:09, after setting gold at about 1,400 a $1, like CoN)*

> f. DAILY LOGIN REWARDS (E5): what you get each day, streaks, and how it ties in with gold. *(10 Dec)*

**LATER.md (Daily rewards, lines 34-36):** "A 7-day login streak that gets better each day, with a gold bonus on day 7. Missing a day drops the streak back one step instead of resetting it. Daily missions, plus login-only flags, badges and skins that gold can't buy."

**Already sent to the owner** (docs/STORE-1210.md, decision 11): one stream, the 7-day calendar *is* the daily gold: 500, 500, 750, 750, 1,000, 1,000, then 2,500 on day 7. This proposal builds on that and keeps it a decision (decision 1).

Line numbers are at the main session's branch (claude/compassionate-cray-r5zl80, 6798988). Pictures: shots/2026-12-10/store/ (daily-*, desktop and phone).

## 1. What is built today

| Part | State | Where |
|---|---|---|
| Main menu | Banner with the gold tile and the War Cabinet tile, profile strip, five feature tiles (Stats, Ranking, Social, News, Missions), Command Pass block (greyed), game card, Find New Games | index.html `lbProfileHTML` 18297; tiles 18311 |
| Gold | **Nothing held anywhere.** `LOBBY.wallet()` always answers `gold:0` | lobby-data.js 290 |
| Lobby record | `iron-meridian-lobby`: name, first visit, tips done, deal times, War Cabinet end. Missing fields get defaults, so a new field loads on old records | lobby-data.js 197 (`lobbyRec`) |
| Missions tile | Greyed, "Needs the server" | index.html 18299 |
| Looks (flags, frames, badges) | Not made. Shop tab hidden: "Looks: coming later" | lobby-data.js 123 |
| Deal pop-up | 3 s after the menu shows, once a visit (`DEAL_VISIT`, never stored), never while a sheet, a tip or the modal is open. Closing a sheet restarts the 3 s | index.html 18135, 18471-18483; restarts at 18503, 18545, 18561, 17436 |
| Daily reward | **Nothing built.** No code, no data, no picture | |
| Server plan | The ledger already lists "free reward (login streak ...)" as a reason for a gold row; game days and timers come from the server's clock only | docs/ONLINE-SERVER.md 13.5 (line 347), 14 |

## 2. How CoN does it (from what's known)

- **No CoN login calendar was found.** Two searches found no daily login calendar and no daily gold amount for CoN.
- CoN's help page says gold comes from victory rewards, and from ads, offers and email promotions, with daily ads as a regular source. https://bytro.helpshift.com/hc/en/6-conflict-of-nations/faq/104-what-is-gold-currency/ (from search text, not checked on the page)
- A fan guide says CoN has simple daily missions (build something, produce a unit, win a battle) that pay gold and resources. https://unifi.realtypath.com/news/conflict-of-nations-ww3-guide-1761754832578 (from search text, not checked; not official)
- So "100 a day, like CoN" could not be confirmed. **One thing to note:** if CoN really gives 100 a day, that 100 is already on CoN's own scale (about 1,400 a $1, the scale you chose). Then "like CoN" means 100 a day, not 1,150. That is option A in section 3.
- A picture of CoN's daily reward (if it has one) would settle it.

## 3. What you get each day

### Three options

| | A. Your 100 a day, as written | **B. One stream (my recommendation)** | C. Old plan x 11.67, two streams |
|---|---|---|---|
| Each day | 100 | Day 1-7: **500, 500, 750, 750, 1,000, 1,000, 2,500** | 1,150 daily gold, plus streak 115, 115, 175, 175, 235, 235, day 7 1,150, plus 3 missions at 115 |
| A week | 700 | **7,000** | about 12,700 (8,050 + 2,200 + 2,415) |
| In dollars (1,400 a $1) | $0.50 | **$5.00** | $9.05 |
| A 30-day month | 3,000 | **30,000** | 54,300 |

### What each buys (prices from docs/STORE-1210.md, decisions 7-9; healing as you set it on 11 December)

| A week of free gold buys | A (700) | **B (7,000)** | C (12,700) |
|---|---|---|---|
| 12-hour speed-ups (950 each) | 0.7 | **7.4** (about one a day) | 13.4 |
| 1-hour speed-ups (130 each) | 5 | 53 | 97 |
| Heal taps on a one-unit force (800 each, 10%) | 0.9 | **8.8** | 15.9 |
| State Supplier (45-115 gold per 1,000) | 100 a day buys 2,200 materials or 870 rare a day | 1,000 a day covers the biggest daily order (at most 300 gold) | same, with more left |
| Share of the daily spending caps (about 4,600 a game day: 2 speed-ups 1,900 + 3 heals on a one-unit force 2,400 + supplier 300; bigger forces cost more a tap) | 2% | **22%** | 39% |

### What I see in each

- **A (100 a day):** close to CoN if CoN's 100 is real. Free players barely see the stopwatch work (less than a 1-hour speed-up a day). The streak would be almost flat at this size.
- **B (7,000 a week):** what docs/STORE-1210.md recommends. One clear stream, easy to read. Free players can use about one 12-hour speed-up a day. **To weigh:** a daily player gets about 30,000 gold a month, worth about $21, more than the $12.99 pack (18,000). That is generous next to the shop and could cut gold sales. If you want free gold to stay small next to the packs, halve every day (250 ... 1,250, 3,500 a week).
- **C (12,700 a week):** the old plan converted. Two streams and missions to explain; free gold covers 40% of the caps; worth more than a War Cabinet month every week.

## 4. The calendar

- Seven tiles, one per day. Each shows "DAY n", a gold picture and the amount. Day 7 is wider, in a gold frame, with a "BONUS" plate.
- Tile states: **claimed** (dim, teal tick), **today** (gold glow, "TODAY" plate), **coming** (plain).
- Pictures: the six gold pack pictures already made and never shown (`assets/art/lb-gold-1..6.webp`): one bar for 500, two bars for 750, a small stack for 1,000, the big stack for day 7. No new art, no cost.
- Under the tiles: "New day in 7h 12m" and "Day 7 then starts a new week at day 1".
- One big gold button: "CLAIM 750 GOLD", with "Goes to your gold: 3,450 → 4,200" under it.
- **Only gold for now.** Login-only flags, badges and frames (LATER.md) need Looks, which don't exist yet. When they do, a login-only badge could sit on day 7 once a month (decision 15).

## 5. Streak rules

- **The streak is a position from day 1 to day 7**: the day you claim next.
- **Claim on a day:** you get that day's gold and move one step on. After day 7 you start again at day 1.
- **Miss a day:** you go back **one step** (LATER.md). Example: you claimed days 1 to 5 Monday to Friday and skipped Saturday. On Sunday you claim day 5 again (1,000), not day 6.
- **Miss several days:** my suggestion is one step back for each day missed, never below day 1. A player away for a week starts over; one missed day costs little. (Decision 4: or one step back however long you were away.)
- Never back past day 1 into the old week, so skipping right after day 7 doesn't give day 7 again.
- **Claim window:** the whole day. No claiming two days at once, no claiming a missed day later.
- Claiming every other day keeps you on the same tile. That is fine: it still pays less than claiming daily.

## 6. What a "day" is

**Test build (local, now):** the device's own midnight. A device clock can be wound forward to claim many days at once, so this version is **for the test build only**. One guard: if the clock goes back, nothing reopens until the date passes the last claim.

**Online (with the server):** the server decides, from its own clock (docs/ONLINE-SERVER.md 14, "Clock tricks"). Two ways:

| | Player's local day (my recommendation) | One world reset for everyone |
|---|---|---|
| A day starts | At the player's midnight | At one fixed hour (for example 00:00 UTC) |
| Player sees | "Resets at midnight, your time" | A reset at an odd hour for many (00:00 UTC is 1 am in Berlin, 7 pm in New York, 8 am in Beijing) |
| Time zone | Taken from the device at sign-up, kept on the account. Can be changed at most once in 30 days, so travelling or changing it can't give extra claims | Not needed |
| Server work | A little more (one time zone per account) | Simplest |

**Claims are once per account per day on the server**, with a unique reference (for example `daily:<account>:<date>`), so a double tap or a second device can't claim twice.

## 7. Claiming, and the pop-ups

- **The streak strip on the main menu** (mockups): a slim steel bar under the feature tiles, the same width as the profile strip. It shows the gold icon (with a red dot when gold waits), "Daily reward", "Day 3 of 7 · 750 gold", seven small squares (claimed teal, today gold, day 7 bigger) and a gold **CLAIM** button. Once claimed: "Next in 7h 12m". Tapping anywhere on it opens the calendar.
- **The calendar pop-up** opens by itself on the first main-menu visit of a day when gold waits. Tap Claim to take it. Closing it with × (or Back, Esc, a tap outside) loses nothing: the strip keeps the red dot and the Claim button all day.
- **Never in a match.** If a new day starts while you are playing, the strip waits for your next visit to the menu.
- **After claiming:** the gold tile in the banner counts up with "+750" beside it, and the button turns into "CLAIMED · NEXT IN 7h 12m".

**Order with the deal pop-up (never two at once).** Today the deal shows 3 s after the menu opens, once per visit, and waits while any sheet is open; closing a sheet restarts its 3 s (index.html 18471-18483, 18545). So:
1. **New player:** the three first-visit tips first, then the calendar (day 1), then nothing more on the menu.
2. **Returning player with gold waiting:** the calendar about 1 s after the menu opens.
3. **The deal:** two ways (decision 8).
   - **One pop-up per menu visit (my recommendation):** on a visit where the calendar showed, no deal on the menu. The deal can come on a later visit, or in a match under its calm rules (unchanged). This needs one flag beside `DEAL_VISIT`.
   - **Back to back:** the deal comes 3 s after the calendar closes. This is what today's code would do by itself if the calendar is a sheet. Two pop-ups in a row on most days.

## 8. Where the gold goes

- **Into the wallet shown in the lobby** (the gold tile in the banner and the top-bar chip). The same gold the shop sells and the stopwatch, heal and supplier spend.
- **Test build:** a dev wallet in the lobby record (planned in ECO-15 and docs/STORE-1210.md section 2). The claim adds to it. A Dev Build switch turns the daily reward on, and a dev "Next day" button moves the date to test the calendar, the missed-day step and day 7.
- **The data layer** (no screen reads storage itself, docs/ONLINE-SERVER.md 16.1): two new calls.
  - `LOBBY.daily()` → `{day, gold, claimed, list (the 7 amounts), next (time to the new day), missed (days missed), enabled, why}`.
  - `LOBBY.claimDaily()` → `{ok, gold, wallet}` and the `'wallet'` event, so the gold tile redraws.
- **Online:** `GET /v1/daily` and `POST /v1/daily/claim`. The server writes a ledger row `gold_free`, reason "login streak" (already in the ledger plan, ONLINE-SERVER.md 13.5). Free gold is kept apart from bought gold (ONLINE-SERVER.md 10).
- **Public build before the server:** no gold exists in the public build (the gold test build is for test builds only). So the calendar stays in the Dev Build until the server is live (decision 16).

## 9. The War Cabinet: an extra? (pay-to-win check)

Gold buys speed-ups, healing and goods, so more free gold for payers is a small advantage in play.

| Option | Worth a week | Check |
|---|---|---|
| **Nothing extra (my recommendation)** | 0 | Free gold is the same for everyone. The War Cabinet's perk list is already decided (WC-1 to WC-11) |
| Day 7 doubled | +2,500 (about $1.79); about $7.70 a month | About the War Cabinet's own $7.99 price, paid back in gold. Too much |
| A "streak shield": one missed day a week doesn't step back | at most about 250 to 1,500 | Convenience, small gold effect. Adds a perk to the decided list |
| A calendar frame (a look) | 0 | Needs Looks first |

## 10. Daily missions

- LATER.md lists them. The Missions tile is on the menu, greyed.
- They need counting inside matches (train 2 units, win a battle, trade on the Market). That is rules-side work, and locally it can be faked; online the server must check it.
- **My recommendation: later**, with seasons and the Command Pass, and paying Command Pass points or XP, not gold. Then the calendar stays the only free daily gold (option B's numbers assume no mission gold). Option C pays them in gold now.

## 11. No-gold games, old saves, profiles

- **No-gold games:** the calendar is per account, not per game. You can still claim; the gold waits in the wallet and is spent in normal games. Nothing shows inside a no-gold game.
- **Old saves:** untouched. The rules never hold gold, so the golden run stays the same.
- **Old lobby records:** a new field `daily: {pos, last}` is added. A record without it starts at day 1, with no missed-day message the first time.
- **Gold already held:** none today (docs/STORE-1210.md decision 24); the `goldScale` guard covers any later.
- **Test gold** in the dev wallet never carries over to an online account (decision 17).

## 12. Mockups

Drawn into the real lobby page (the main menu behind is the game's own; numbers are option B). Desktop 1440 x 900 and phone 390 x 844. Each has a "MOCKUP" label.

| File | Shows |
|---|---|
| `daily-desk-menu.jpg`, `daily-phone-menu.jpg` | Main menu: the streak strip (dashed outline = new) with a red dot and CLAIM |
| `daily-desk-open.jpg`, `daily-phone-open.jpg` | The calendar pop-up, day 3 ready to claim |
| `daily-desk-claimed.jpg`, `daily-phone-claimed.jpg` | After Claim: tick on day 3, "CLAIMED · NEXT IN 7h 12m", the gold tile glowing at 4,200 with "+750" |
| `daily-desk-after.jpg`, `daily-phone-after.jpg` | Main menu after the claim: the strip says "Next in 7h 12m" |
| `daily-desk-missed.jpg`, `daily-phone-missed.jpg` | Missed one day: the amber line "today is day 5 again, not day 6", days 1-4 ticked |

Source: `daily-mock.js` (the strip and pop-up) and `dailyshot.js` (draws them into `.test/page.html`).

## 13. Build order

1. The gold prices job (docs/STORE-1210.md decision 23, step 1). The amounts here use its scale.
2. The dev wallet (part of the gold test build, step 3), so a claim has somewhere to go.
3. Then this, as one job: data calls, the strip, the pop-up, its order with the deal, the Dev Build switch and "Next day" button, page tests (claim, missed day, day 7 wrap, clock going back, no two pop-ups at once, old lobby record).

Nothing here waits on Gemini, Tripo or the server.

## 14. Decisions for the owner (my recommendation in brackets)

1. **How much gold?** A: 100 a day (700 a week). B: 500, 500, 750, 750, 1,000, 1,000, 2,500 (7,000 a week, about $5). C: old plan x 11.67, about 12,700 a week. [B, as sent in STORE-1210 decision 11; if 30,000 a month looks too generous next to the packs, B halved]
2. **One stream:** the calendar *is* the daily gold, no separate "free daily gold"? [yes]
3. **What a day is online:** the player's own midnight (time zone kept on the account, changed at most once in 30 days), or one world reset hour for all? [the player's own midnight]
4. **Several missed days:** one step back per missed day, never below day 1; or one step back however long away? [one per missed day]
5. **After day 7:** a new week at day 1? [yes]
6. **Claiming:** tap to claim; closing the pop-up keeps today's gold waiting on the strip; no claiming missed days later? [yes]
7. **When the pop-up shows:** first menu visit of the day with gold waiting; never in a match? [yes]
8. **The deal pop-up:** one pop-up per menu visit (calendar wins, the deal waits for another visit or the match), or the deal 3 s after the calendar closes? [one per visit]
9. **New player:** tips first, then the calendar with day 1? [yes]
10. **Where the streak shows:** the strip under the feature tiles (mockups), or on the Missions tile, or a third tile under the War Cabinet tile? [the strip]
11. **Its name on screen:** "Daily reward"? [yes; or name it yourself]
12. **Pictures:** reuse the six gold pack pictures (free), or new calendar pictures from Gemini (about $0.10 to $0.30)? [reuse]
13. **War Cabinet extra:** nothing, a streak shield, or day 7 doubled? [nothing]
14. **Daily missions:** later with seasons, paying Command Pass points or XP instead of gold? [later, no gold]
15. **Login-only looks** (LATER.md): later, once Looks exist; for example a monthly login-only badge on day 7? [later]
16. **Where it runs before the server:** Dev Build only (switch plus "Next day" button), public build with the server? [yes]
17. **Test gold** never carries to online accounts? [yes]
18. **No-gold games:** the calendar still runs, gold waits in the wallet? [yes]
19. **Build order:** after the prices job and the dev wallet, as one job? [yes]
20. **CoN check:** can you send a picture of CoN's daily reward, if it has one? It would settle decision 1. [only if you have one]
