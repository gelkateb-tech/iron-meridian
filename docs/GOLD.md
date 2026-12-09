# D17. Gold

## Owner's decision, 9 December: gold's real-dollar value (replaces the 120-gold scale below)

> "1. Gold value is decided: match Conflict of Nations exactly
> - Rate: about 1,400 gold per $1, like CoN. Drop the old plan of about 120.
> - Price everything that costs gold the way CoN does."

- Every gold number further down this file is on the old scale (about 120 gold per $1) and is out of date until the new prices are applied.
- Next: a price table only (docs/GOLD-PRICES-1209.md): every gold price with its old number, CoN's number and the new one, CoN prices that could not be confirmed marked. The owner OKs it first.
- Then one job applies every new price, before any other gold feature is built. Gold already held in old saves is multiplied by the same factor (about 11.7 if the old scale really is 120), and an old-save check covers it.
- Unblocked by this: gold packs, victory gold, daily gold (100 was a placeholder) and article prices (2nd and 3rd at 100, then 150).

## Owner's answer, 2 December

> "5. Gold uses (check what we already have): speed things up, buy resources without the market, and heal units in 10% steps."
> "4. Gold: a Gemini icon similar in style to the iron icon."
> "8. Resource and manpower icons (C14): make them with Gemini, if you haven't. After I pick one, match the gold icon to the new style."

**What this means.** D17 is answered. Gold now has **three uses**: speed-ups, buying goods from a state supplier without the Market, and healing units 10% at a time. This section is the plan. Where it differs from the first proposal (kept below for reference), this section wins.

- Your answer overrides one line of the first proposal: it said gold "never buys healing". **Gold now heals.**
- Everything else in the first proposal that you did not change stands as proposed: the speed-up price curve and its limits, the gold packs, the free gold, the "no-gold game" option, privacy, and the plan to build a test-build version first.
- **My reading, waiting for your OK:** you listed three uses and did not mention the rest of the first list. I read that as: the daily supply pack is replaced by the supplier (b below), and the Command Pass bought with gold and looks (cosmetics) leave gold for now. **You did not say this; questions 3 and 4 ask.** If you agree, it also overrides LATER.md's Gold line ("Buys speed-ups, resource packs, a monthly premium pass and cosmetics"), and that line is updated. See "What I suggest removing".
- Nothing is built yet. Gold still needs the multiplayer server for real purchases (LATER.md, DECISIONS JOB-11). The test-build plan below can be built now, after your OK.

### What we already have (checked on master 0a22d6b, 3 December)

**Nothing of gold is built today.**
- `grep -rni gold rules/` finds one line: a made-up player name, "Marigold77", in the test people of `rules/dealings.js`.
- `index.html` has 17 lines with "gold", all of them a colour (`--cn-gold`, the yellow accent of the VP meter, the dev panel and the capital star) or a comment about that colour.
- There is no wallet, no gold price, no speed-up, no stopwatch button and no gold icon. `assets/art` has no `res-gold` picture.

**What the build can reuse:**

| Gold use | What is already in the code | Where |
|---|---|---|
| Speed-ups | Every job already counts down in hours: a research slot (`N.research`, `N.research2`, `.h`), the first unit of a city's queue (`S.queue[p][0].h`), a construction (`S.cons[p].h`). Dev mode already finishes them through the game's own steps (`devDone`). A speed-up takes hours off the same counters. | `rules/production.js` (`prodHour`, `consHour`, `devDone`), `rules/research.js` (`researchSlotHour`) |
| Speed-ups | There is **no research rushing** today (no "rush" or "hurry" anywhere in `rules/`). The stopwatch is the first one. | |
| Supplier | The Market's base prices (oil $3.20M, materials $2.40M, iron $2.20M, electronics $4.20M, rare $6.50M per 1,000), its buy price (price x 1.1), whole 1,000 lots, and the storage cap. | `rules/economy.js` (`MKT_BASE`, `buyPrice`, `stockCap`); `rules/data.js` (`MKT_LOT`, `kFloor`) |
| Healing | Units carry their wounds in health points per unit type (`a.w[t]`). The army bar already knows when a force is fighting, cut off, in gas or healing (`healInfo`). Free healing is 25% a day in your own city, 10% in the field, 40% or more for ships at a Naval Yard, aircraft by maintenance. | `rules/combat.js` (`healPerDay`, `healInfo`, `hospitalF`), `rules/air.js` (`hazHeal`, `maintRate`) |
| Paying | `payC` and `hasC` pay and check any mix of money and goods. Gold is not one of them: the rules never hold gold (below). | `rules/data.js` |
| Membership | `N.member`, `setMember`, `queueMax` (a member queues 2 units per city) with a dev toggle. | `rules/production.js` |

### What gold buys now

#### (a) Speed-ups (stopwatch buttons)

Kept as proposed: **gold = 10 x hours^0.8**, rounded to the nearest 5, at least 5. One tap skips **at most 12 hours**: 1 h 10 gold, 4 h 30, 8 h 55, 12 h 75. One tap per job per game day, **24 hours a game day in all**. Research, training and construction. **Also the Mercenary Outpost's hiring queue** (`docs/MERCENARIES.md`, if you OK it): its first unit gets a stopwatch like the first unit of a city's queue. (Added after review: the outpost is in a countryside province, not a city, so "each city's queue" did not cover it.)

The review of the curve found no problem with the prices. It found two gaps in the first list, now closed:
- **Missiles:** a missile in a city's queue shows no stopwatch (the first proposal said gold never buys missile production, but did not say it for the queue).
- **Annex City** shows no stopwatch (as before).

#### (b) Buying goods without the Market: the State Supplier

**From whom:** a fixed state supplier outside the game's world. Not other players and not computer nations. Nothing is taken from the Market's order book.

**What:** oil, materials, iron, electronics and rare materials. **Not money and not manpower.** (Gold for money would be plain pay-to-win. Gold for manpower would make the new mercenaries a gold item.)

**Price and daily cap:**

| Good | Gold per 1,000 | Most a day | Gold for the most | Worth at base price | Market buy price today (base x 1.1) | Gold per $1M of goods | About in real money (120 gold a dollar) |
|---|---|---|---|---|---|---|---|
| Oil | 5 | 5,000 | 25 | $16.0M | $3.52M per 1,000 | 1.6 | $0.21 |
| Materials | 4 | 5,000 | 20 | $12.0M | $2.64M | 1.7 | $0.17 |
| Iron | 4 | 5,000 | 20 | $11.0M | $2.42M | 1.8 | $0.17 |
| Electronics | 7 | 2,000 | 14 | $8.4M | $4.62M | 1.7 | $0.12 |
| Rare materials | 10 | 2,000 | 20 | $13.0M | $7.15M | 1.5 | $0.17 |

- **One order a game day**, of one good, in whole 1,000 lots, up to the "most a day". The goods arrive at once. Your storage cap still applies.
- **Sanctions still count (my default, added after review):** under sanctions the supplier's gold price rises by the same share as your Market buy price: +15% per embargo, up to +45% (`rules/economy.js` `sanctionF`). Without this, in multiplayer a payer could simply buy around an embargo and blunt a diplomatic weapon. Question 7.
- The sizes are the first proposal's supply pack sizes (electronics and rare a bit smaller): about a third of the smallest nation's daily income of that good (oil 31%, materials 33%, iron 35%, electronics 43%, rare 32%; `node tools/eco-check.js`, run 3 December).
- **The gold-to-dollar rate:** packs sell 100 to 140 gold a dollar. Inside the game, gold is set at about **1.5 to 1.8 gold per $1M of goods** here, and **1 gold per $1M** for healing (c). Goods are dearer in gold than healing on purpose: goods can be sold on the Market for money, healing cannot.
- **In a no-gold game** there is no supplier.

**Why it does not wreck the Market:**
1. The goods come from outside the world. The Market's world price and order book are not touched by the purchase itself.
2. It is small. One order a day per player is at most about $16M of goods. Ten people buying every day add about $160M a day, **under 1% of the world's goods** (about $24,800M a day; D18's measure).
3. It is not a bargain. In gold it costs more per $1M than healing or speed-ups. Its value is that it works **when the Market cannot help**: a price spike in a war, or a good nobody is selling. (Under sanctions it costs more too, as on the Market: above.)
4. Turning it into money is capped: sold on the Market at once, an order brings at most about $14M (sell price is 0.9 x the price). That is the first proposal's money pack, which you did not object to.
5. The computer never uses it, so the world's trade between computer nations is unchanged.

#### (c) Healing units in 10% steps

**One tap heals a force by 10% of its full health.** Only units still alive heal; a unit already lost does not come back. If less than 10% is missing, the tap fills it up and costs only that share.

**Price:** **1 gold for every $1M of the force's units' value**, per 10%. Value = the unit's price at base Market prices (money plus goods). Rounded up to the next 5 gold, at least 5. So the price follows what the units cost, and a tank costs more to heal than a rifleman.

| Unit (one) | Value at base prices | Gold for 10% |
|---|---|---|
| Motorized Infantry | $25M | 2.5 |
| Marines, Paratroopers | $46M | 4.6 |
| Special Forces, IFV | $70M | 7 |
| Mobile Artillery | $71M | 7.1 |
| Main Battle Tank | $95M | 9.5 |
| Mobile SAM | $101M | 10.1 |
| Frigate | $129M | 12.9 |
| Attack Helicopter | $130M | 13 |
| Strike Fighter | $174M | 17.4 |
| Air Superiority Fighter | $205M | 20.5 |
| Aircraft Carrier | $337M | 33.7 |
| Stealth Bomber | $728M | 72.8 |

Example: a typical army of 4 infantry, 3 tanks, 2 artillery and 1 SAM is worth $628M, so **10% costs 65 gold** (about $0.54 in the $9.99 pack). That is the same as one day of free healing in the field, or about 10 hours in one of your cities.

**Limits:**

| Question | Answer (my default) |
|---|---|
| In battle? | **No.** The heal button is greyed while the force is fighting ("In battle"). Paying to win a battle that is going on is the strongest pay-to-win there is. |
| Cut off from supply, or in gas or radiation? | **No**, the same as free healing there. |
| How often? | At most **2 taps (20%) per force per game day**, and **3 taps a game day in all** for the nation (changed after review from 5; see "What healing is worth in money" below). Splitting a force does not give more taps, because of the nation's 3. |
| At sea? | **Yes:** ships, and troops on board, outside a battle. |
| In the air? | **Parked air wings, yes. Wings in flight, no.** |
| Moving? | **Yes**, while not in battle. |
| Missiles, buildings, the Bunker's health? | No. Units only. |
| Computer nations? | Never. |

#### What healing is worth in money (added after review)

Healing is by far the biggest thing gold buys. In money:

| | 5 taps a day (first default) | **3 taps a day (new default)** |
|---|---|---|
| Unit value restored a day, typical army of $628M (4 infantry, 3 tanks, 2 artillery, 1 SAM) | up to **$314M** | up to **$188M** |
| Gold a day | about 325 | about 195 |
| Real money a day (100 to 140 gold a dollar) | $2.30 to $3.25 | $1.40 to $1.95 |
| In days of the median nation's spare money on day 30 ($112M a day) | 2.8 days | 1.7 days |
| In days of spare money on day 60 ($64M a day, this doc's figure) | 4.9 days | 2.9 days |
| In days of the poorest nation's spare money on day 30 ($48M a day) | 6.5 days | 3.9 days |

(Spare money = net income after upkeep, from the reviewer's 30-day all-computer run, seed 2468.)

- **Against free healing:** in the field units heal 10% a day (`rules/combat.js` `healPerDay`); two taps on one force make that 30%, three times as fast. In your own city it goes from 25% to 45%.
- **One limit that helps:** damage is pooled per unit type, and a unit dies each time the pool reaches one unit's health. So a tap never restores more than the force is actually missing, and the figures above are upper bounds.
- **So I lowered the default from 5 taps a nation to 3.** Question 2 also offers a cap on the value healed a day instead (for example $150M of units a day, whatever the number of taps).

#### What I suggest removing from the first list (my reading; questions 3 and 4)

| First proposal | Now |
|---|---|
| Supply pack, 1 a day, 25 gold | **Replaced** by the State Supplier (b): the same sizes, priced per good, and no money pack |
| Command Pass, 900 gold for 30 days | **Not a gold item, if you agree (question 3).** The membership flag and its dev toggle stay. How membership is sold is decided with the server job (question 3). |
| Looks (cosmetics) | **Not a gold item now, if you agree (question 4).** Can come back later as its own proposal. |
| "Never sold: healing" | **Removed from the never-sold list.** The list now also says: no money and no manpower from the supplier. |

### What a payer can gain now, and what it costs

| Part | At the daily cap | Gain |
|---|---|---|
| Speed-ups | 24 skipped hours a day, 150 gold | +6% to +11% more output from a nation's queues (first proposal, 3.4) |
| State Supplier | one order, 14 to 25 gold | about +5% of a small nation's daily income |
| Healing | 3 taps, about 65 gold each for a typical army: about 195 gold | up to $188M of unit value a day (1.7 days of a median nation's spare money on day 30), outside battle |
| **All three** | **about 370 gold a game day = $2.60 to $3.70** | in a war, more than the first proposal's +25-40%; in peace, less (no Command Pass) |

- The Command Pass was the biggest part of the old edge (+15-25%). It is no longer bought with gold.
- **Healing at the cap is the dearest part, and the biggest edge.** At the old default of 5 taps it was 500 gold a day in all ($3.60 to $5.00) and up to $314M of units a day. Question 2 lets you go back to 5, or cap the value instead.
- Free gold (about 400 a week, first proposal 3.5) pays for about one 12-hour tap or one heal a day.

### The test-build plan (built after your OK, as its own job)

**How a test player gets gold:**
- A **dev wallet**: 5,000 gold at the start, kept in the browser (test build only; the public build shows nothing of gold).
- A **"+1,000 gold"** button and a **"No-gold game"** switch in the dev panel.

**Where it shows:**

| Place | What |
|---|---|
| Top bar | The **gold block**: the new gold icon, the amount and a green +. On the top row, left of the victory meter (first proposal, question 13). Tapping it opens a small menu: State Supplier, and (later) Shop. |
| Research slots, the first unit of each city's queue, each construction | The **stopwatch button**: a gold square with a white stopwatch and its price. Greyed, with the reason, when today's limit is used, for missiles and for Annex City. |
| Army bar and Army Info | The **heal button**: "Heal 10% · 65". Greyed with the reason: "In battle", "Cut off", "In gas", "In flight", "2 of 2 today", "3 of 3 today". |
| State Supplier sheet | One row per good: price per 1,000, the most a day, a 1-5 lot stepper, the gold total, "Today: 0 of 1 orders". Also opened from a "Buy without the Market" link at the top of the Market screen. |
| Every gold tap | A **confirm sheet** first: what it buys, gold before and after, today's use. |

**Rules** (test build first; nothing else changes):
- `rules/data.js`: `SPD_TAP = 12`, `SPD_DAY = 24`, `speedCost(h)`; `SUPPLY` (price per 1,000 and the most a day per good); `HEAL` (2 taps a force, 3 a nation, 1 gold per $1M).
- `rules/production.js`: `speedWhy` / `speedUp` (research, training, construction; never a missile or Annex City).
- `rules/economy.js`: `supplyWhy` / `supplyBuy` (with the sanctions rise from `sanctionF`).
- `rules/combat.js`: `healWhy` / `healTap` (uses `healInfo` for "in battle", "cut off" and "in gas").
- The day's counts live in `N.gd` (speed-up hours, heals per force, the supplier order), added only when first used and cleared at the day change. Old saves load unchanged.
- **The rules never hold gold.** Each function returns its price, and the page pays it from the wallet. Later the server pays it.
- **The computer never calls any of them**, so the golden fingerprint (`tools/golden-12345.txt`) and `node tools/headless.js --check` stay the same.
- DECISIONS JOB-11 gets one line: the gold test-build version is allowed before the server.

**Checks:** two 12-hour taps make 24 game hours of progress; a second tap on the same job in one game day and a third in all are refused; a missile and Annex City show no stopwatch; a heal tap adds exactly 10% and is refused in battle, cut off, in gas, in flight and past the limits; a supplier order lands within the storage cap and a second one that day is refused; old saves load; the golden fingerprint is unchanged. Screenshots of each place on desktop and phone, saved to the shots branch.

### The gold icon

- **Made with Gemini, in the style of the iron icon** (`res-iron.webp`: a realistic, glossy product render, three-quarter view from slightly above, soft light from the upper left, plain light grey background, cut out).
- **Subject:** a short stack of three thick gold coins with a plain raised globe-and-meridian pattern. Not gold bars: the iron icon is already a stack of bars, and CoN's gold is bars.
- Saved as `res-gold.webp` and `res-gold@2x.webp`, like the other resource icons.
- **Now:** batch (b) in `docs/GEMINI-BATCHES-2026-12-02.md`. **After you pick a C14 style:** batch (b2) re-makes it in that style, so the gold block matches the resource row.
- Until it exists, the test build uses a plain code-drawn coin.

### Questions on the answer (my default in brackets)

1. State Supplier: one order a game day; oil, materials and iron up to 5,000, electronics and rare up to 2,000; 5 / 4 / 4 / 7 / 10 gold per 1,000; no money and no manpower? [Yes]
2. Healing: 1 gold per $1M of the force's value per 10%; never in battle, cut off, in gas or in flight; 2 taps per force a game day, and for the nation: (a) 3 taps a day (up to about $188M of units for a typical army), (b) 5 taps (up to $314M), or (c) no tap count but a cap of $150M of units healed a day? [(a) 3]
3. Your answer named three uses. I read it as: the Command Pass is no longer bought with gold, and how membership is sold is decided with the server job (LATER.md "Premium pass"), with the dev toggle kept until then. Is that right? [Yes]
4. And looks (cosmetics) out of gold for now, with LATER.md's Gold line updated to the three uses? [Yes]
5. Build the test-build version (dev wallet, gold block, stopwatch buttons, heal button, State Supplier sheet, confirm sheet, no-gold switch) as its own job after this OK? [Yes]
6. Gold icon: a stack of three gold coins with a globe-and-meridian pattern, in the iron icon's style, then re-matched to your C14 pick? [Yes]
7. State Supplier under sanctions: its gold price rises like your Market buy price (+15% per embargo, up to +45%), so gold cannot buy around an embargo? Or a fixed price whatever the sanctions? [Rises with sanctions]

---

# First proposal (30 November 2026), kept for reference

Where it differs from "Owner's answer, 2 December" above, the answer wins.

## D17. Gold: the first proposal (nothing built, waiting for your OK on 30 November)

Owner's note 17 (2026-11-30): "Gold currency, like CoN's gold (top bar of picture 2): what it buys (speed-ups like CoN's stopwatch buttons in picture 7), how players get it, and where it shows. It ties into the launch plan's 'what players buy'."

**There is no launch plan document.** The closest thing is LATER.md: the sections Gold, Premium pass, Competitive mode, Player levels and Daily rewards. This proposal is built on those sections. DECISIONS JOB-11 says everything in LATER.md is planned only, not built now. This is a plan too: the game is not changed.

**Game length is decided together with D20.** How long a server game lasts (the server speed and the victory target) sets what a game costs a payer and what finishing should pay. That is one joint question, D20's question 1. This document gives its numbers per game day and for games of 40, 90 and 170 days, so it works with any answer.

Mockups (our dark slate style, original art, our own resource icons). They are pictures only, not the game:

| File | What it shows |
|---|---|
| `gold-topbar-phone.jpg` | Phone top bar with the gold block |
| `gold-topbar-desktop.jpg` | Desktop top bar (test build, speed buttons kept) |
| `gold-research.jpg` | Research slot cards with stopwatch buttons, plus a city's training and construction rows |
| `gold-speedup-confirm.jpg` | The "Speed up" confirm sheet |
| `gold-shop.jpg` | The Shop: gold packs, the monthly pass, supply packs |

All five are in `/tmp/claude-0/-home-user-iron-meridian/7fd07611-91e4-5b00-ba43-06c622a65904/scratchpad/d30/`. The source HTML is in `mock/` in the same folder. They show the proposed VP (183 / 1,800) and the new supply packs (1 a day, half size).

---

## 1. How Conflict of Nations does it (research)

I could not open the source pages from this session. The network blocks bytro.helpshift.com, the fandom wiki, forum.conflictnations.com, Steam, dekudeals and mobygames (the reviewer's session too). So only your pictures are certain. **Everything else comes from web-search summaries of those pages and was not checked against the pages themselves.**

| What | CoN | Where it comes from |
|---|---|---|
| The gold counter | 1,737 gold in a gold-coloured block **at the right end of the resource row**, next to "73/1850 VP" | **Certain: your pictures 2 and 3** |
| The stopwatch | A gold stopwatch button on each running research slot and on each queue | **Certain: your picture 7** |
| A sale timer and a free gift | "+30%" with a countdown, and a "FREE GIFT" button on the map | **Certain: your pictures 2 and 3** |
| What gold is | The premium currency. It speeds up recruitment (mobilization), construction and research. It is bought in the store. | From search summaries, not checked (Bytro help centre "What is gold currency", https://bytro.helpshift.com/hc/en/6-conflict-of-nations/faq/104-what-is-gold-currency/) |
| How much one tap skips | A research speed-up skips up to 12 hours at a time. | From search summaries, not checked (fan wiki Research page, https://conflictnations.fandom.com/wiki/Research) |
| What a speed-up costs | One player paid 950 gold for a 12-hour speed-up in a 4x-speed game (2022). At CoN's Steam pack rates (2,100 to 3,800 gold a dollar, below) that is about **$0.25 to $0.45**, for 12 game hours that pass in 3 real hours at 4x. No official price table found. | From search summaries, not checked; one forum post (https://forum.conflictnations.com/index.php?thread/10823-gold-speed-up-in-4x-speed/) |
| Other gold uses | +10% morale for 500 gold (a player post). One Steam player says "nearly 1,000 gold for 1 infantry unit" (sped up). | From search summaries, not checked (forum thread 8063; https://steamcommunity.com/app/784950/discussions/0/2952595757881235764) |
| Free gold at the end of a game | Every active player gets gold equal to their victory points when the game ends, whether they won or not. | From search summaries, not checked (https://conflictofnations.wiki.gg/wiki/Victory ; https://wiki.conflictnations.com/Beginner_Intro) |
| Other free gold | Ads, offers and email rewards; daily missions (unofficial blog); promo codes and giveaways. | From search summaries, not checked (help centre 104; https://www.mmobomb.com/giveaway/conflict-of-nations-free-premium-account) |
| Pack prices (Steam bundles) | Platoon Pack $29.99 = 64,000 gold + 1 month Security Council; Brigade Pack $129.99 = 360,000 gold + 6 months; Army Pack $199.99 = 760,000 gold + 12 months. About **2,100 to 3,800 gold per dollar**. | From search summaries, not checked (dated listings: dekudeals, mobygames, store.steampowered.com/app/800221) |
| App Store packs | Six tiers: $1.99 to $119.99. The page says the game is now named "Supremacy: World War 3". | From search summaries, not checked (a reseller's page) |
| Monthly premium (Security Council) | About **$5 a month** by the pack listings. Mobilization and construction queues, rally points, artillery fire control, alliance creation and shared intel. | From search summaries, not checked |
| Daily spending limits | None found. | Searched, nothing found |
| Gold-free games | "Elite Challenges": alliance games where gold is banned (rank 25 or higher). Players still call ordinary games pay-to-win; others say they beat big spenders while spending $0. | From search summaries, not checked (https://www.pocketgamer.com/conflict-of-nations-ww3/elite-challenges-return) |

**What I take from CoN:** gold mainly buys time. Every game pays some free gold. Gold-free games exist for fair play. CoN seems to have no daily limits, which is why players call it pay-to-win. We keep CoN's good parts and add the daily limits your LATER.md already asks for.

**Our gold is not CoN's gold.** CoN sells about 2,100 to 3,800 gold for a dollar; ours sells about 100 to 140. So only dollar amounts can be compared, never gold amounts.

---

## 2. What we already have (from LATER.md and the code)

- **LATER.md, Gold:** bought with real money through the App Store and Play Store, every purchase checked on the server. It buys speed-ups, resource packs, a monthly premium pass and cosmetics. Normal mode has daily purchase limits.
- **LATER.md, Premium pass:** extra training-queue slots per city, rally points, an Aggressive stance, Hold for ships.
- **LATER.md, Competitive mode:** no spending limits.
- **LATER.md, Player levels:** a winner gets bonus gold. The winning coalition gets a reward too, and there is a smaller reward just for finishing a game.
- **LATER.md, Daily rewards:** a 7-day login streak with a gold bonus on day 7. Missing a day moves the streak back one step instead of resetting it. Daily missions. Login-only flags, badges and skins that gold cannot buy.
- **In the code already:** the membership flag. Since your note of 2026-11-25 (ECON-START, v67), a player without membership trains one unit at a time per city, and a member queues 2. This is `N.member`, `setMember` and `queueMax` in `rules/production.js`, with a dev toggle and no payment system. *(Side note: DECISIONS BLD-8 still says "2 for everyone". It is out of date and needs a one-line fix in a later job.)*
- **In the code already:** dev mode can finish research, construction and training at once (`devDone`). A speed-up uses the same game steps, just limited.
- **Time scale:** our test game runs at 1x = 4 game hours per real minute (one game day = 6 real minutes). The speed buttons go 1x, 2x, 4x and 8x, and 16x, 50x and 100x in the test build. There, a speed-up is only useful for testing. Speed-ups matter in server games that run for days (LATER.md, Multiplayer).

---

## 3. The proposal

### 3.1 What gold buys

| Item | Buys | Gold | Limit in a normal game |
|---|---|---|---|
| **Speed-up: research** | Skips up to 12 hours of a running research slot | 5 to 75 by hours skipped (3.2) | One tap per job per game day; 24 hours a game day in all |
| **Speed-up: training (mobilizing)** | Skips up to 12 hours of the unit training first in a city's queue | 5 to 75 | Same |
| **Speed-up: construction** | Skips up to 12 hours of a building job (Army Base, Airbase, Naval Yard, Arms Industry, Recruiting Office, Bunker, Silo; later Local Industry from D18) | 5 to 75 | Same |
| **Supply pack** | One good, delivered at once to your nation in this game: 5K oil, 5K materials, 5K iron, 2.5K electronics, 2.5K rare materials, or $25M money | **25** | **1 pack a game day** |
| **Command Pass** (the premium pass, 30 days) | The LATER.md perks: training queue of 2 per city, rally points, Aggressive stance, Hold for ships | **900** (about $6.50 to $9) | For your account, all games |
| **Looks** | Flag frames, name colours, unit skins, banner styles. Original art only. | to be priced later | None (they do nothing in play) |

**Never sold for gold:** units, unit stats, research levels, extra research slots, land, victory points, morale, vision or intel, spies, peace or computer-nation relations, manpower, healing, missile production (nuclear and chemical above all), Annex City, moving forces faster, extra queue slots beyond the pass, XP, levels, competitive ranks, season rewards, and the login-only flags, badges and skins. **No random boxes:** every item shows exactly what you get.

**How big a supply pack is.** The first draft had packs twice this size and 2 a day. Measured against the smallest day-1 income of any nation in the 68-nation world (`node tools/eco-check.js`, run today: oil 16.3K, materials 15.3K, iron 14.1K, electronics 4.6K, rare materials 6.2K, money $214M), that was too much:

| Pack | First draft (2 a day, 50 gold) | Share of the smallest nation's day | **New default (1 a day, 25 gold)** | Share of the smallest nation's day | Value of the new pack at Market base prices |
|---|---|---|---|---|---|
| Oil | 10K | 61% | **5K** | 31% | $16M |
| Materials | 10K | 65% | **5K** | 33% | $12M |
| Iron | 10K | 71% | **5K** | 35% | $11M |
| Electronics | 5K | 109% | **2.5K** | 54% | $10.5M |
| Rare materials | 5K | 81% | **2.5K** | 40% | $16M |
| Money | $50M | 23% | **$25M** | 12% | $25M |

A pack's goods can be sold on the Market at once, so a pack is in effect money: **$10.5M to $25M for 25 gold** (about $0.21 in the $9.99 pack). The first draft's two full packs were $42M to $100M a day for 100 gold.

### 3.2 The speed-up price (gold for the hours skipped)

Formula: **gold = 10 × hours^0.8**, rounded to the nearest 5, at least 5. One tap skips **at most 12 hours**. If less than 12 hours is left, the tap finishes the job and you pay only for what is left.

| Hours skipped | Gold | Gold per hour | About (in the $9.99 pack) |
|---|---|---|---|
| 15 min | 5 | 20 | $0.04 |
| 1 h | 10 | 10 | $0.08 |
| 2 h | 15 | 7.5 | $0.12 |
| 3 h | 25 | 8.3 | $0.21 |
| 4 h | 30 | 7.5 | $0.25 |
| 6 h | 40 | 6.7 | $0.33 |
| 6 h 40 m | 45 | 6.8 | $0.37 |
| 8 h | 55 | 6.9 | $0.46 |
| 9 h 20 m | 60 | 6.4 | $0.50 |
| 12 h (one full tap) | 75 | 6.3 | $0.62 |

The price depends only on time, not on what is being sped up. A full 12-hour tap costs **$0.54 to $0.74** depending on the pack bought.

**How it plays out on real jobs, within the limits.** A job runs 24 hours a game day by itself. With at most one 12-hour tap a game day, it can make at most 36 hours of progress a day. So:

| Job | Normal time | Taps (one a game day) | Gold | Finishes |
|---|---|---|---|---|
| Motorized Infantry | 24 h | 1 | 75 | after 12 h: **12 hours sooner** |
| Main Battle Tank | 48 h | 2 | 150 | after 24 h: **1 day sooner** |
| Firepower 1 research | 48 h | 2 | 150 | after 24 h: **1 day sooner** |
| Army Base II | 72 h | 2 | 150 | after 48 h: **1 day sooner** |
| Generation 4 research | 192 h (8 days) | 6 | 450 | after 120 h: **3 days sooner** |

"Finish now" is only possible when 12 hours or less is left. The daily total of 24 hours means at most 2 full taps a game day, across all jobs.

### 3.3 Limits

| | Normal game | No-gold game (new lobby option) | Competitive (LATER.md) |
|---|---|---|---|
| Speed-ups | **At most 24 hours skipped a game day** across all jobs; at most one 12-hour tap per job per game day | None (the stopwatch buttons are hidden) | No limits (your rule) |
| Supply packs | **1 a game day** | None | No limits (your rule) |
| Command Pass perks | Members only | **Everyone gets them in this game**, so nobody has an edge | Members only |
| Looks | Yes | Yes (they do nothing in play) | Yes |
| Gold at the end of the game | Yes | Yes | Yes |
| Buying gold in the shop | Yes; I also suggest a store cap of $100 a day per account, which protects young players | Yes (just not spent in this game) | Yes |

### 3.4 How much a payer can gain (all three parts)

Take a small nation (Israel: about $188M money and $327M of goods a day at the start) whose player logs in every 8 to 12 hours, against the same player without gold.

| Part | What it gives, at the limits | About |
|---|---|---|
| **Speed-ups** | 24 skipped hours a game day: about one extra day of work on one queue. A 7-city nation has about 9 queues (7 cities plus 2 research slots); a 14-city nation about 16. | **+6% to +11%** more output from its queues |
| **Supply pack** (new default) | 1 half-size pack a day: up to $25M | **about +5%** of a small nation's daily income (the first draft's 2 full oil packs were +$64M of goods, 20% of Israel's goods, and +120% of the smallest oil income) |
| **Command Pass** | A queue of 2 instead of 1 in every city. A city with a queue of 1 stands idle from the moment a unit finishes until you log in again: on average half the time between logins. A 24-hour unit with logins every 8 hours: 24 of every 28 hours busy; every 12 hours: 24 of 30. For a player who is always online it gives nothing. | **+15% to +25%** more units for someone who logs in every 8 to 12 hours |
| **All three** | | **roughly +25% to +40% more units a game day** |

**The pass is the biggest part,** and it comes from your own rule (ECON-START, 2026-11-25: 1 unit at a time without membership). In a server game where a game day is a real day, a free player's city often waits for its owner. That is a real edge, not a win: every computer nation and every other player still defends fully, and the no-gold lobby option removes it. The first 30-day playtest of D20 should be played once with the pass and once without, to measure it.

**What it costs**, at the limits (speed-ups 150 gold + 1 pack 25 gold = **175 gold a game day**) plus a Command Pass for each 30 days. Gold is about 100 to 140 gold a dollar (the bigger the pack, the cheaper):

| Game length (D20 question 1) | Speed-ups and packs | Command Pass | **Total at the daily cap** |
|---|---|---|---|
| Per game day | 175 gold = $1.25 to $1.75 | | |
| 40 days | 7,000 gold = $50 to $69 | 2 passes = $13 to $18 | **$63 to $87** |
| 90 days | 15,750 gold = $113 to $156 | 3 passes = $19 to $27 | **$132 to $183** |
| 170 days | 29,750 gold = $213 to $295 | 6 passes = $39 to $53 | **$252 to $348** |

At 1 game day = 1 real day, a 90 to 170-day game is a 3 to 6-month game, so the most a payer can spend is about $45 to $60 a month. Nobody has to spend that: the free gold (3.5) covers about a third of the daily speed-up limit.

**Privacy:** other players are not told that you used gold (CoN does not show it either).

### 3.5 How players get gold

**Free (every player):**

| Source | Gold | Per week for a daily player |
|---|---|---|
| Login streak, days 1 to 6 | 10, 10, 15, 15, 20, 20 | 90 |
| Login streak, day 7 (the bonus in LATER.md) | 100 | 100 |
| Daily missions (3 a day, for example "train 2 units", "win a battle", "trade on the Market") | 10 each | 210 |
| **Weekly total** | | **about 400** (one 8-hour tap a day) |
| Finishing a game (still alive at the end) | **100 + 5 for each game day you played** (40 days: 300; 90 days: 550; 170 days: 950) | |
| Winning alone | +1,000 | |
| Winning in a coalition | +500 each member | |
| Each player level | 50 | |
| Achievements (one time each) | 25 to 250 | |

CoN pays your victory points as gold. I suggest fixed amounts instead, so the VP numbers of D20 can be set freely without changing what a game pays. The finishing reward grows with the game's length, so months of play are not paid with the same 100 gold as a short game.

**Bought (suggested prices; the stores set the local price per country):**

| Pack | Gold | Bonus | Gold per dollar |
|---|---|---|---|
| $0.99 | 100 | | 101 |
| $4.99 | 550 | +10% | 110 |
| $9.99 | 1,200 | +20% | 120 |
| $19.99 | 2,500 | +25% | 125 |
| $49.99 | 6,500 | +30% | 130 |
| $99.99 | 14,000 | +40% | 140 |
| Starter offer (once per account) $2.99 | 500 + 7 days of Command Pass | | |
| **Command Pass** | 900 gold for 30 days: $7.49 in the $9.99 pack, $8.16 at $4.99, $8.91 at $0.99, $6.43 at $99.99, so **about $6.50 to $9** | | |

CoN's pass is about $5 a month by the pack listings (search summaries). Ours is a little dearer. A full 12-hour tap costs $0.54 to $0.74. A free daily player can afford about a third of the daily speed-up limit, so free players see the stopwatch working too.

### 3.6 Where it shows (see the mockups)

1. **Top bar, the gold block** (`gold-topbar-phone.jpg`, `gold-topbar-desktop.jpg`). A gold-coloured block with our own coin icon (a gold coin with a meridian globe, not CoN's gold bars), the amount and a green +. **This is a deliberate change from CoN**, which puts gold at the right end of the resource row (your pictures 2 and 3). I put it on the top row, just left of the victory meter, because in server games it can take the place of the speed buttons (a server game cannot be sped up), and the resource row stays as it is. In the test build it sits between the speed buttons and the victory meter. Tapping it opens the Shop. Gold is not a resource: it never appears in the Market, in deals, in gifts or in territory sales. (Question 13 offers CoN's place instead.)
2. **Stopwatch buttons** (`gold-research.jpg`). A gold square with a white stopwatch and the price under it, on:
   - each running research slot card (beside the time left, as in CoN's picture 7);
   - the first unit in each city's training queue (city sheet and Cities tab);
   - each construction job (city sheet and Cities tab).

   Annex City, missiles and healing show no button. The button is greyed out when today's limit is used up, and its label says why.
3. **The confirm sheet** (`gold-speedup-confirm.jpg`). Every tap asks first. It shows the job, the time left, the time left after the speed-up, your gold before and after, and "Speed-ups today: 0 of 24 hours". There is one gold button ("Skip 12 hours · 75"). "Finish now" is offered only when 12 hours or less is left.
4. **The Shop** (`gold-shop.jpg`). Opened from the gold block or from More. Four tabs: Gold (the 6 packs), Premium (the Command Pass), Supplies (the 6 supply packs, inside a game only, "1 a day"), Looks. A footer says purchases are checked on our server, there are no random boxes, and what is never sold.
5. **Daily reward pop-up** at the first login of the day (the streak, today's gold) and a small Missions list in More. These belong to the Daily rewards job and are only listed here.

### 3.7 What the computer nations do

- They never have gold, never speed anything up, never buy supply packs and never buy the pass. They keep their own training queue of 2 (`QUEUE_MAX`), as today.
- Their difficulty does not depend on anyone's gold, and they do not react to gold spending (they cannot see it).
- So every all-computer test (golden fingerprint, headless check, nations balance) is unchanged.

### 3.8 What needs a server, and what can be built now

**Needs the multiplayer server (later, with LATER.md Multiplayer):**
- **Purchases:** App Store and Google Play in-app purchases. The server checks every receipt with Apple and Google and handles refund notices (a refund takes the gold back; a balance below zero blocks spending).
- **The wallet:** gold is kept per account on the server, with a log of every gain and every spend. The phone or browser is never trusted with the balance.
- **Spending:** the server runs the rules, checks the balance, the mode and the daily limits, and only then applies the speed-up. Each request has an ID, so a double tap never charges twice.
- **Free gold:** login streaks, missions, end-of-game rewards and levels are granted by the server on the server's clock.
- **Store and legal:** local prices from the stores, a daily cap per account, a terms page, and handling for young players.

**Can be built now as a dev-mode stub (test build only; the public build shows nothing):**
- **Rules** (new names, nothing else changes): `SPD_TAP = 12`, `SPD_DAY = 24` and `speedCost(hours)` in `rules/data.js`; `speedWhy(n, kind, ref)` and `speedUp(n, kind, ref)` in `rules/production.js`. `speedUp` takes hours off a research slot (`N.research`, `N.research2`), the first unit of a city queue (`S.queue[p][0]`) or a construction job (`S.cons[p]`, never `annex`), finishing through the game's own steps as `devDone` does. It counts the day's hours in `N.spd`, which is added only when first used, so old saves load and the save format does not change. The rules never hold the gold: `speedUp` returns the price and the host pays it. No computer nation calls it, so the golden fingerprint and `headless --check` stay the same.
- **Page:** a dev wallet (starts at 5,000 gold, "+1,000 gold" in the dev panel, kept in the browser), the gold block, the stopwatch buttons, the confirm sheet, the Shop. In the stub, Shop gold buttons add gold for free with the label "Dev: no payment", and the Command Pass button flips the existing membership toggle. A "No-gold game" toggle in the dev panel hides all of it, to test fair mode.
- **Checks:** a small test that skipping 12 hours twice equals 24 game hours of progress, the limits refuse a second tap on the same job in one game day and a third tap in all, old saves load, and the golden fingerprint does not change.

---

## 4. How this fits with D18 and D20

- **Game length (D20).** The cost of a game for a payer, and the finishing reward, depend on how long a game lasts. D20 expects a strong player to need about 60 to 170 game days, set by your first playtest. At 1 game day = 1 real day that is 2 to 6 months. That is why the server speed is asked in D20's question 1, not here.
- **Incomes (D18).** Local Industry is an ordinary building, so a construction speed-up covers it. It adds about 2 to 11% of a nation's goods by day 30 to 60; together with a payer's edge (3.4), both make conquest a little faster, which D20's pace check measures.
- **Sources.** None of the three proposals could open a CoN page. Every CoN number not in your pictures is marked "from search summaries, not checked".

---

## 5. Questions (my default in brackets)

1. Use the price curve gold = 10 × hours^0.8, with 75 gold for 12 hours? (Yes.)
2. Cap one tap at 12 hours, one tap per job per game day, 24 hours a day in total, in normal games? (Yes.)
3. Supply packs: 1 a game day, half the first draft's size (5K oil, materials or iron; 2.5K electronics or rare materials; $25M), 25 gold each? Or the first draft: 2 a day, double size, 50 gold? (1 a day, half size: about 5% of a small nation's income, a top-up.)
4. Gold pack prices $0.99 to $99.99, from 100 to 14,000 gold? (Yes, as in the table.)
5. Command Pass for 900 gold for 30 days (about $6.50 to $9), or also as a store subscription? (Gold only at launch; decide on a subscription later.)
6. The name of the pass: "Command Pass", or keep "Premium pass"? (Command Pass.)
7. The pass's queue of 2 is the biggest part of a payer's edge (+15% to +25% units for someone who logs in every 8 to 12 hours). Keep your ECON-START rule as it is, or give every player a queue of 2 and keep the pass for the other perks? (Keep your rule, and measure it in D20's playtest: once with the pass, once without.)
8. End-of-game gold: fixed amounts (finishing 100 + 5 per game day played, solo win +1,000, coalition win +500 each) instead of CoN's "gold = your VP"? (Fixed amounts, so D20 can set VP freely.)
9. Free gold from login streak and missions, about 400 a week? (Yes.)
10. Rewarded video ads for gold, like CoN? (No ads at launch.)
11. Add a "No-gold game" lobby option for normal games, like CoN's gold-free Elite Challenges, where everyone gets the pass perks? (Yes.)
12. Competitive mode: LATER.md says "no spending limits". Ranks bought with gold may feel unfair. Keep it, or make competitive a no-gold mode? (Keep your rule for now, and ask again when competitive mode is built.)
13. Gold block placement: top row, left of the victory meter, in place of the speed buttons in server games (a deliberate change from CoN)? Or CoN's place, at the right end of the resource row? (Top row: the resource row stays as it is.)
14. A store cap of $100 a day per account, to protect young players? (Yes.)
15. Is anyone told when you use gold? (No, private, as in CoN.)
16. Server game speed and game length: asked together with the victory target in **D20's question 1**. (My default there: 1 game day = 1 real day, and your 30-day playtest sets the target.)
17. Web players (in a browser, not the app): can they buy gold? (They can earn and spend gold, but buy only in the App Store and Google Play apps at launch, as LATER.md says.)
18. Build the dev-mode stub now (rules functions, dev wallet, gold block, stopwatch buttons, confirm sheet, Shop with free dev gold, no-gold toggle) before the server exists? (Yes, as its own job after your OK. DECISIONS JOB-11 then needs a line saying the stub is allowed.)

---

## Review (3 December 2026)

An independent balance review checked every supplier number against the Market's base prices (all right: 1.5 to 1.8 gold per $1M) and found nothing missing from your three uses. What changed after it:

- **Healing in money:** a new table. At 5 taps a nation it restored up to $314M of units a day for about $2.30 to $3.25, worth 3 to 5 days of a nation's spare money every game day. **The default is now 3 taps** (up to $188M); question 2 also offers 5, or a daily value cap.
- **The Command Pass and looks** are no longer written as removed. They are my reading of your answer, waiting for your OK (questions 3 and 4), and LATER.md's Gold line is named as the line that would change.
- **Sanctions:** the State Supplier's price now rises under sanctions like the Market's, so a payer cannot blunt an embargo (question 7). Its effect on the Market itself stays small: ten payers buying every day add at most about $160M a day, under 1% of the world's goods.
- **Stopwatch:** the Mercenary Outpost's hiring queue is now covered.
- Manpower stays out of the supplier: otherwise gold would buy mercenaries.
