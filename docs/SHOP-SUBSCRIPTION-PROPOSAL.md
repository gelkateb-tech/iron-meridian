# Shop, deals and the subscription: proposal (2026-12-04), with the owner's decisions

## The owner's decisions (4 December 2026, 07:07) and what was built

The owner's words, word for word:
> - Subscription name: War Cabinet.
> - Prices: $7.99 / $11.99 / $23.99 / $39.99 for 30 / 60 / 186 / 365 days, one-off purchases that add days (your suggestion).
> - Fire modes: only Default is free. Every other mode needs War Cabinet.
> - Aggressive works like CoN's: it only attacks nations I'm already at war with, and never starts a war.
> - New mode "Shoot on Sight" (War Cabinet only): fires on anyone in range, even if that starts a war, with a one-time warning when I set it.
> - If a mode is free in the game today (like holding fire), tell me before you put it behind War Cabinet.
> - Gemini pictures: yes to the core list (19, about $0.85, at most $1.45) and the 12 menu icons (about $0.52, at most $0.84). No badge per length.
> - Gold packs, and the deals that include gold: wait. I'm still working out what gold is worth in real dollars. Keep the placeholders.
> - Every other open question: go with your suggested answers.

What that changes in this proposal (marked **DECIDED** below; the owner's words win where they differ from it):
- **Name:** War Cabinet (question 12). **Prices:** the 80% prices, one-off, each purchase adds its days (questions 10, 11).
- **Fire modes (4b changed):** six modes. **Default** free. **Aggressive** (War Cabinet) fires only at nations already at war, also while marching, and **never starts a war**. **Offensive** and **Return Fire** (War Cabinet; Return Fire was free in this proposal). **Shoot on Sight** (new, War Cabinet): fires at every force in range of a nation at war or at peace (no treaty); its first shot at a nation at peace declares war; a one-time warning when it is first set in a game. **Hold Fire stays free** (DECIDED, owner, 4 December: "HOLD FIRE stays free. Free: Default and Hold fire. Everything else (Aggressive, Offensive, Return Fire, Shoot on Sight) is War Cabinet. The stances (Hold, Defend, Preserve) stay free."). The constant `HOLD_FIRE_FREE` in `rules/combat.js` stays `true`.
- **Queues (4a), rally extras (4c), fire control (4d):** as proposed (questions 13, 14, 15: lost with a captured city; today's rally point stays free; free players keep 1).
- **Gold packs, the gold bonus deal and the starter offer (it has gold in it): wait.** Their prices and pictures stay placeholders in the shop. The War Cabinet deal (first 30 days for $3.99) has no gold and is built (inactive buy button).
- **Pictures (5):** the core list and the 12 menu icons; no badge per length (B2: no).

## The owner's answers of 4 December 2026, 22:51 (the War Cabinet build's open questions)

The owner's words, word for word: "Question 3: later. Question 4: once per game. Question 5: no." The questions they answer were:
> 3. Fire modes for anti-air, fighter patrols and forces without guns: build them in a later job? (yes, later)
> 4. The Shoot on Sight warning: once per game or once per account? (once per game)
> 5. Return Fire: also fire at enemies in a battle in its own province? (no, that battle is fought anyway)

So (no code change; docs/DECISIONS.md WC-9 to WC-11):
- **Fire modes for SAMs and anti-air, fighter patrols, and the Offensive halt for forces without guns (4b, "In the air", "SAMs and anti-air" and the Offensive row's "forces without guns"): LATER, a separate job.** Today fire modes are for forces with guns only (artillery, rocket artillery, warships); infantry, tanks, anti-air and air wings fight as before.
- **The Shoot on Sight warning: once per game** (saved with the game), as built.
- **Return Fire: only back at a force that fired on it** in the last 2 hours, as built. Not at enemies in a battle in its own province: that battle is fought anyway.

Built on branch `lobby` (docs/LOBBY.md 13 has the details): the War Cabinet tab with the four lengths, the price per 30 days and the saving, the perks list; the six fire modes and fire control in Army Info; queues of 4 units (2 training at once) and 4 buildings; rally extras; the War Cabinet deal; the 3-day reminder; a Dev Build only switch (More tab, and the developer panel) to turn the War Cabinet on and off for testing. The buy buttons stay inactive: the pay adapter (`PAY` in `lobby-data.js`) is where a store connects; a purchase it reports as done is granted by `grant()` (adds the days).

---


The owner's brief (2026-12-03, 22:00, with the 22:28 correction) asks for a shop like Conflict of Nations' (tabs Gold, Subscription, Command Pass, Looks), deal pop-ups, and a subscription like CoN's Security Council. Its words for the subscription: **"proposal first, then build after my OK."**

**This document is that proposal. Nothing here changes the game's rules.**
- The shop screens (Gold tab, Subscription tab with its "?" text, deal card) are built on branch `lobby`, but every buy button is greyed out with "Payments are not connected yet". Nothing charges and nothing calls out.
- The subscription perks (queues, fire modes, rally point extras, artillery fire control, own games, clans, more matches, own chat) are **not built**. They wait for the owner's OK.
- No Gemini picture was made. Section 5 is the list, with count and cost, for the owner's go.
- Every price below is a suggestion for the owner's OK, except what gold buys, which the owner already decided.

Sources read: `docs/GOLD.md` on branch proposals-1202 (D17, with the owner's answer of 2 December and the review of 3 December), `docs/OWNER-NOTES-2026-12-02.md` (owner answers of 3 December), `LATER.md` (Gold, Premium pass), `docs/DECISIONS.md`, `rules/production.js`, `rules/combat.js`, `rules/tick.js`, `rules/movement.js`, `rules/diplomacy.js`, `rules/data.js`, `assets/art-src/gen-art-log.jsonl`, and CoN's shop pictures 3, 4 and 5 (layout only; they are not in the repo).

---

## Summary for the owner

| # | Topic | Suggested answer |
|---|---|---|
| 1 | What gold buys | **Already decided** (C5 and D17): speed-ups, goods from the State Supplier without the Market (one order a game day), healing in 10% steps (3 taps a nation a game day). Not the Command Pass, not looks. Used word for word. |
| 1 | Gold packs | The 6 packs already in GOLD.md: $0.99 to $99.99, 100 to 14,000 gold. "Best offer" on $99.99 (140 gold a dollar, the best rate). |
| 1 | Command Pass and Looks tabs | Real money or earned, never gold. Both marked "later" in the shop. |
| 2 | Subscription prices | 30 days $7.99, 60 days $11.99, 186 days $23.99, 365 days $39.99. That is 80% of CoN's price, with CoN's own discount steps. One-off purchases that add time, not auto-renewing, at launch. |
| 3 | Name | **War Cabinet** (my pick), General Staff, or Iron Circle. |
| 4 | Perks | Queues of 4 units and 4 buildings a city; 5 fire modes (3 free, 2 for subscribers); rally point extras; artillery target priority; own games, clans, more matches, own chat (server needed). Computer nations never get them. |
| 5 | Pictures | 19 Gemini pictures: about $0.85, at most $1.45. With the optional 12 menu icons and 3 badge variants: about $1.50, at most $2.50. It fits in the $7.15 above the $5 floor. |
| 6 | Open questions | 18, each with a suggested answer (section 7). |

---

## 1. Gold

### 1.1 What gold buys (decided; not reopened)

The owner's words:
- 2 December: "Gold uses (check what we already have): speed things up, buy resources without the market, and heal units in 10% steps."
- 3 December: "Gold healing: 3 taps a nation a day." and "Command Pass and looks not bought with gold: right."
- 3 December, 22:28: "I already decided what gold buys in a match ... The Command Pass and looks are not bought with gold. Use those in the shop proposal; no need for new options."

So gold buys exactly these three things, with the numbers of `docs/GOLD.md` (accepted as proposed):

| Use | How it works | Price | Limit |
|---|---|---|---|
| **Speed-ups** (stopwatch) | Skips hours of research, unit training (the first unit in a city's queue), construction, and the Mercenary Outpost's hiring queue | gold = 10 x hours^0.8, rounded to 5: 1 h 10 gold, 4 h 30, 8 h 55, 12 h 75 | One tap skips at most 12 hours; one tap per job a game day; 24 hours a game day in all. Never missiles or Annex City. |
| **State Supplier** (goods without the Market) | Oil, materials, iron, electronics or rare materials, from a supplier outside the world | 5 / 4 / 4 / 7 / 10 gold per 1,000 | **One order a game day**, one good, up to 5,000 (oil, materials, iron) or 2,000 (electronics, rare). Price rises with sanctions like the Market's. No money, no manpower. |
| **Healing** | One tap heals a force by 10% of its full health | 1 gold for every $1M of the force's value (a typical army of $628M: 65 gold) | **3 taps a nation a game day**, at most 2 per force. Never in battle, cut off, in gas or in flight. |

At the daily caps, a player can spend about **370 gold a game day** (speed-ups 150, supplier about 20, healing about 195).

**Not bought with gold:** the Command Pass, looks, the subscription, units, research, land, victory points, XP or ranks. No random boxes.

### 1.2 The gold packs (as proposed in GOLD.md; the owner did not object)

> **WAITING (owner, 4 December):** gold packs and deals with gold wait until the owner has worked out what gold is worth. Placeholders stay.

| Pack | Price (USD) | Gold | Bonus | Gold per dollar | What it buys (examples) | Lasts at the daily cap | Picture |
|---|---|---|---|---|---|---|---|
| 1 | $0.99 | 100 | | 101 | 1 full 12-hour speed-up, or 5 supplier orders | under a game day | **One bar**, lying at a slight angle |
| 2 | $4.99 | 550 | +10% | 110 | 7 full speed-ups, or 8 heals of a typical army | 1.5 game days | **Two bars**, one leaning on the other |
| 3 | $9.99 | 1,200 | +20% | 120 | 16 full speed-ups, or 18 heals | 3 game days | **A small stack**: our gold icon's 2x2 stack, two layers |
| 4 | $19.99 | 2,500 | +25% | 125 | 33 full speed-ups, or 38 heals | 7 game days | **A big stack**: a stepped pyramid of bars |
| 5 | $49.99 | 6,500 | +30% | 130 | 86 full speed-ups, or 100 heals | 18 game days | **A crate**: an open steel ammunition crate full of bars |
| 6 | $99.99 | 14,000 | +40% | 140 | 186 full speed-ups, or 215 heals | 38 game days | **Two crates**, overflowing, a few bars on the ground. **"Best offer"** |

- "A typical army" is GOLD.md's: 4 infantry, 3 tanks, 2 artillery, 1 SAM ($628M, 65 gold a 10% tap).
- **"Best offer" goes on the $99.99 pack** because it gives the most gold per dollar (140, against 101 for the smallest). That is the label's honest meaning. (CoN also puts it on its biggest pack.)
- **The pictures grow with the amount** (one bar, two bars, small stack, big stack, crate, two crates), like CoN's picture 3. They are drawn in the style of our gold icon (`res-gold-x.g2`, the Style 2 2x2 stack of bars, DECISIONS ART-10), so the shop and the top bar's gold block look like one family.
- **Each card shows:** the gold amount in big gold digits, the picture, a price tag (our own shape, not CoN's red tag), and the bonus as a small ribbon ("+20%"). A tap selects the card; the pay bar at the bottom says "Pay $9.99" (greyed until payments are connected).
- **The stores set local prices.** Apple and Google turn the USD tier into each country's price; Stripe can do the same with set prices per currency.
- **Store cap (GOLD.md question 14):** $100 a day per account, to protect young players. It still stands as proposed.

**One pack from GOLD.md changes (marked new):** the **starter offer** was "$2.99 = 500 gold + 7 days of Command Pass". The Command Pass is no longer a gold item and now names the season pass (see 1.4), so I suggest **$2.99 = 500 gold + 7 days of the subscription**, once per account, as a deal card (1.5). Question 4.

### 1.3 The shop's "?" text for gold (draft)

> **What gold buys in a game**
> - **Speed-ups:** finish research, training and construction sooner. One tap skips up to 12 hours; up to 24 hours a game day.
> - **The State Supplier:** buy oil, materials, iron, electronics or rare materials without the Market. One order a game day.
> - **Healing:** heal a force by 10% a tap, outside battle. 3 taps a game day.
>
> Gold never buys units, research, land, victory points, the Command Pass or looks. Other players are not told when you use gold. No random boxes: you always see what you get.

### 1.4 The Command Pass and Looks tabs (real money or earned; never gold)

A naming note first. In GOLD.md, "Command Pass" was the name proposed for the **monthly membership** (the queue perk). The owner's new brief uses "Command Pass" for the **season pass** (CoN's "Battle Pass" slot in the bottom bar, and the season bar on the main menu), and asks for a separate subscription. I follow the new brief: **Command Pass = the season pass; the subscription = the membership.** The code's `N.member` flag (`rules/production.js` `isMember`, `setMember`) then means "has the subscription". Question 6.

| Tab | How it is sold | Price | Now |
|---|---|---|---|
| **Command Pass** (season pass) | Real money, per season (LATER.md: seasons of about 2 months). A free track for everyone, a paid track with more rewards. Rewards come from playing (season points), never from paying alone. | Suggested **$9.99 a season** (new). What the tracks give (flags, frames, badges, XP boosts?) is its own proposal. | **"Later"**: the tab shows the Command Pass art, "Coming with seasons", and nothing to buy. The main menu's season bar is greyed. |
| **Looks** (cosmetics) | Real money, or earned (login streak, missions, season rewards, LATER.md's login-only flags and badges). Looks never change play. | Suggested $0.99 to $4.99 an item (new), priced when the first looks exist. | **"Later"**: the tab shows "Coming later" and no items. |

### 1.5 Deal pop-ups

The screen is built (inactive buy button). What deals there are is new (GOLD.md has only the starter offer):

| Deal card | Offer | Countdown | Who sees it |
|---|---|---|---|
| **Gold bonus** | **+30% gold** on any one pack bought while it runs (the $9.99 pack gives 1,560 instead of 1,200) | 24 hours from the first time it is shown | Everyone, at most one bonus a week (new) |
| **Starter offer** | 500 gold + 7 days of the subscription for $2.99 | 72 hours from the first time it is shown | Once per account, in the first 7 days after sign-up |
| **Subscription deal** | First 30 days of the subscription for $3.99 (new) | 48 hours | Players who never had the subscription, after their first finished game |

When it shows (the owner's rule, built as the screen's timing hook):
- **Main menu:** about 3 seconds after the menu opens.
- **In a match:** only once the map has loaded and nothing urgent is going on (no battle of the player's, no war warning, no open sheet), and the game is not in its first game day for a brand-new player (new; question 8).
- **At most once per visit.** A visit is one opening of the game: after a deal shows (or "No thanks"), no deal shows again until the game is opened again.
- Never during the tutorial (new; question 8).
- **"No thanks"** is plain text at the bottom, as in CoN. Unlike CoN, the card also closes with the Back key or a tap outside, so it never traps anyone (new; question 9).

---

## 2. Subscription prices

> **DECIDED:** these prices, one-off purchases that add days (owner, 4 December).

CoN charges 9.99 / 14.99 / 29.99 / 49.99 USD (the owner's figures, and CoN's picture 4).

| Length | CoN | CoN per 30 days | **Suggested** | **Per 30 days** | Saving against 30 days |
|---|---|---|---|---|---|
| 30 days | $9.99 | $9.99 | **$7.99** | **$7.99** | |
| 60 days | $14.99 | $7.50 | **$11.99** | **$6.00** | 25% |
| 186 days | $29.99 | $4.84 | **$23.99** | **$3.87** | 52% |
| 365 days | $49.99 | $4.11 | **$39.99** | **$3.29** | 59% (**"Best offer"**) |

Why these:
- **80% of CoN's prices, with CoN's own discount steps** (25%, 52%, 59%). We are a new game with fewer perks at launch (no officers; clans, own games and chat only once the server is live), so a little cheaper is fair.
- GOLD.md's first proposal priced the membership at about $6.50 to $9 a month. $7.99 sits in that range.
- What we keep after the store's cut (Apple and Google take 15% for small developers and for subscriptions after the first year, otherwise 30%; Stripe about 2.9% + $0.30 a card payment in the US): $7.99 brings about $6.79 at 15%, $5.59 at 30%, $7.46 through Stripe.

**Renew or one-off:**
- **Suggested: one-off at launch.** Each purchase adds its days to the end date ("Active, ends on 12 Feb 2027"). Buying again while active extends it. A reminder in the game 3 days before the end. Nothing renews by itself, so no one is charged by surprise. (I believe CoN also sells its four lengths as one-off purchases; not checked.)
- **Later, optionally:** a monthly auto-renewing 30-day plan (Apple and Google "auto-renewable subscription", Stripe Billing), cancelled any time in the store. Question 11.

The Subscription tab, like CoN's picture 4: the badge, the name, "[ Active, ends on (date) ]" in green (or "Not active" in grey), the "?" button, then four cards (30, 60, 186, 365 days, each with the badge and a price tag), "Best offer" over 365 days, and the pay bar at the bottom.

---

## 3. Three names of our own

> **DECIDED:** War Cabinet.

| Name | Why |
|---|---|
| **War Cabinet** (my pick) | The small group that runs a war for its leader; it says "the people who give orders" without copying "Security Council", and it does not clash with our ranks (General, Colonel) or commanders. |
| General Staff | The real military body that plans operations; clear and serious, but "General" is also a rank (the XP plan) and a commander title in the game, so it can confuse. |
| Iron Circle | Ties to the game's name (Iron Meridian) and sounds like a members' club; less clear about what it does. |

The badge for my pick: a shield with a meridian globe and crossed laurels in our gold, navy and teal (our own design, not CoN's globe-in-laurels).

---

## 4. The perks: how each works in our game

What a free player has today (checked in the code, 2026-12-04):
- **Unit queue:** a person's nation without membership trains **one unit at a time per city**, nothing waiting (`QUEUE_FREE = 1`, owner's rule ECON-START, 2026-11-25). A member queues 2 (`QUEUE_MAX = 2`). Computer nations queue 2. Resources are paid **when the unit is queued** (`recruit` in `rules/production.js`).
- **Training lines:** each Army Base level adds a line, so units after the first in a queue count down at the same time (`prodHour`: `lines = 1 + Army Base level`). With a queue of 1 the extra lines do nothing.
- **Construction:** one job per city at a time (`S.cons[p]`), for everyone. No construction queue.
- **Stances** (free): Hold, Defend, Preserve (`rules/combat.js` `stanceHour`).
- **Fire** (free): "Fire at will" or "Hold fire" for forces with guns (artillery, rocket artillery, frigates, cruisers, submarines; `a.fire`, `rangedStep`). They fire only at visible forces of nations **at war** with them. A Bombard order picks a target (`orderBombard`).
- **Rally points** (free): one per city; new ground units march there (`desk(n).rally`, `spawn`). Ships stay in port.
- **Captured city:** its queue and its construction are lost (`S.queue[p] = []`, `S.cons[p] = null`), with no refund.

### 4a. Mobilisation and construction queues: up to 4 in each city

| | Free player | **Subscriber** | Computer nations |
|---|---|---|---|
| Units queued per city (in training + waiting) | 1 (owner's rule) | **4** | 2 (unchanged) |
| Units training at the same time in one city | 1 | **at most 2** (new cap, see below) | 2 (unchanged) |
| Buildings queued per city | 1 (the one being built) | **4** (1 being built + 3 waiting) | 1 (unchanged) |

- **What queues:** any unit the city can mobilise, and any building or level the city can build. Missiles keep their own limits and do not count (as today).
- **A new cap is needed.** With a queue of 4 and Army Base III (4 lines), 4 units would train at once: 4 times a free player's city. So **at most 2 units train at once in any city**, the rest wait. Computers and today's members already train at most 2 (their queue is 2), so nothing changes for them and the golden fingerprint stays the same.
- **Money:** paid **when queued**, as units are today. A queue therefore never stalls for lack of money: if you cannot pay, you cannot add it. A waiting item (not started) can be cancelled for a full refund (new). The item in progress cannot be cancelled (as today).
- **When the next building starts:** the next waiting building starts the hour the current one finishes. If it can no longer be built (the level now needs research you lost, or the slot was wrecked), it is skipped and refunded, with a dispatch.
- **Captured city:** everything in its queues is lost, as today. Queuing four deep at the front is a risk you choose. (Question 13 offers a refund of waiting items instead.)
- **How it shows:** the city sheet's Mobilize and Build sections show slots: "Queue 2 / 4" with filled and empty slot boxes. A free player sees 1 slot open and 3 locked slots with the subscription badge and "War Cabinet: queue up to 4". The Cities tab shows the queue length per row.
- **What it is worth:** GOLD.md (3.4) measured a queue of 2 against 1 at **+15% to +25% more units** for a player who logs in every 8 to 12 hours. Going from 2 to 4 adds little for those players (a queue of 2 already covers 8 to 12 hours), but helps once-a-day players and nights. The construction queue is new for everyone and saves logins, not resources.
- **Old saves:** they hold no queue beyond 2 and no construction queue; they load unchanged.

### 4b. Fire control: five army modes

> **DECIDED, changed by the owner (see the top):** six modes; Default and Hold Fire free (Hold Fire: DECIDED, owner, 4 December), the other four War Cabinet; stances free; Aggressive never starts a war; Shoot on Sight is the war-starting mode. The table below is the original proposal.

Today a force has a **stance** (where it goes: Hold, Defend, Preserve) and, if it has guns, a **fire** setting (Fire at will, Hold fire). I suggest keeping the stances as they are and turning the fire setting into **five modes**, shown on every force (not only on forces with guns), on the army bar and in Army Info.

Relations in our game (`rules/diplomacy.js`): war, peace (no treaty: "neutral"), truce, non-aggression pact, right of passage, alliance, plus coalitions. Independent land and rebels count as at war with everyone (as today).

| Mode | Guns (artillery, rocket artillery, warships) | Moving forces | Nations at peace (neutral) | Allies, coalition, pacts, truce, passage | Free? |
|---|---|---|---|---|---|
| **Aggressive** | Fire at every visible force in range that is at war with you **or at peace with you** | Stop to attack as in Offensive, neutrals included | **Attacked.** The first shot at a nation at peace **is a declaration of war** by you, with all its usual effects (−50 opinion, its allies may join, computer nations then fight back fully). Setting the mode asks once: "This force may start wars with nations at peace with you." | Never attacked | **Subscriber** |
| **Offensive** | Fire at every visible enemy at war in range, as Default | **A moving force stops** when an enemy force at war comes into reach (its gun range, or for forces without guns, an enemy force on the next province of its route), fights it, then carries on along its route once none is left in reach | Left alone | Never attacked | **Subscriber** |
| **Default** (today's "Fire at will") | Fire at the strongest visible enemy group at war in range, only while standing still (exactly today's `rangedStep`) | Keep moving; fight where they arrive (today's movement and battles) | Left alone | Never attacked | Free |
| **Return Fire** | Fire only at a force that fired at this force, or that is in battle in the province where this force stands, within the last 2 game hours (**DECIDED, owner, 4 December 22:51: only a force that fired at it; not the battle in its province**) | Keep moving; fight where they arrive | Left alone | Never attacked | Free |
| **Hold Fire** (today's "Hold fire") | Never fire | Keep moving; fight where they arrive | Left alone | Never attacked | Free |

Details:
- **Battles where a force stands are not optional.** In every mode, forces at war in the same province fight (`rules/tick.js` `battleStep`), as today. A mode only decides **ranged fire**, **stopping on the move**, and (Aggressive) **who counts as a target**.
- **At sea:** fleets use the same modes with their gun range (frigate 80 km, cruiser 150 km, submarine 40 km at ships only). An **Aggressive** fleet fires on any warship or troop ship of a nation at peace that comes into range: this is how a player **closes a coast or a strait to everyone**. Trade convoys are not armies and stay under the Blockade and Raid orders (`rules/trade.js`), unchanged.
- **LATER (owner, 4 December 22:51: "Question 3: later"):** the two points below (air wings and SAMs) and the Offensive halt for forces without guns are not built; a later job builds them.
- **In the air:** air wings keep their own orders (patrol, strike). A fighter patrol in **Aggressive** also intercepts aircraft of nations at peace inside its patrol area (declaring war on the first one). In the other modes, patrols fight only aircraft at war, as today. **Hold Fire** on a patrol means it watches but does not engage.
- **SAMs and anti-air:** they follow the force's mode. Default and Offensive: they shoot at aircraft at war over their province (today's air defence, `rules/air.js` `adAround`). **Return Fire:** only at aircraft attacking their province. **Hold Fire:** they do not fire (their province is not covered). **Aggressive:** also at aircraft of nations at peace over their province (guarding the airspace; first shot = war).
- **Artillery:** the modes decide *whether* it fires; 4d decides *what* it aims at.
- **How it fits the code** (for the build after the OK): `rangedStep` reads the mode for its target filter (today `rangedFoe` = at war; Aggressive adds "at peace, no treaty"; Return Fire keeps a short list of who fired at the force); `rules/movement.js` gets the Offensive halt (it keeps the route and resumes it); `declareWar` is called by the first Aggressive shot. New field `a.fm` (fire mode), absent = Default.
- **Default for new forces:** Default. **Old saves:** a force with `fire: 'hold'` becomes Hold Fire, every other force Default. That is exactly today's behaviour, so the golden fingerprint does not change.
- **Why Aggressive and Offensive are the subscriber modes:** they act for you while you are away (that is what a subscription sells, as in CoN and LATER.md's "Aggressive stance"). The three free modes are the defensive ones and include everything free players have today.
- **When the subscription ends:** forces in Aggressive or Offensive go back to Default, with one dispatch.

### 4c. Rally points

Today rally points are **free** for ground units (DECISIONS UNI-7, MOB-3): one point per city, new ground units march there on their own; with no route there, the point is removed and the player is told.

My suggestion: **keep today's rally points free** (taking away a feature players already use feels bad), and put the extras behind the subscription:

| Extra for subscribers | How it works |
|---|---|
| **Ships** | A port city gets a sea rally point: new ships sail to a spot at sea and join the fleet there (today they stay in port). |
| **Aircraft** | An airbase city gets an air rally point: new wings re-base to another of your airbases or a carrier. |
| **Per kind** | Up to 3 points per city by kind of unit: for example tanks to the front, infantry to a border city, artillery behind them. |
| **Join a force** | The point can be a force instead of a place: new units march to it and merge, while it stays within the stack limit. |

LATER.md lists rally points as a premium perk, so the other way is possible: **rally points only for subscribers**, with old saves keeping the points they have. Question 14.

### 4d. Enhanced artillery fire control

Today (free, unchanged): forces with guns fire on their own at the **strongest visible enemy group** in range, and the Bombard order picks a target.

Subscribers add, per force (artillery, rocket artillery and warships):
- **Target priority:** Strongest group (today's), **Most damaged** (finish forces off), **Armour first**, **Infantry first**, **Artillery first** (counter-battery: enemy guns in range), **Ships first** (for coastal guns and warships), **Nearest**.
- **Spare cities:** do not fire into a city province (shelling damages the city, `warDamage`, and you may want it whole).
- **Fire distance:** fire only when the target is within 50%, 75% or 100% of range (an ambush: wait until the enemy is close, so it cannot pull back).
- **Hold the target:** keep firing at the Bombard target until it is gone, then go back to the chosen priority (today the order ends as soon as a new route is given).

It shows as a small "Fire control" row under the fire modes in Army Info.

### 4e. Own games, clans, more matches, own chat (need the server)

| Perk | Free player | **Subscriber** |
|---|---|---|
| **Create your own game** (map, speed, number of players, gold-free switch from GOLD.md question 11, private with a code) | Join only | Up to **2 own games** open at a time (new numbers) |
| **Clans** (player alliances that last across games) | Join a clan, use its chat | **Create a clan** and lead it (up to 30 members; new number) |
| **Matches at once** | **3** | **10** (new numbers; CoN's limits not checked) |
| **Own chat** | Game chat, clan chat | A **War Cabinet channel** for subscribers, across games (needs moderation) |

Until the server exists these show in the lobby as greyed buttons with "Multiplayer coming soon". The local game is always 1 game.

### 4f. Computer nations never get the perks

The owner: "they're there to be taken, and they're always on anyway". In practice:
- The computer **plays every hour, day and night**, so it never needs a deep queue, a rally point or a mode that acts while it is away. It keeps its queue of 2, one building at a time, and moves its own forces (`rules/ai.js`).
- It **never uses Aggressive** (computer nations never start wars, LATER.md AI rule) and never uses fire control priorities.
- Its strength never depends on anyone's subscription.
- So every all-computer test (golden fingerprint, headless check, balance runs) stays the same.

### 4g. Fairness: what a free player can still do

- Play every map and every mode, and win. Nothing in a game is locked to win it.
- Use every unit, building and research.
- Use Default, Return Fire and Hold Fire, all three stances, the Bombard order, and today's rally points.
- Train in every city (one unit at a time, the owner's rule), and build one building at a time in every city.
- Earn gold for free (about 400 a week from GOLD.md's login streak and missions, plus end-of-game gold) and spend it on the same three uses as anyone.
- Join games, join clans, and play 3 matches at once.
- Play **gold-free games** (GOLD.md question 11), where everyone gets the subscription's in-game perks, so nobody has an edge.

---

## 5. The picture list for Gemini

> **DECIDED:** the core list A and B1 (menu icons); no B2. Made on 4 December in one batch (see the build's CHANGES.md for the cost and the flagged pictures). The six gold-pack pictures and the gold deal card are made (they are in the core list) but **not used**: those slots keep their placeholders while gold waits.

**Prices from `assets/art-src/gen-art-log.jsonl`:**
- A 1K square picture in a batch (half price): about **$0.039** on average over 476 pictures (from $0.024 to $0.058). I use **$0.04 about, $0.06 at most**.
- A wide 2K picture: the three moments cost $0.065 to $0.099 at full price, so about **$0.05 in a batch, $0.10 at most** (if the batch fails and it runs at full price).
- The Gemini check after each picture: about **$0.002 to $0.005** for one picture (the logged picture checks), **$0.01 at most**. The check only flags; there is no automatic retry. A flagged picture is shown to the owner.
- "Edit" pictures (made from another picture attached as the reference, for example each gold pack from the one before) cost the same as a new batch picture: half price.

**A. Core list (19 pictures)**

| # | Picture | Count | Size | Cut-out or full | How | About | At most |
|---|---|---|---|---|---|---|---|
| 1 | Main menu banner (top of the menu; a battle scene in our palette) | 1 | 2K, 3:1 strip from 21:9 | Full | New, war room as the style reference | $0.05 | $0.10 |
| 2 | Current game card art (a soldier at a map table, like CoN's card thumbnail) | 1 | 1K square | Full | New | $0.04 | $0.06 |
| 3 | Map thumbnail: **1 map** (World War III, `world64`, the only map players can pick; the open-games samples use it too) | 1 | 1K square | Full | Edit of the globe render from the menu | $0.04 | $0.06 |
| 4 | Gold packs: one bar, two bars, small stack, big stack, crate, two crates | 6 | 1K square | Cut-out | Each an edit of the one before, with `res-gold-x.g2` attached | $0.24 | $0.36 |
| 5 | Deal card art: gold bonus, starter offer, subscription deal | 3 | 1K, 2:3 portrait | Full | New | $0.12 | $0.18 |
| 6 | Subscription badge (one badge for all four lengths, the length printed in code) | 1 | 1K square | Cut-out | New | $0.04 | $0.06 |
| 7 | Command Pass art: the tab's banner and the season emblem (also the menu's top-left emblem) | 2 | banner 2K 3:1; emblem 1K cut-out | One full, one cut-out | New | $0.09 | $0.16 |
| 8 | News pictures (three starter posts: a new update, the season, an event) | 3 | 1K, 16:9 | Full | New | $0.12 | $0.18 |
| 9 | Shop header (a gold vault in our war room, like CoN's shop banner idea, our own room) | 1 | 2K 3:1 | Full | Edit of `menu-background.webp` | $0.05 | $0.10 |
| | Checks (one per picture) | 19 | | | | $0.06 | $0.19 |
| | **Total A** | **19** | | | | **about $0.85** | **at most $1.45** |

**B. Optional (my suggestion: yes to B1, no to B2)**

| # | Picture | Count | About | At most |
|---|---|---|---|---|
| B1 | Menu icons in Style 2 (glossy, like `res-*.g2`): Profile, Games, Shop, Command Pass, More, Stats, Ranking, Social, News, Missions, Subscription tab, Looks tab. (The Gold tab reuses the gold icon.) Code-drawn icons are the free alternative. | 12 + checks | $0.52 | $0.84 |
| B2 | Subscription badge per length (bronze, silver, gold, platinum laurels), 3 edits of the badge | 3 + checks | $0.13 | $0.21 |
| | **A + B1 + B2** | **34** | **about $1.50** | **at most $2.50** |

**No Gemini needed for:** rank insignia (code-drawn, XP plan section i), the gold icon (already made, ART-10), the end-of-game pictures in Archives (`moment-victory.webp`, `moment-defeat.webp`), the menu background (`menu-background.webp`), flags (`flags.webp`), and the Looks tab (later).

**Does it fit?** The Gemini balance is about $12.15 and the floor is $5, so **$7.15 can be spent**. The core list at most $1.45, everything at most $2.50. **It fits**, leaving at least $4.65 for the waiting batches (mercenaries at most $1.75 and others).

**Style:** the same palette, lighting and realism as our new buildings and icons. **Anchor pictures to attach:**
- `assets/art/menu-background.webp` (the war room: palette, teal-cyan light, film look) for the banner, shop header and Command Pass banner;
- `res-gold-x.g2` (branch art-gold-g2) for every gold pack, so the bars match the gold icon;
- `res-money.g2` and `res-iron.g2` (branch art-gemini-1203, Style 2: shine, light rim, thin navy outline, three-quarter view) for the badge, the emblem and the B1 icons;
- `assets/art/bn-fac-1.webp` (the Army Base B, light from the top left) for the realism and light direction of the scenes;
- `assets/art/moment-victory.webp` for the deal cards' dramatic light.

Until they exist, every slot shows a code-drawn placeholder behind one picture table on `lobby`, so the pictures drop in with no layout change.

---

## 6. What the server and payments will need

The screens on `lobby` read everything through a few functions (wallet, subscription end date, products, purchase), which today return "inactive". Switching on means the server answers them. What the server side needs:

**Accounts**
- Sign-in with Apple, Google and email. One account across phone, tablet and browser.
- The profile (name, rank, XP, gold, subscription end date) lives on the server. The local profile key on this device moves to the account at first sign-in, once.

**Games on the server**
- The server runs the rules (`rules/*.js` already run without the page: `tools/headless.js`) and saves each game. A game has an id, a map, a speed, seats and players.
- Several games at once per player (3 free, 10 subscribed), each with its own clock. My Games and the main menu card read the list from the server.
- Finished games go to Archives with a summary (date, nation, result, VP, placing, XP), not the whole save.

**Gold and the wallet**
- Gold is kept per account on the server, with a log of every gain and spend. The phone or browser is never trusted with the balance.
- Every spend (speed-up, supplier order, heal) is checked on the server against the balance, the mode (normal, gold-free, competitive) and the daily limits, with a request id so a double tap never charges twice.

**Payments**
- **App Store (iOS):** in-app purchases. Gold packs as consumables; the four subscription lengths as non-renewing subscriptions (or one auto-renewing plan later). The server checks each transaction with Apple's App Store Server API and listens to its notifications (refunds, renewals).
- **Google Play (Android):** Play Billing. Gold packs as consumables (acknowledged and consumed by the server); the subscription as one-time products, or a subscription product later. The server checks each purchase token with the Play Developer API and listens to Real-time Developer Notifications.
- **Stripe (web):** Stripe Checkout for packs and lengths, confirmed by Stripe webhooks on the server (never by the browser). Sales tax and VAT need Stripe Tax or a merchant of record; Apple and Google handle tax themselves.
- **Store rules:** inside the iOS and Android apps, digital goods normally must be sold through the store's own payment. Whether the apps may link to the web shop depends on the store and the country at launch; check then.
- **Refunds:** a refund takes the gold back; a balance below zero blocks spending until it is back above zero. A refunded subscription ends on the server.
- **Young players and limits:** the $100 a day store cap per account (GOLD.md question 14), the age gate the stores require, and a terms page.

**The subscription**
- The server keeps one end date per account. Each game sets `N.member` (and the perks) for the player's seat from it, every game hour, so a subscription that ends mid-game ends its perks with one dispatch.

**Clans and chat**
- Clans, invites and clan chat; the subscribers' channel. Chat needs reporting, muting and a filter.

---

## 7. Open questions (my suggested answer after each)

1. **Gold packs:** the six packs of GOLD.md ($0.99 / $4.99 / $9.99 / $19.99 / $49.99 / $99.99 for 100 / 550 / 1,200 / 2,500 / 6,500 / 14,000 gold), with "Best offer" on $99.99? **Yes.**
2. **Pack pictures:** one bar, two bars, small stack, big stack, crate, two crates, all drawn from our gold icon? **Yes.**
3. **Gold "?" text:** the draft in 1.3? **Yes.**
4. **Starter offer:** $2.99 for 500 gold + 7 days of the subscription (was "+ 7 days of Command Pass" in GOLD.md), once per account? **Yes.**
5. **Deals:** the three deal cards in 1.5 (+30% gold bonus at most once a week, starter offer, first 30 days of the subscription for $3.99)? **Yes, all inactive until payments are connected.**
6. **Names:** "Command Pass" = the season pass, and the subscription is the membership (GOLD.md had used "Command Pass" for the membership)? **Yes.**
7. **Command Pass and Looks:** both "later" in the shop; the Command Pass at about $9.99 a season with a free track; looks $0.99 to $4.99 or earned; never gold? **Yes; each gets its own proposal when built.**
8. **Deal timing extras:** no deal during the tutorial and none in a new player's first game day? **Yes.**
9. **Closing a deal:** "No thanks" plus Back key and a tap outside (CoN has only "No thanks")? **Yes.**
10. **Subscription prices:** $7.99 / $11.99 / $23.99 / $39.99 for 30 / 60 / 186 / 365 days (80% of CoN's, same discount steps), or CoN's own $9.99 / $14.99 / $29.99 / $49.99? **The 80% prices.**
11. **Renew or one-off:** one-off purchases that add days at launch, with a reminder 3 days before the end; a monthly auto-renewing plan later? **Yes.**
12. **Name:** War Cabinet, General Staff or Iron Circle? **War Cabinet.**
13. **Queues:** subscribers queue 4 units and 4 buildings a city, at most 2 units train at once in any city, paid when queued, waiting items cancel for a full refund, and everything queued is lost with a captured city (as today)? Or refund waiting items when a city falls? **Lost, as today.**
14. **Rally points:** keep today's free rally points for everyone and sell only the extras (ships, aircraft, per kind, join a force)? Or rally points for subscribers only (LATER.md), old saves keeping theirs? **Keep them free; sell the extras.**
15. **Free queue:** keep the owner's rule (free players train 1 unit at a time per city), or give free players 2 (as LATER.md and DECISIONS BLD-8 first said) so the gap to the subscriber's 4 is smaller? **Keep 1 for now, and measure it in the D20 playtest, as GOLD.md question 7 suggested.**
16. **Fire modes:** Aggressive, Offensive, Default, Return Fire, Hold Fire as in 4b; Default, Return Fire and Hold Fire free, Aggressive and Offensive for subscribers; old forces become Default (or Hold Fire where they hold fire today)? **Yes.**
17. **Aggressive reach:** may it start a war anywhere in range (as asked), or only against forces inside your own land, your coastal waters and the airspace over your land (safer: no accidental wars far away)? **Anywhere in range, with the one-time warning when the mode is set.**
18. **Pictures:** the core list (19 pictures, about $0.85, at most $1.45), plus B1 menu icons (12, about $0.52, at most $0.84)? B2 badge per length? **Yes to the core list and B1, no to B2.**

**DECIDED (owner, 4 December 07:07):** 1, 2, 4 and the gold parts of 5: **wait** (gold's real-money value is still open; placeholders stay). 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18: **the suggested answer.** 16: **changed by the owner**: Default and Hold Fire are free (Hold Fire decided later the same day: it stays free), Aggressive, Offensive, Return Fire and Shoot on Sight are War Cabinet, the stances stay free; Aggressive never starts a war; Shoot on Sight is new. 17: **replaced** by Shoot on Sight (anywhere in range, with the one-time warning); Aggressive no longer starts wars.

Not in this document: the lobby screens themselves (main menu, Start a New Game, My Games, Archives, bottom bar) and "Officers: a later season (season 2 to 4); the main menu keeps room for the button" for LATER.md, which belong to the lobby build on the same branch.
