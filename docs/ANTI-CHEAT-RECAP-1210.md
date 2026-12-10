# Anti-cheat recap (Step 4 g, F), 10 December 2026

Owner's words (9 Dec): "F. ANTI-CHEAT: did we do everything we planned? Remind me in plain words what we did, and what's still only planned (docs/ONLINE-SERVER.md on the lobby branch and anywhere else). One short list."

**Short answer.** No. Almost nothing is built, because nothing can be cheat-proof before the server exists. Today's game runs on the player's own device, so a player can change anything. The plan (docs/ONLINE-SERVER.md section 14, 10 lines) is complete on paper. What the code has is the groundwork that makes the plan possible.

How I checked: I read docs/ONLINE-SERVER.md in full (on the main session's branch, claude/compassionate-cray-r5zl80; the `lobby` branch where it started is already merged into it), searched all docs, LATER.md, `lobby-data.js`, `index.html`, `rules/` and `tools/` for the words cheat, tamper, authoritative, signature, hash, clock and replay, and read the git log for "cheat" (one hit, an XP commit, nothing about cheating). No file was changed.

## Done (in the code)

These are groundwork. None of them stops a cheater by itself.

1. **The rules are separate from the screen.** `rules/api.js:6` lists the orders a host may call (`IM.api`), so a server can later accept only those; the page and `tools/headless.js` already use it.
2. **The game is repeatable.** Same seed, same result: `node tools/headless.js --check` plays a game twice and compares state hashes (`tools/headless.js:590-600`, hash at `:47`). This is what lets a server replay logged orders after a crash (ONLINE-SERVER.md:100).
3. **Developer switches are cut from the public build.** `tools/build.js:4,30,101` removes every `@DEV` block, so the DEV panel, the 16x to 100x speeds, "reveal all armies" (`rules/vision.js:108,120`) and the free War Cabinet switch (`lobby-data.js:422`) do not exist in the public game. The Dev Build keeps them on purpose.
4. **What a nation can see is already worked out in one place.** `rules/vision.js` (`visibleSet`, `armyVisible`, line 83 and 120) decides which enemy forces a nation sees. The server can reuse this to send each player only their own view (not built, see below).
5. **The rules never hold gold or payment.** `rules/data.js` has no gold; `N.member` (the subscription flag) is set only from outside by `setMember` (`rules/production.js:42`, comment at `:32-36`). `LOBBY.wallet()` returns gold 0 and no payment can complete (`lobby-data.js:289-291`; the gold packs are marked placeholders, `:99-105`).
6. **Every server button already has its place.** The lobby screens call only the `LOBBY` data layer, so the server can be plugged in without redesign (ONLINE-SERVER.md:5, section 16).
7. **The save is a plain text file with a version number** (`saveJSON`, `rules/state.js:400`). The XP record in a save only has a typing-mistake check (`xp.js:60`, `okRecord`), and XP-RANKS-PROPOSAL.md:365 says plainly that offline it cannot be cheat-proof.

## Only planned

All from docs/ONLINE-SERVER.md unless another file is named. None has any code.

1. **The server holds the game; the client sends orders only.** ONLINE-SERVER.md:105-114 (2.4), listed in section 14 line 401. Cheating by changing the game state is "impossible" only after this exists.
2. **Fog of war on the wire:** each player gets only what their nation knows. Section 3.1 (line 130), "the most common cheat in strategy games". The large job in 3.4 and step 3 of section 18.
3. **The server picks the nation from the seat;** the client can never name it (section 14, line 402).
4. **The server's whitelist of orders;** anything else (`restore`, `newGame`, developer switches) is refused (line 114).
5. **Rate limits against bots,** for example 10 orders a second (section 14, line 406) and 1 chat message a second (line 229). Odd patterns flagged for a person.
6. **Multi-account checks:** one seat per account per game; flags when accounts share a device or network and feed each other gold, land or money (`giftCash`, `terrTransfer`, `tribute`, Market fills). A person decides (section 14, line 407).
7. **XP farming rules:** no XP for computer units, allies or recent allies; XP cut for "the same players trading units while nobody gains ground". Only the server writes XP (LATER.md:30-31; ONLINE-SERVER.md:408). XP-RANKS-PROPOSAL.md:217 suggests a 400 XP a day cap only if farming shows up (decision 8 there).
8. **Server clock only** for game days and deal timers (line 410). Also for free gold: login streaks, missions and end-of-game rewards are granted on the server's clock (GOLD.md:429).
9. **Refuse old or changed clients:** the client sends its build version; too old gets "Update the game" (line 411). The server also runs the stripped build (line 409).
10. **Each game on its own rules copy** with hourly snapshots and an order log (lines 99-104), so a crash replays the same dice.
11. **The ended game's save is kept 30 days "for disputes and cheat checks"** (line 255; owner question 7, default yes).
12. **Replay records are built by the server,** so a player cannot upload a fake replay (section 9.1, line 265).
13. **Receipts:** every store receipt is checked with Apple, Google or the Stripe webhook; each transaction id is unique in the ledger and tied to one account (lines 330-332, 405). A message from the client never grants anything (line 404).
14. **Refunds and chargebacks** take the gold back; the balance may go negative and block spending (13.6; question 11). Stripe Radar on (line 378).

## Gold items (safe only on the server)

| Item | Why it is only safe on the server | Where |
|---|---|---|
| Buying gold and the subscription | Only the store or Stripe can say a payment happened; the page cannot | ONLINE-SERVER.md:330-332 |
| The wallet | The balance is the sum of ledger rows, not a number the client keeps. Today `LOBBY.wallet()` returns 0 | `lobby-data.js:290`; ONLINE-SERVER.md 13.5 |
| Spending gold in a game (speed-ups, supplier, heal) | Order: rules say yes and the price, the ledger takes the gold, the rules apply it, the ledger refunds if refused. Rules never hold gold | GOLD.md:183; ONLINE-SERVER.md:352-354 |
| Daily login rewards | A device clock can be moved forward; only the server's clock counts | GOLD.md:429; LATER.md:35 |
| Victory gold and level rewards | The game result must come from a game the server ran | GOLD.md:429; LATER.md:31-32 |
| Daily limits (24 speed-up hours, 1 supplier order, 3 heals) | Counted by the rules in `N.gd`, so they hold online | GOLD.md:182; ONLINE-SERVER.md:354 |
| $100 a day store limit per account | Server-side only; protects young players and limits stolen-card fraud. Planned, owner question 10 (default yes) | ONLINE-SERVER.md:355, 548; STORE-1210.md:95 |

Not built: the speed-up, supplier and heal rules (`speedUp`, `healTap`, `supplierBuy` appear nowhere in `rules/`). GOLD.md only plans them.

## Gaps

**A cheater can do today (offline or Dev Build); it matters once multiplayer exists:**
- Edit the save or the browser storage: change nation, money, units, XP and rank (the XP checksum is for typing mistakes only; `xp.js:60`).
- Use the Dev Build's switches: reveal all armies, 100x speed, research all, fill stocks, free War Cabinet. These are removed from the public build, but only if the right build is published (`tools/build.js`).
- Move the device clock to collect login rewards.
- Read every hidden army: the whole game state is in the page.
- Run the game faster, or pause it, or undo a lost battle by reloading an older save.
- Carry an edited XP profile into online play (XP-RANKS-PROPOSAL.md:365 suggests marking or capping a carried-over profile: its question 10).

**Planned nowhere, or only a half line:**
- **Disconnect and rage-quit abuse** (leaving a lost war to avoid defeat): only the inactivity steps in ONLINE-SERVER.md question 3; nothing about rewards for a quit or a "win by deserting".
- **Colluding players on the same side** (win trading, farming victory gold or XP with friends): flagged for a person only (line 407); no rules on victory gold. Needs a decision with the gold plan.
- **Reporting and punishing:** there is no report button, ban list or appeal described in the anti-cheat section. Moderation is only in step 4 of section 18.
- **Who checks the flags:** "a person decides" is written, but nobody is named.
- **Rules changes needed for seat takeover** by the computer or a joiner are in the plan (step 2) but not anti-abuse.
- **Wallet is clean-slate offline:** if gold ever shows in the Dev Build (GOLD.md plans a test-build version, question 5), it will be a fake wallet and must never be read by the server.
- **Number to check:** the order rate limit (10 a second) and the daily total ("a few thousand") are examples, not measured.

## Decisions for the owner (recommendation in brackets)

1. **First multiplayer release must have items 1 to 4 and 8 to 9 of "Only planned"** (server holds the game, fog on the wire, nation from seat, order whitelist, server clock, old-client refusal)? [Yes. They cannot be added later without changing the save and the page.]
2. **Payments and gold: wait until the receipt, ledger and refund rows (items 13, 14) and the $100 limit are in place before any real sale?** [Yes. This is also step 5 of section 18: "refunds and chargebacks before the first real sale".]
3. **Rate limits and multi-account flags in the first release, or soon after?** [Rate limits in the first release (cheap). Multi-account flags soon after, but before gold and victory gold go live.]
4. **Who reviews flags, and is there a report button?** [Decide before the first public game. Suggest a report button and a short list a person reads.]
5. **Does leaving a game (rage-quit) cost the player anything?** [Yes: no victory gold and no XP for a game you left, and nothing else for now. Your call on anything harsher.]
6. **XP: cap of 400 a game day from the start, or only if farming shows up?** [Only if it shows up, as in the XP proposal question 8, but log XP per day from day one so we can see it.]
7. **Offline and Dev Build progress online:** may an XP profile or a rank from offline play count in online games? [No: online ranks only from games the server ran (XP-RANKS-PROPOSAL.md:365).]
8. **Store limit $100 a day:** keep as decided in the store list (question 10 of ONLINE-SERVER.md and 25 of STORE-1210.md)? [Yes.]
9. **Keep the ended-game save for 30 days for cheat checks** (question 7)? [Yes.]
10. **Public build check:** add a check to the publish step that the public build contains no `@DEV` text (it is already stripped; this proves it each time)? [Yes. `tools/build.js` already does the stripping and `.test/public-smoke.js` checks the start screen; confirm it covers the DEV words.]
