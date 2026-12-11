# Gold and the store: what's built, what's waiting, every decision (10 December 2026)

Docs and mockups only. No game code changed. Nothing is decided here: every choice is in section 5, each with a recommendation, for the owner.

Branch: `store-1210` (from master ab6f517e). The newest shop code is on the main session's branch `claude/compassionate-cray-r5zl80` (not on master yet); this list was read from there.

Sources: docs/GOLD-PRICES-1209.md (the 39-price table), docs/GOLD.md, docs/SHOP-SUBSCRIPTION-PROPOSAL.md, docs/DECISIONS.md (ECO-15, ECO-18, WC-1 to WC-11, ART-10), docs/ICONS-1210.md, docs/OWNER-NOTES-2026-12-09.md and -12-10.md, `lobby-data.js` (`CATALOGUE`, `DEALS`, `PAY_OFF`), `index.html` (`lbShopHTML`, `LOBBY_ART`), the owner's CoN pictures on the shots branch (layout only).

Mockups: `shots/2026-12-10/store/` on the shots branch (desktop and phone; the "before" is today's shop). Mockup source: `docs/mockups/store-1210.html` (uses the game's own pictures; no CoN art).

## 1. What is built

| Part | State | Where |
|---|---|---|
| Shop screen | Built (lobby, 4 Dec). Tabs Gold and War Cabinet. Six gold pack cards, "Best offer" on the biggest, bonus ribbons (+10% to +40%), a pay bar "Pay $x" greyed with "Payments are not connected yet", a "?" sheet on what gold buys, an Offers button, Restore and Manage buttons greyed | `index.html` `lbShopHTML`; `lobby-data.js` `CATALOGUE` |
| Command Pass and Looks tabs | Hidden (owner 9 Dec part 5); their code stays | main branch only (`SHOP_PH`), icons-1210 |
| Gold packs | **Placeholders**: old scale ($0.99 = 100 ... $99.99 = 14,000), each card tagged PLACEHOLDER, code-drawn bars | `CATALOGUE.gold` (`placeholder:true`) |
| Pack pictures | **Made, never shown**: one bar, two bars, small stack, big stack, crate, two crates (Gemini, 4 Dec, in the style of our gold icon) | `assets/art/lb-gold-1..6.webp` |
| Gold icon | Decided (ART-10: the 2x2 stack of bars), on file, shown nowhere in a match yet | `assets/art/res-gold-x.g2.webp` |
| War Cabinet | **Done and decided** (WC-1 to WC-11): $7.99 / $11.99 / $23.99 / $39.99 for 30 / 60 / 186 / 365 days, perks built, Dev Build switch | `CATALOGUE.sub`, `rules/combat.js`, `rules/production.js` |
| Deal pop-up | Built: timing rules (about 3 s after the menu opens, once a visit, waits in a match), "No thanks", Back key, tap outside. Tapping the deal opens the shop (main branch only) | `DEALS`, `dealShow`; icons-1210 |
| War Cabinet deal | Built, inactive (first 30 days for $3.99, 48 h, once, after a first finished game) | `DEALS['deal-sub']`, picture `lb-deal-sub.webp` |
| Gold deal "+30%" | **Placeholder** (code-drawn glow). A picture exists but is not used | `DEALS['deal-gold']`; `lb-deal-gold.webp` |
| Starter offer | Not built (it has gold in it). A picture exists, not used | `lb-deal-starter.webp` |
| Payments | Off: nothing charges, nothing calls out. A store connects through the pay adapter later (needs the server) | `PAY_OFF`, `LOBBY.startPurchase` |
| Lobby gold block | Built: a small gold chip in the lobby's top bar (always 0 today, `LOBBY.wallet()`), tap opens the Gold tab; the War Cabinet chip sits under it | `index.html` `lb-wal`, `lb-gold`, `lb-subt` |
| Victory gold reel | Dev Build switch only, placeholder 1,250, nothing given | `index.html` `rwGold` |

## 2. What is approved but not built

ECO-15 (owner, 3 December): the **gold test build**, to be built after the new prices are in:
- a dev wallet (test builds only), a gold block in the match's top bar with a + that opens the shop;
- **speed-ups** (stopwatch) on research, training, construction and the Mercenary Outpost queue: one tap skips up to 12 h, 24 h a game day; never missiles or Annex City;
- the **State Supplier** (oil, materials, iron, electronics, rare; one order a game day; dearer under sanctions);
- **healing** in 10% steps (3 taps a nation a game day, 2 a force; never in battle, cut off, in gas or in flight); price set 11 December: 800 gold per unit per 10% (decision 8);
- a confirm sheet before every gold tap, and a "no-gold game" switch.
The rules never hold gold; the computer never uses any of it, so the golden run stays the same.

## 3. What is waiting on the owner

1. **The gold price table** (docs/GOLD-PRICES-1209.md, sent 9 Dec 11:36): 39 prices, its 10 questions unanswered. The owner said "I'll answer its questions separately. Don't apply it yet."
2. From the shop proposal (4 Dec): questions 1, 2, 4 and the gold half of 5 were put on hold ("wait until I've worked out what gold is worth"): the packs, their pictures, the starter offer, the gold deal.
3. The deal pop-up's Gemini art and the shop art: "After the new gold prices only" (owner, 9 Dec 12:32 part 5: "no shapes drawn in code, only a simple shine").
4. Step 1d, name and logo, has the **gold-bar emblem** in it (owner 9 Dec part G). It is not made yet. It would be stamped on the pack pictures.
5. Gold amounts that belong to later proposals: free daily gold and the login streak (E5, proposal f), article prices (H2, Step 3), the Satellite's shop price (E2, proposal c), elite units (E3, proposal e).

## 4. Branches with store work

| Branch | What's on it | State |
|---|---|---|
| `claude/compassionate-cray-r5zl80` (main session) | Placeholder tabs hidden, deal opens the shop | Not on master yet. **The store should be built on top of it** (decision 22) |
| `art-gold-g2` 8f734dc | Gold icon Styles 1 and 3 (Style 2 was picked and is on master); 6 commits not on master | Keep (handoff 9 Dec). Nothing for the store |
| `art-gemini-1203` | The first gold icon (iron style), replaced by ART-10 | Not needed. On the owner's "can be closed" list |
| `lobby`, `dev-1209`, `pack-icons` | The shop and deal screens | All already on master |
No other branch has shop, gold, deal or payment work (every remote branch checked by commit and by `lobby-data.js`).

## 5. Every decision, with my recommendation

### Gold packs
1. **Flat price per gold, or a curve with better value on bigger packs?**
   - Flat (about 1,400 a $1): $1.99 = 2,800 · $5.99 = 8,400 · $12.99 = 18,200 · $24.99 = 35,000 · $59.99 = 84,000 · $119.99 = 168,000.
   - Curve (CoN's pack sizes): $1.99 = 2,750 · $5.99 = 8,300 · $12.99 = 18,000 · $24.99 = 40,000 · $59.99 = 100,000 · $119.99 = 225,000. Gold per $1: 1,382 / 1,386 / 1,386 / 1,601 / 1,667 / 1,875.
   - **Recommend the curve.** It is what CoN does (its own $12.99 and $24.99 packs, seen in your picture, are 1,386 and 1,601 a dollar), and you asked to match CoN. Everything bought with gold stays priced at about 1,400 a dollar.
2. **The two hidden CoN prices** (100,000 and 225,000 gold): $59.99 and $119.99 are guesses from the App Store tier list. **Recommend: OK them, or send a scrolled picture of CoN's shop** (and of its $1.99 / $5.99 packs if it has them).
3. **Bonus ribbons (+10% to +40%):** CoN shows none; with the curve, bigger packs are already worth more. **Recommend dropping them** (the mockup has none). Only "Best offer" stays, on the biggest pack.
4. **Pack pictures:** use the six Gemini pictures already made (one bar ... two crates), never shown so far. **Recommend yes** (free; they're in the mockups). If the Step 1d emblem looks different from the globe stamp on these bars, they get redone after it (about $0.30): ask then.
5. **Starter offer:** $2.99 = 5,850 gold + 7 days of the War Cabinet, once per account, in the first 7 days. That is 1,957 gold a dollar, better than any pack. **Recommend yes**: a one-time welcome offer is usually the best value in the shop.
6. **The gold deal:** +30% on any one pack, 24 hours, at most once a week. On the 18,000 pack: 23,400. **Recommend yes** (CoN's own +30%, your picture).

### What gold buys
7. **Speed-ups:** gold = 130 x hours^0.8, nearest 5, at least 50 (1 h 130, 4 h 395, 8 h 685, 12 h 950). Only one CoN number was found (950 for 12 h, an old forum post). **Recommend yes**, unless you can send a picture of CoN's speed-up price.
8. **Healing: DECIDED (owner, 11 December):** "800 gold per unit for each 10% of its health healed, like CoN (one unit fully healed is about $5.70). No healing with gold while a unit is in combat, like CoN." A tap on a force of three units costs 2,400. This replaces the 12 gold per $1M I proposed. ECO-15's limits (3 taps a nation a game day, 2 a force; never cut off, in gas or in flight) stay as approved.
9. **State Supplier:** oil 60, materials 45, iron 45, electronics 80, rare 115 gold per 1,000 (one order a day). **Recommend yes** (old x 11.67).
10. **Order of the work:** prices first in one job, then everything else gold. **Recommend yes**, as you said.

### Free gold and gold you win
11. **Free daily gold and the login streak** (E5). Your "100 a day" was set on the old scale; x 11.67 it is 1,150 a day, and with the old streak and daily missions about 12,700 gold a week (about $9). **Recommend one stream, not two**: the 7-day calendar *is* the daily gold: 500, 500, 750, 750, 1,000, 1,000, then 2,500 on day 7 (7,000 a week, about $5; one 12-hour speed-up a day). Missing a day drops one step, as LATER.md says. Detailed in the daily-login proposal (f).
12. **Victory gold.** Option A, old x 11.67: 1,150 for finishing + 60 a game day, +11,650 for a solo win, +5,850 each in a winning coalition (about $8 a solo win). Option B, like CoN (its help page: "the higher your victory points, the more gold"): **gold = 10 x your final victory points**, for every player who finishes, winner or not (a solo win at our 185 VP target: about 1,850 gold). **Recommend B**: it is CoN's rule and keeps gold worth buying. Option A pays about 6 times more.
13. **Player levels and achievements** (old plan 585 a level, 290-2,900 an achievement): you said "no gold rewards for now" (4 Dec). **Recommend: stay at none.**
14. **Articles** (2nd and 3rd of a day, then the 4th on): 1,150 and 1,750 (x 11.67), or keep 100 and 150 as written. CoN's Publish screen shows no price. **Recommend 1,150 / 1,750**: the point is to stop spam, and you said those numbers were on the old scale.

### The shop screen (mockups)
15. **Look:** pack cards in steel frames with the teal inner line of the new side buttons; our own price plate (a steel hexagon, not CoN's red tag); the selected card glows teal; "Best offer" as a gold plate. **Recommend the mockup as shown.**
16. **Offers bar:** today's plain yellow "Offers" button becomes a strip with the deal's picture, "+30%" and the countdown. **Recommend yes.**
17. **The deal pop-up:** your rule is Gemini art with no shapes drawn in code, only a simple shine. The mockup draws the "+30%" shield in code to show the layout; the real one would have the plate painted into the picture, with only the number and the timer as text. **Recommend: two new Gemini pictures (gold deal, starter offer), about $0.10, at most $0.30 with redos.** The War Cabinet deal keeps its picture.
18. **"See all packs" button** in the pop-up next to "Get +30% gold". **Recommend yes**: a player can pick a pack other than the one shown.
19. **Gold in the match's top bar:** the top row on a phone is full. **Recommend a gold tile at the end of the resource row, like CoN's** (both mockups), tapping it opens a small menu: Shop, State Supplier. On a phone the eight cells narrow slightly to fit a ninth.
20. **Gold in the lobby's top bar:** today's small chip becomes the gold block of the mockup: the gold icon, the amount and a green + (opens the Gold tab). The War Cabinet chip stays under it as today (the mockup leaves it out for room; it is not removed). **Recommend yes.**
21. **A "Units" tab** for the Satellite and later elite units (you said the Satellite is "sold in the shop too"). **Recommend: decide it with proposals c and e**; nothing in the shop until then.

### How it gets built
22. **Base branch.** `store-1210` is from master, but the shop code changed on the main session's branch (tabs hidden, deal opens the shop), which is not on master. Built on master, it would collide at the merge. **Recommend: once you OK the main branch for master (or now, on store-1210 only), bring it into store-1210 first, then build.** Nothing goes to master without your OK either way.
23. **What "build the store" includes.** **Recommend three steps, in this order, each shown to you before the next:** (1) the prices job (every number above into the data, tests updated, old-save guard), a lighter model at medium effort; (2) the shop and deal restyle with the pictures, strongest model at high effort; (3) the gold test build of section 2 (dev wallet, top-bar gold, speed-up, heal, supplier buttons), strongest model at high effort. Or stop after (2) and do (3) as its own job.
24. **Old saves:** nobody holds gold today, so nothing converts. A one-time guard (`goldScale: 2`) converts any gold held later, rounding up. **Recommend yes.**
25. **Store limit:** $100 a day per account (to protect young players), unchanged. **Recommend yes.**

## 6. Model and effort

This list and the mockups: strongest model, high effort (shop look and gold balance are things you'd see and feel). The planned build steps are in decision 23.
