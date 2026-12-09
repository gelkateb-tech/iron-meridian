# Gold price table, 9 December 2026

Table only. No code is changed. It waits for the owner's OK.

Owner's decision (docs/DECISIONS.md:76, ECO-18; docs/OWNER-NOTES-2026-12-09.md, 11:09): gold is worth about 1,400 gold per $1, like CoN. The old plan of about 120 is dropped. Everything that costs gold is priced the way CoN does it.

## 1. The two scales and the factor

**Old scale.** The old packs (lobby-data.js:103, docs/GOLD.md:391-398) give 101, 110, 120, 125, 130 and 140 gold per $1. The mean is 121. The $9.99 pack is exactly 120. Every other old price in docs/GOLD.md was worked out "at 120 gold a dollar". So "about 120" is right. It is not a different number.

**Factor.** F = 1400 / 120 = 11.67 (exactly 35/3). If you used the smallest pack (101) it would be 13.9. If you used the biggest (140) it would be 10.0. I use 11.67.

**New scale, from CoN.** Confirmed from the owner's own CoN shop picture (`shots/2026-12-03/con-lobby-refs/3-con-shop-gold-packs.png` on the shots branch):

| CoN pack | Price | Gold per $1 |
|---|---|---|
| 18,000 gold | $12.99 | 1,386 |
| 40,000 gold | $24.99 | 1,601 |
| 100,000 gold | price tag hidden | UNCONFIRMED |
| 225,000 gold ("Best offer") | price tag hidden | UNCONFIRMED |

So "about 1,400" is the $12.99 pack. CoN's rate is not flat. It rises with pack size. The old Steam bundles (about 2,100 to 3,800 gold per $1, with Security Council months included) are a different product. I do not use them.

**Rounding rule used for "old x F".** Nearest 5 below 1,000. Nearest 50 from 1,000 up.

## 2. How I checked CoN

- The owner's CoN pictures in the repo are the best source. I read them: shop (gold packs, Security Council, +30% deal), research, Administration, Publish.
- The web-fetch tool could not open any page (all hosts blocked in this session). So web numbers come from search-result text only. I give the URL for each. Treat them as not checked on the page.
- Nothing below is copied from CoN. Only numbers.

## 3. The table

Column "CoN": **CONFIRMED** (seen in the owner's pictures), a source URL, or **UNCONFIRMED**.
Column "New": the CoN number if confirmed. Otherwise old x F, rounded. The Note says which.

### 3.1 Speed-ups (stopwatch)

Old rule: gold = 10 x hours^0.8, nearest 5, at least 5. One tap skips up to 12 hours. Up to 24 hours a game day. The limits are in hours, so they do not change.

CoN charges by the time left on the job. I found one number only: a player paid 950 gold for a 12-hour speed-up in a 4x game (forum, Feb 2022, https://forum.conflictnations.com/index.php?thread/10823-gold-speed-up-in-4x-speed/ , from search text). A reply says the price follows the listed job time, not the game speed. The research picture (`shots/2026-11-30/owner-notes/7-con-research.png`) shows the stopwatch but no price. So CoN's curve is UNCONFIRMED. I keep our curve shape and set it so 12 hours = 950. That is gold = 130 x hours^0.8, nearest 5, at least 50.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| S1 | Speed-up, 15 min | docs/GOLD.md:305-318; docs/SHOP-SUBSCRIPTION-PROPOSAL.md:80 | 5 | UNCONFIRMED | 50 | Minimum price. Old x F is 60. |
| S2 | Speed-up, 1 h | same | 10 | UNCONFIRMED | 130 | Old x F is 115. |
| S3 | Speed-up, 2 h | same | 15 | UNCONFIRMED | 225 | Old x F is 175. |
| S4 | Speed-up, 3 h | same | 25 | UNCONFIRMED | 315 | Old x F is 290. |
| S5 | Speed-up, 4 h | same | 30 | UNCONFIRMED | 395 | Old x F is 350. |
| S6 | Speed-up, 6 h | same | 40 | UNCONFIRMED | 545 | Old x F is 465. |
| S7 | Speed-up, 8 h | same | 55 | UNCONFIRMED | 685 | Old x F is 640. |
| S8 | Speed-up, 12 h (one full tap) | same; docs/DECISIONS.md:73 (ECO-15) | 75 | UNCONFIRMED (one forum report: 950) | 950 | Anchor of the curve. Old x F is 875. |

Same curve for research, training, construction and the Mercenary Outpost's hiring queue (docs/GOLD.md:49). At faster server speeds the table needs its own version (docs/ONLINE-SERVER.md:95).

### 3.2 State Supplier (goods without the Market)

Old: gold per 1,000 goods. One order a game day. Cap per order in lots of 1,000 (oil, materials, iron 5; electronics, rare 2). Sanctions add 15% per embargo, up to 45%. That is a percent, so it does not change. Not built yet.

I found no CoN price for buying goods with gold. A CoN forum post only says it is more effective than speed-ups. No number.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| U1 | Oil, per 1,000 | docs/GOLD.md:65; docs/SHOP-SUBSCRIPTION-PROPOSAL.md:81; docs/DECISIONS.md:73 | 5 (25 for 5,000) | UNCONFIRMED | 60 (300 for 5,000) | Old x F. |
| U2 | Materials, per 1,000 | docs/GOLD.md:66 | 4 (20) | UNCONFIRMED | 45 (225) | Old x F. |
| U3 | Iron, per 1,000 | docs/GOLD.md:67 | 4 (20) | UNCONFIRMED | 45 (225) | Old x F. |
| U4 | Electronics, per 1,000 | docs/GOLD.md:68 | 7 (14 for 2,000) | UNCONFIRMED | 80 (160) | Old x F. |
| U5 | Rare materials, per 1,000 | docs/GOLD.md:69 | 10 (20 for 2,000) | UNCONFIRMED | 115 (230) | Old x F. |

### 3.3 Healing in 10% steps

Not built yet. The limits (3 taps a nation a game day, 2 a force, never in battle) are counts. They do not change.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| H1 | Healing, per $1M of unit value healed | docs/GOLD.md:88; docs/SHOP-SUBSCRIPTION-PROPOSAL.md:82; docs/DECISIONS.md:73 | 1 gold (round up to 5, min 5) | UNCONFIRMED (a 2026 guide says gold can heal the army; no price) | 12 gold (round up to 10, min 60) | Old x F, 11.67 rounded up to 12. |
| H2 | Healing, one 10% tap, typical army ($628M) | docs/GOLD.md:88 | 65 | UNCONFIRMED | 760 | $62.8M healed x 12 = 754, rounded up. One tank unit ($95M): old 10, new 120. |

### 3.4 Gold packs and deals (shop)

Old packs are in code at lobby-data.js:103-105 and mirrored in `.test/lobby-data.js:103`. Prices in dollars. The old gold counts include the bonus.

I propose we take CoN's pack sizes and prices, as the owner asked ("match CoN exactly"). The old x F number is in each Note for comparison.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| P1 | Pack 1 | lobby-data.js:103; docs/SHOP-SUBSCRIPTION-PROPOSAL.md:94 | $0.99 = 100 | $1.99 tier exists (App Store list, https://apps.apple.com/gt/app/conflict-of-nations-ww3/id1510997559 , from search text). Its gold: UNCONFIRMED | $1.99 = 2,750 | The 2,750 is my proposal at 1,386 gold per $1. Not a CoN number. Old x F is 1,150 at $0.99. |
| P2 | Pack 2 | lobby-data.js:103; SHOP...:95 | $4.99 = 550 (+10%) | $5.99 tier exists (same source). Gold: UNCONFIRMED | $5.99 = 8,300 | Same: my proposal at 1,386 per $1. Old x F is 6,400. |
| P3 | Pack 3 | lobby-data.js:103; SHOP...:96 | $9.99 = 1,200 (+20%) | **CONFIRMED** $12.99 = 18,000 (picture 3) | $12.99 = 18,000 | Old x F is 14,000. |
| P4 | Pack 4 | lobby-data.js:103; SHOP...:97 | $19.99 = 2,500 (+25%) | **CONFIRMED** $24.99 = 40,000 (picture 3) | $24.99 = 40,000 | Old x F is 29,150. |
| P5 | Pack 5 | lobby-data.js:103; SHOP...:98 | $49.99 = 6,500 (+30%) | 100,000 gold CONFIRMED. Price tag hidden: UNCONFIRMED | 100,000 at $59.99 | $59.99 is the next tier in the App Store list. Needs the owner to check the picture. Old x F is 75,850. |
| P6 | Pack 6 ("Best offer") | lobby-data.js:103; SHOP...:99 | $99.99 = 14,000 (+40%) | 225,000 gold CONFIRMED, "Best offer" CONFIRMED. Price tag hidden: UNCONFIRMED | 225,000 at $119.99 | Same: top tier in the list. Old x F is 163,350. |
| D1 | Gold deal bonus | lobby-data.js:135; SHOP...:134 | +30% on a pack (the $9.99 pack: 1,560) | **CONFIRMED** "+30%" deal pop-up (picture 2) | +30%. On the $12.99 pack: 23,400 | A percent. Same as CoN. |
| D2 | Starter offer | SHOP...:135; docs/GOLD.md:399 | $2.99 = 500 gold + 7 days War Cabinet | App Store lists a "Starter Pack" at $0.99. Gold: UNCONFIRMED | $2.99 = 5,850 gold + 7 days | Old x F. That is 1,957 gold per $1, more than any CoN pack. Owner to decide. |

CoN's pack cards show no bonus ribbons (+10%, +20%...). Only the biggest says "Best offer" (picture 3). Our ribbons (lobby-data.js:103, third number in each row) would go. Question 7.

The store limit of $100 a day per account (docs/GOLD.md:343; docs/ONLINE-SERVER.md:355) is in dollars. No change.

### 3.5 Free gold (login, daily, missions)

None of this is built. CoN: free gold exists (a help page lists victory rewards, daily ads, offers and email promotions: https://bytro.helpshift.com/hc/en/6-conflict-of-nations/faq/104-what-is-gold-currency/ , from search text). A 2026 guide says the game "often gives small amounts for logging in". No amounts anywhere. So all UNCONFIRMED.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| F1 | Login streak, days 1 to 6 | docs/GOLD.md:377; LATER.md:35 | 10, 10, 15, 15, 20, 20 | UNCONFIRMED | 115, 115, 175, 175, 235, 235 | Old x F. |
| F2 | Login streak, day 7 bonus | docs/GOLD.md:378; LATER.md:35 | 100 | UNCONFIRMED | 1,150 | Old x F. |
| F3 | Free daily gold (owner's placeholder) | docs/OWNER-NOTES-2026-12-09.md:45 (E5) | 100 a day | UNCONFIRMED | 1,150 a day | Old x F. That is about $0.82 a day free, close to one full speed-up (950). See question 4. |
| F4 | Daily mission | docs/GOLD.md:379 | 10 each, 3 a day | UNCONFIRMED | 115 each | Old x F. About 4,650 gold a week from F1, F2 and F4 together (old: about 400). |

### 3.6 Victory and end-of-game gold

Not built. In code there is only a dev placeholder.

CoN: one earlier note said CoN pays gold equal to your victory points when the game ends (docs/GOLD.md:248, from search text, never checked on a page). The help page above says victory rewards exist. No amounts. UNCONFIRMED. If that rule is true, it is far smaller than old x F: CoN's own picture shows 73 to 84 VP on days 19 to 26 (target 1,850), so about 80 gold at that point. Question 4.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| V1 | Finishing a game, base | docs/GOLD.md:381 | 100 | UNCONFIRMED | 1,150 | Old x F. |
| V2 | Finishing a game, per game day played | docs/GOLD.md:381 | 5 a day | UNCONFIRMED | 60 a day | Old x F. |
| V3 | Winning alone | docs/GOLD.md:382; LATER.md:32 | +1,000 | UNCONFIRMED | +11,650 | Old x F. About $8. |
| V4 | Winning in a coalition (each member) | docs/GOLD.md:383; LATER.md:32 | +500 | UNCONFIRMED | +5,850 | Old x F. |
| V5 | Each player level | docs/GOLD.md:384 | 50 | UNCONFIRMED | 585 | Old x F. |
| V6 | Achievements, one time each | docs/GOLD.md:385 | 25 to 250 | UNCONFIRMED | 290 to 2,900 | Old x F. |
| V7 | Dev victory reel placeholder | index.html:17398 (`rwGold`, dev only) | 1,250 | UNCONFIRMED | 14,600 | Old x F. Dev switch only. Real amount is 0 in every build (index.html:17394). |

### 3.7 Newspaper articles

Not built. The owner set these prices as placeholders (docs/OWNER-NOTES-2026-12-09.md:75, H2). CoN's Publish screen (`shots/2026-12-08/owner-refs/con-newspaper-publish.png`) shows a title of 30 characters, a text of 500 and a SEND button. It shows no price. So the CoN price is UNCONFIRMED. It may be free.

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| A1 | 1st article each day | OWNER-NOTES-2026-12-09.md:75 | free | UNCONFIRMED (no price shown) | free | Unchanged. |
| A2 | 2nd and 3rd article each day | same | 100 each | UNCONFIRMED | 1,150 each | Old x F. About $0.82 each. |
| A3 | 4th and every later article | same | 150 each | UNCONFIRMED | 1,750 each | Old x F. About $1.25 each. |

### 3.8 Anything else

| # | Item | Where | Old | CoN | New | Note |
|---|---|---|---|---|---|---|
| X1 | Satellite (first paid unit) | docs/OWNER-NOTES-2026-12-09.md:42 (E2) | no price yet | UNCONFIRMED (CoN equivalent not found) | set on the new scale when proposed | No old number, so nothing to convert. |
| X2 | Elite paid units | docs/OWNER-NOTES-2026-12-09.md:43 (E3) | no price yet | UNCONFIRMED | set on the new scale when proposed | Same. |

### 3.9 Checked: no gold price

- Intel, spies, vision: never sold for gold (docs/GOLD.md "Never sold" list). Not priced.
- Market: money and goods only. No gold.
- Mercenaries (docs/MERCENARIES.md): money, goods and manpower only. No gold.
- XP and rank rewards (docs/XP-RANKS-PROPOSAL.md): no gold. docs/OWNER-NOTES-2026-12-04.md:21 says "no gold rewards for now".
- War Cabinet ($7.99, $11.99, $23.99, $39.99; lobby-data.js CATALOGUE.sub), Command Pass and Looks: dollars or earned. Not gold.
- Old first-proposal items that are superseded and get no new price: Supply pack, 25 gold (docs/GOLD.md:284), Command Pass, 900 gold (docs/GOLD.md:285, 400). Replaced by the State Supplier and "not a gold item" (docs/DECISIONS.md:73).
- Gold-free game option (index.html:18100): no price.
- Waiting-on-gold notes only, no number: docs/STANDING-RULES.md:68, docs/HANDOFF.md:86, docs/DECISIONS.md:336 (WC-8), lobby-data.js:105 and :99.

## 4. Counts

- 39 table rows.
- 3 rows fully CONFIRMED from the owner's pictures: P3, P4, D1.
- 2 rows partly confirmed (gold amount seen, dollar price hidden): P5, P6.
- 34 rows have no confirmed CoN number: S1 to S8, U1 to U5, H1, H2, P1, P2, D2, F1 to F4, V1 to V7, A1 to A3, X1, X2.
- Only one outside number was found for any of those: 950 gold for 12 hours (S8). It is one forum report from 2022, read from search text. I still call it UNCONFIRMED.

## 5. Old saves

**Factor for gold already held:** x 35/3 (11.67), the same as the prices. Use round up, so nobody loses value. Convert once. Write a marker (for example `goldScale: 2`) when done so it never runs twice.

**What is stored today: nothing.**
- The rules never hold gold (docs/GOLD.md D17; docs/ONLINE-SERVER.md:27).
- `LOBBY.wallet()` always returns `gold:0` (lobby-data.js:291, and the mirror `.test/lobby-data.js:291`).
- The lobby record `iron-meridian-lobby` holds the War Cabinet end date and deal times, no gold. The profile `iron-meridian-profile` holds XP, no gold. Game saves (`iron-meridian-game-<id>`, `iron-meridian-slot-<n>`, `iron-meridian-save-v5`) hold no gold. The XP side record `xpg` holds XP only.
- `im-dev-goldreel` (localStorage, dev only) is an on/off switch, not an amount.
- So no player holds gold in any old save now. The conversion has nothing to convert today. It is a guard for the places below.

**Places where gold will be stored, so the apply job can convert them:**
1. The dev wallet planned in docs/GOLD.md:164 and :434 (starts at 5,000 gold, in the browser, "+1,000" button). If it is built before the apply job, 5,000 becomes 58,350 and the +1,000 button becomes +11,650.
2. The server ledger (docs/ONLINE-SERVER.md:274, section 10): bought gold and free gold, and every ledger row amount. Convert every row. Keep both amounts.
3. The lobby record, if the wallet is ever kept there (`setLobby` in lobby-data.js).
4. The fake server in `.test/lobby-screens.js:209` (`gold: 1234`) and the check at :224 (`15,234`), and the pack check at :104 (`1,200 gold` for $9.99). These tests need new numbers.
5. Per-game state: `N.spd` (hours skipped a day, planned in docs/GOLD.md:433) is hours, not gold. No conversion.

**Old-save check to add:** load a save and a lobby record made before the apply. Gold held is the same dollar value after. A second load does not convert again. Packs, speed-ups, supplier, healing, free gold, victory gold and articles all read the new numbers.

## 6. Open questions for the owner

1. **Flat 1,400 or CoN's curve?** CoN is 1,386 per $1 at $12.99 but 1,601 at $24.99 and more at the top. I used CoN's pack sizes for packs and a flat F = 11.67 for everything else. Is that right?
2. **Two pack prices are hidden** in your picture (100,000 and 225,000 gold). I used $59.99 and $119.99. Please check. The $1.99 and $5.99 packs are not in the picture at all. Please send a scrolled picture, or OK my 2,750 and 8,300.
3. **Speed-up price.** The only CoN number is 950 gold for 12 hours (one old forum post). Old x F gives 875. I used 950. Can you send a picture of CoN's speed-up confirm window, or of its price for another length?
4. **Free and victory gold.** CoN's amounts are unknown. Old x F pays about $0.82 a day free (F3) and about $8 for a solo win (V3). If CoN pays victory gold equal to VP, that is far less. Which do you want? A picture of CoN's daily reward and end-of-game gold would settle it.
5. **Articles.** CoN's Publish screen shows no price. Keep old x F (1,150 and 1,750 gold, about $0.82 and $1.25), or make them cheaper or free?
6. **Healing and supplier** have no CoN price. OK to use old x F for both?
7. **Pack bonus ribbons.** CoN shows none. Drop ours (+10% to +40%)?
8. **Starter offer.** Old x F is 5,850 gold + 7 days for $2.99. That is a better rate than any pack. OK, or lower?
9. **Old-save rounding.** Round up when converting held gold. OK? (Nothing is held today.)
10. **Order.** After your OK, one job applies all of this before any other gold feature, as you asked. The tests in `.test/lobby-screens.js` change with it.

## 7. Sources

- The owner's CoN pictures on the `shots` branch: `shots/2026-12-03/con-lobby-refs/` (1 to 4), `shots/2026-11-30/owner-notes/7-con-research.png`, `shots/2026-12-08/owner-refs/` (publish, Administration).
- App Store list of CoN gold tiers ($1.99, $5.99, $12.99, $24.99, $59.99, $119.99; a "1000 Gold $1.99" line and a "Starter Pack $0.99" line): https://apps.apple.com/gt/app/conflict-of-nations-ww3/id1510997559 (search text only). Another store page lists other amounts ("7000 Gold") that do not fit your picture, so I did not use them.
- Gold uses and sources of free gold: https://bytro.helpshift.com/hc/en/6-conflict-of-nations/faq/104-what-is-gold-currency/ (search text only).
- 950 gold for 12 hours: https://forum.conflictnations.com/index.php?thread/10823-gold-speed-up-in-4x-speed/ (search text only).
- Old scale: docs/GOLD.md, lobby-data.js, docs/SHOP-SUBSCRIPTION-PROPOSAL.md. The old plan is read from `origin/proposals-1202:docs/GOLD.md`, which matches the file now in docs/ apart from the decision header.
