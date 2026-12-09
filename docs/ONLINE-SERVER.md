# Going online: what the server and payments need

Owner's brief (2026-12-03 22:00): "Build it so switching on the server and payments later only means connecting them: no screen redesign. Write down what the server and payment part will need (accounts, saving games on the server, several games at once, the app stores and Stripe)."

This is a plan. The server and payments are not built, and nothing here changes the rules, the save format or the golden fingerprint. **What is built** (branch `lobby`, 4 December 2026) is the client side of section 16: the outside-the-game screens and their data layer `LOBBY` (`lobby-data.js`) with a local adapter and a payments-off adapter, so every server and payment button is there, greyed, with its reason (section 16.6). DECISIONS JOB-11 still holds: multiplayer, gold, the subscription, competitive mode, player levels and daily rewards are planned, not built.

**How to read it.** Sections 1 to 12 say what the server must do and why. Section 13 covers payments. Section 14 covers cheating. Section 15 covers age ratings and consumer law. **Section 16 is the contract:** the exact calls the outside-the-game screens make. The screens call those and nothing else, so when the server and payments are switched on, the screens stay the same.

**Where I am unsure, I say so.** Store rules, store fees, tax and consumer law change often, and some of them changed in 2025 and 2026. Every figure and rule in sections 13 and 15 is from my knowledge as of mid-2026. **Check each one before launch, and have a lawyer (and, for tax, an accountant) review sections 13.6, 13.7 and 15.**

Checked against the code on branch `lobby` (made from master c39d20c; the lobby screens built on it on 4 December 2026): `rules/api.js`, `rules/core.js`, `rules/tick.js`, `rules/state.js` (`saveJSON`, `restore`, `checkEnd`), `rules/production.js` (membership), `rules/dealings.js` (chat, unread), `tools/headless.js`, `index.html` (save keys, the frame loop). Also `LATER.md`, `docs/GOLD.md` (D17, as answered on 2 December) and `docs/XP-RANKS-PROPOSAL.md`.

---

## 0. The short version

| Part | What is needed | What already helps |
|---|---|---|
| Accounts | Sign-in (Apple, Google, email), a unique player name, a profile with rank and XP that the server alone writes | XP proposal (h): local profile now, moved to the account once on first sign-in |
| Games on the server | The server runs the rules and the tick at the game's speed, keeps the save, and takes orders only | The rules already run without a browser (`tools/headless.js`); `IM.api` lists every order; orders already take the nation as their first argument; the dice live in the save |
| What each player sees | The server sends each player only what their nation can see (fog of war) | `visibleSet(n)`, `armyView`, `armyKnown`, seat-addressed reports (`tell`) |
| Several games at once | One account, many seats (one per game); a limit for free players, a higher one for subscribers | Each game is one save; seats are already per nation |
| Joining and creating | An open-games list with slots, day, speed and a join window; own games for subscribers | `newGame(seed, pick, humans)` takes the seats; the AI plays the rest |
| Clans and chat | Clans, clan chat, the subscribers' chat; in-game chat moves through the server | In-game chat, mute and unread are already in the rules (`msgSend`, `threads`, `unreadAll`, `muteSet`) |
| Notifications | Push on phones and the web while you are away | Every dispatch is already addressed to a seat, with a kind (`tell(n, text, kind, p)`) |
| Archives | A final record per player per game, with end-of-game stats | Per-seat stats (`bump`, `desk(n).stats`), verdicts (`verdict`) |
| Money | One ledger on the server for gold and subscription days; Apple, Google and Stripe all feed it; nothing trusted from the client | The rules never hold gold (D17): each gold use returns a price, someone else pays it |
| Deals and news | Served by the server, shown by the client's own timing rules | The deal pop-up's timing (3 s on the menu, calm in a match, once per visit) stays in the client |

**The honest catch.** The outside-the-game screens (menu, Find New Games, My Games, Archives, Shop, deals) really can be "just connected", because they only talk to the data layer in section 16. **The game screen cannot.** Today the page holds the whole game state (`S`) and runs the tick itself. Online, it must show a fog-filtered copy that the server sends, and send orders instead of calling the rules. The screens and panels stay as they are, but the code under them needs a network mode. That is the largest single job in going online (section 3.4).

---

## 1. Player accounts

### 1.1 Sign-in

| Method | Why |
|---|---|
| **Sign in with Apple** | Apple requires an equivalent privacy-focused login on iOS when an app offers other third-party logins such as Google (App Review Guideline 4.8). Sign in with Apple is the simplest way to meet that. |
| **Google** | Most Android players. |
| **Email (a one-time link or code, no password)** | Web players without Apple or Google; no password database to protect. |
| **Guest (device-only) account** | Lets a new player start at once. It can be upgraded to a full account later without losing anything. A guest cannot buy (purchases need an account that can be recovered). |

- One account can have several sign-in methods linked.
- Sessions: a short-lived access token plus a refresh token, kept in the app's secure storage; on the web an HTTP-only cookie.
- **Account deletion inside the app** is required by Apple when an app lets you create an account (Guideline 5.1.1(v)), and by GDPR. Deletion removes the profile and chats; the payment ledger is kept as long as tax law requires, with the person's details removed (lawyer to confirm the period).

### 1.2 The player name

- Unique across the game, 3 to 20 characters, filtered for slurs and impersonation ("Admin", "Moderator", the team's names).
- One free change, then a change every 30 days (my default; question 1).
- Today the per-game nation name stays per game; the profile name is the default for every new game (XP proposal).

### 1.3 The profile (server-written only)

| Field | From |
|---|---|
| Name, flag or emblem, motto | the player |
| Rank, level, XP (military, economic, total), the insignia | **XP and ranks proposal** (`docs/XP-RANKS-PROPOSAL.md`, `rank-insignia.js`). The server adds XP only from games it ran. |
| Games played, won, lost, defeated; best placing | archives (section 9) |
| Clan | section 7 |
| Subscription end date, gold | the ledger (section 13), never the profile itself |
| Settings that follow you (sound, effects, language) | the player, synced |

**Moving the local profile.** The XP proposal (h) keeps a profile in the browser until accounts exist (`iron-meridian-profile`). On the first sign-in the game offers once to move it to the account. The server marks it "carried over from this device" and caps it (XP proposal question 10), because a local profile can be edited by anyone. From then on, only the server counts XP.

---

## 2. Games on the server

### 2.1 What the rules already give us

- **The rules run without a browser.** `tools/headless.js` loads `world.js`, `nations.js`, `lines.js` and `rules/*.js` in plain Node and plays games. Its header says it: "this is how a multiplayer server will run the rules". `node tools/split-lint.js` keeps DOM, storage, audio and camera out of the rules files.
- **`IM.api` names everything a host calls** (`rules/api.js`): `newGame`, `restore`, `saveJSON`, `tickQ`, `tick`, every order, and the pure readers.
- **Orders take the nation first.** Nothing in the rules names "the player". The server fills in the nation from the signed-in player's seat; the client never chooses it.
- **Reports are addressed to a seat.** `tell(n, …)`, `refuse(n, why)`, `cue(n, …)`, `alarm(n)` and `IM.emit` events carry the seat they are for. The server routes each to that player only.
- **The dice are in the save** (`S.rs`, seeded from `S.seed`). The same save and the same orders give the same game, Node against Node (`node tools/headless.js --check`). Note from that tool: Node and Chromium differ in the last digit of a few floats, so **only the server ticks**; the client never runs the rules to decide anything.
- **Developer code is fenced** (`/*@DEV*/ … /*@ENDDEV*/`, `DEV.instant`, `DEV.research`, `DEV.res`, `DEV.reveal`) and `tools/build.js` strips it. **The server runs the stripped (public) rules only.**

### 2.2 The tick at the game's speed

Today the page runs the game (`index.html` `frame`): at 1x one real minute is 4 game hours (`HOURS_PER_SEC`), and the player can pause or speed up (`S.speed`). Online there is no pause and no speed button. The server ticks every game at that game's fixed speed.

| Game speed (D17 and D20: 1 game day = 1 real day is the planned default; 2x and 4x are options in D20 question 1) | One `tickQ` (a quarter of a game hour; `BATTLE_Q` = 4) every | A game hour every | A game day every |
|---|---|---|---|
| 1x | 15 real minutes | 1 real hour | 24 real hours |
| 2x | 7 min 30 s | 30 min | 12 hours |
| 4x | 3 min 45 s | 15 min | 6 hours |

- **The game runs while every player is away.** Production, research, movement, battles, the daily round and the computer nations all go on. That is the point of a game that "runs for days on a server" (LATER.md).
- **The server calls `tickQ()` on a schedule**, not `tickQSlice` (that exists so the page's frames stay smooth; the server has no frames). One game is one sequence: orders and ticks never run at the same time for the same game.
- **Orders land between ticks**, in the order the server received them. An order is checked and applied at once (the rules refuse with a reason, as now), and its result goes back to the player.
- **The end of the game.** `checkEnd` today keeps one verdict for the game (`S.over`), taken from the first seat (the comment in `rules/state.js`: "a game with several seats needs one each"). **Rules change needed:** a verdict per seat (won, lost, defeated) and a game end when a nation or coalition reaches the victory target, so a defeated player is archived while the game goes on.
- **Gold speed-ups at faster speeds.** GOLD.md's price table assumes 1x. D20 says a 4x speed "needs its own price table". The server reads the price from the rules, so a speed-dependent table is a rules change, not a server one.

### 2.3 How a game is kept

- **One game, one save.** The save is `saveJSON()` (format `v:4`, packed for the nations world: `pk:1`). `restore()` loads it and runs the migrations, so a running game can move to a newer build at an hour boundary: save, load in the new build, go on.
- **Snapshots:** the server writes the save after every game hour, plus an order log since the last snapshot. If a game process dies, the server restores the last snapshot and replays the logged orders and ticks: the same dice, the same result.
- **Where:** saves in object storage (a few hundred KB to a few MB each for the nations world; to be measured), the order log and the game's lobby record in the database.
- **Rules version per game.** Each game records the build it runs. A new build goes live for a game only at an hour boundary and only after the usual checks (golden fingerprint, `node tools/headless.js --check`, old saves load).
- **Each running game needs its own copy of the rules.** The rules share one script scope with globals (`S`, `G`, the maps, the caches), and `useMap` and `useScenario` switch globals. So a game runs in its own isolated context (a Node worker or `vm` context), as `tools/headless.js --invariants` already does for its second copy. Many games per server process, one context each.
- **Cost:** `node tools/headless.js --stats` reports milliseconds per game day; measure it on the nations world with several seats to size the servers. I have not measured it for this document.

### 2.4 The client sends orders only

| The client sends | The client never sends |
|---|---|
| An order: its `IM.api` name and its arguments **without** the nation (`orderMove(force, path)`, `recruit(city, type)`, `startResearch(node)`, `msgSend(to, text)`, …) and a sequence number | The nation it plays, the game state, a game day or hour, a price, a gold amount, a result |
| A gold use in the match: `speedUp(job)`, `supplierBuy(good, lots)`, `healTap(force)` (D17; not in the rules yet) | That it has paid, or how much gold it has |
| "I have read up to here" (dispatches, chats) | Its own victory points, rank, XP |

- **The order list is a whitelist**: exactly the orders section of `rules/api.js`. A call to anything else (`restore`, `setMember`, `newGame`, a developer switch) is refused.
- **Pure readers** (`dealPreview`, `relRows`, `fillLimit`, `stopsEta`, …) read the whole state. Online they either run on the server as a query, or run on the client against its fog-filtered copy where that copy is enough. Each reader needs one look: those that would leak hidden information run on the server only.

### 2.5 Membership and perks in the rules

- `N.member` and `setMember(n, on)` (`rules/production.js`) are the rules' switch for the subscription. The rules never pay: "no payment in the rules".
- **The server sets it**, never the client: at the start of every game hour, for each seat, from the account's subscription end date in the ledger. A lapse mid-game turns it off at the next hour; units already queued stay (the rules only refuse new ones past the free limit: `queueFull`).
- Computer nations never get perks; the rules already decide that per seat (`queueMax` gives the computer the full queue anyway, and the subscription proposal keeps "always on" for them).
- The perk list itself (queues of four, fire modes, rally points, artillery fire control, own games, clans, more matches, its own chat) is the subscription proposal in `docs/LOBBY.md`, waiting for the owner. Rally points are already in the rules for everyone (`desk(n).rally`); if they become a perk, that is a rules change.

---

## 3. What each player sees (fog of war on the wire)

### 3.1 The rule

The server sends each player **only what their nation knows**. A client that receives the whole save can read every hidden army, whatever the screen shows. That is the most common cheat in strategy games, and the only fix is not to send it.

### 3.2 What a seat's view holds

- Its own nation in full, its desk (dispatches, stats, chats, offers, rally points, tutorial flags: `desk(n)`).
- Every province's owner and buildings as `rules/vision.js` lets it see them (`bunkerSeen` already models a foreign bunker seen or not).
- Armies only where `visibleSet(n)` and `armyView`, `armyKnown`, `armyShown` say so.
- Public facts: relations, coalitions, the Market's order book and world prices, the top-bar victory points.
- `fx` events only for what the seat did or can see (core.js: "the fog-of-war filter is the client's" today; online it moves to the server).

### 3.3 How it travels

- On opening a game: the full seat view.
- After every `tickQ` and every order: the changes since the last view, numbered. A client that misses a number asks for the full view again.
- A WebSocket for the open game; the lobby uses plain HTTPS plus one live channel (section 16.3).

### 3.4 The page's network mode (the large job)

Today the page reads `S` directly (about 900 `S.` reads in `index.html`, plus `G` and the rules' readers) and runs `frame` → `tickQSlice`. Online:

1. The page does not tick. It shows the seat view and moves things smoothly between server steps, as it already does between frames.
2. The seat view has **the same shape as `S`**, with hidden things left out, so most drawing and panel code reads it unchanged.
3. Every place that calls an order calls one function, `act(name, …args)`, that today calls `IM.api[name]` with the player's nation, and online sends it to the server. The result (accepted, or refused with its reason) comes back the same way.
4. The speed buttons, pause and save slots are hidden in online games.

This is engineering under the screens, not a screen redesign. It is still weeks of work and needs its own plan and checks.

---

## 4. Several games at once

- **A seat is (game, nation).** One account has at most one seat per game.
- **Limit on active games** (games not yet ended, where the player is still alive). My proposal, for the owner's OK (question 2): **free players 3 at once, subscribers 10** ("more matches at once"). I do not know CoN's exact numbers; these are ours.
- A lapsed subscription never removes a player from games already joined; it only blocks joining a new one past the free limit.
- **My Games** lists them all (section 16, `myGames`), "ordered by what needs me most". The server works out a need score per game:

| Need (highest first) | From |
|---|---|
| Game ended and not yet seen | the per-seat verdict |
| Under attack now, a city lost, war declared on you | dispatches of kind `bad` since you last looked |
| An offer or message waiting for an answer | `unreadAll(me)`, offers |
| Something idle: a free research slot, an empty city queue | the rules' own readers |
| Other unread dispatches | dispatch log since last seen |
| Everything else, most recently played first | last seen |

- **Inactivity** (my default; question 3): a player who has not opened a game for 3 game days gets a warning push; after 5 game days the computer plays their nation (it keeps to LATER.md's rule: it never starts a war); after 10 the seat is freed for a new player. The rules need a small change to turn a seat into a computer nation and back (today seats are fixed at `newGame`).

---

## 5. Joining open games

| What the list shows (owner's brief, item 2) | Kept by the server |
|---|---|
| The map | scenario (today `world64`, the nations world) and map version |
| Players joined out of total | seats taken / seats open in this game |
| Game day | `S.hour / 24` |
| Speed | 1x, 2x, 4x |
| Time left to join | the join window (below) |
| Join button | enabled only if the player is under their game limit and the window is open |

- **Filters:** speed and player count (owner's brief). The server filters; the client only sends the choice.
- **Join window** (my default; question 4): a game is open from creation until **game day 7 or until every playable nation is taken**, whichever comes first. A late joiner takes a computer nation that is at peace and still holds at least 80% of its starting land, so nobody joins into a nation already being carved up.
- **Starting:** a public game starts when it has its minimum number of players (for example a quarter of the seats) or after 24 real hours, whichever comes first; computer nations fill the rest (LATER.md: "AI fills any empty countries").
- **Computer strength:** picked from the players' average rank (LATER.md: "AI strength matches the lobby", Recruit to Elite).
- **Pick a nation:** on joining, the player picks from the nations still free (`newGame` already takes `pick`).
- **Until the server exists** (owner's brief): starting a game starts today's game against computer nations; the open-games list shows a few greyed sample games with "Multiplayer coming soon".

---

## 6. Creating your own game (subscription perk)

- Settings: map, speed, number of player seats, private (invite link or code) or public, optional minimum rank, **no-gold game** (GOLD.md 3.3: no gold uses at all; then every player gets the subscription's in-game perks in that game so nobody has an edge), and a start time.
- Only an active subscriber can create one. The game itself goes on if the creator's subscription ends.
- Limit: a subscriber can have **2 created games waiting to start** at once (my default; question 5), so the list is not flooded.
- The creator can remove a player only before the game starts.

---

## 7. Clans (player alliances) and chat

### 7.1 Clans

- A clan: name, short tag (2 to 5 letters, shown next to members' names), emblem, description, members with roles (leader, officers, members), invite and request lists.
- **Creating a clan is a subscription perk** (owner's brief). Joining one is free.
- Size limit 50 (my default; question 6).
- A clan is **outside any game**. Inside a game, coalitions are the rules' own blocs (`blocsView`, `blocRename`, `blocLeave`); clan members do not get a coalition automatically.
- Later: clan games, clan rankings (competitive mode, LATER.md).

### 7.2 Chat

| Chat | Where it lives |
|---|---|
| **In a game, player to player and coalition** | Already in the rules: `msgSend`, `threads`, `threadView`, `markRead`, `unreadAll`, `muteSet`. It is part of the save (`desk(n).chat`). Online it simply travels as orders and seat views; nothing new is needed except moderation. |
| **Clan chat** | The server, outside games |
| **The subscribers' chat** ("its own chat", owner's brief) | The server, one channel per language |
| **Direct messages outside a game** | Later; not asked for |

**Moderation, needed before any chat goes live** (Apple Guideline 1.2 requires it for user-generated content; Google Play has a similar policy):
- a word filter, a report button on every message, block and mute (the rules already mute in-game), and a way to remove a message or ban a player;
- rate limits (for example 1 message a second, 30 a minute);
- chat kept for 90 days for reports (my default; lawyer to confirm under privacy law);
- younger players: chat off by default under 16, or the whole game 16+ (section 15.1).

---

## 8. Notifications while away (push)

| Channel | For |
|---|---|
| **Apple Push Notification service (APNs)** | the iOS app |
| **Firebase Cloud Messaging (FCM)** | the Android app |
| **Web Push** (VAPID keys) | browsers; on iPhone only when the web app is added to the home screen (iOS 16.4 and later) |

- **What triggers a push:** the server reads each seat's new dispatches after every tick. Every dispatch already has a seat, a kind and a province (`tell(n, text, kind, p)`). A short list sends a push: under attack, a city lost, war declared on you, an offer or message received, research done, a unit or building done (off by default), the game started, the game ended, and the inactivity warning.
- **Grouping:** several events in one game within 10 minutes become one push ("3 things happened in Game 4821: Berlin is under attack, …"). At most one push per game per 10 minutes, except war declared and capital under attack.
- **The player decides:** a switch per kind, quiet hours, mute a game.
- **Not for advertising without consent.** Deals and news go by push only if the player said yes to offers (EU ePrivacy and GDPR treat marketing messages separately; lawyer to confirm).
- The unread count on My Games is the same count, so the push, the badge and the list agree.

---

## 9. Archives and end-of-game stats

- When a game ends for a player (won, lost, defeated), the server writes a **final record**: date, nation and flag, result, final victory points, placing out of the players, XP earned in that game, game length, speed, map.
- **End-of-game stats:** the seat's statistics already counted by the rules (`bump`, `desk(n).stats`: units built and lost, battles, provinces taken…), plus the final standings of every nation (`natStatsAll`). Kept for ever (they are small).
- **The save of an ended game** is kept 30 days (for disputes and cheat checks), then deleted (my default; question 7).
- **Rewards at the end** are paid once, by the server, into the ledger (gold) and the profile (XP): LATER.md's finishing reward, winner bonus and coalition reward, with the amounts from GOLD.md 3.5 once the owner sets them.
- **Until the server exists:** Archives keeps games finished on this device (owner's brief).

### 9.1 The replay record (REPLAYS IN ARCHIVES, the owner, 4 December)

Every finished game keeps its **replay record**: who held which province at the start, after each game day and at the end. Any device can replay any finished game from Archives.

- **Format:** the packed record of docs/LOBBY.md 10.8 (`{v:1, map, scn, p, h, days, n, o, d, e}`, plain JSON text), the same on the device and on the server, made by `LOBBY.replayOf` (shared by both adapters) and read by `LOBBY.replayFrames`.
- **Size:** about 5 KB fixed plus 10 to 50 bytes a game day for the 68-nation world: about 6 KB for 30 days, 6 to 7 KB for 60 days, 10.5 KB for 120 days (measured on headless games, docs/LOBBY.md 10.8), about 15 KB for 200 days (projected). Kept for ever with the final record (it is smaller than the end-of-game stats). Gzip on the wire.
- **Where online:** the server already runs the game, so it builds the record itself from the game state when the game ends (the client uploads nothing for an online game) and stores it with the game's final record, one per game (all seats share it). A player who finished a game offline on a device uploads that device's record once, when the account is first connected (`POST /v1/me/archives/{id}/replay`), so it moves with the player.
- **Calls:** `LOBBY.replay(id)` → `GET /v1/me/archives/{id}/replay` → `{ok, replay}` or `{ok:false, why:'no-replay'}`; `LOBBY.replayList()` comes from the archives list (each entry with `replay: true|false`). `replay-dropped` does not happen online.
- **Until the server exists:** the record is kept on the device with the finished game (docs/LOBBY.md 10.8: `localStorage`, at most about 1 MB of records, the oldest dropped first when space is short).

---

## 10. Gold balance and the subscription end date

- **Both live only in the server's ledger** (section 13.5). The client shows them and never changes them.
- **Gold** = the sum of the account's ledger entries. Bought gold and free gold are kept as two amounts, because refunds, accounting and some laws treat them differently (section 15.3); spending uses free gold first (my default; question 8).
- **Subscription end date** = the latest end date the ledger gives: auto-renewing store and Stripe subscriptions report their own period end; prepaid lengths add days to the current end date.
- **The top of the main menu** shows the gold and, under it, the end date, as in CoN. Wording (my suggestion, question 9): "Renews on 4 Jan" while auto-renew is on, "Ends on 4 Jan" once it is cancelled or prepaid. "Active, ends on (date)" in the Shop when it will not renew. Saying "ends" while it will renew could mislead; consumer law asks for clarity about renewals (section 15.4).

---

## 11. Deals served by the server

- The server keeps the deal list: what is offered (a gold pack with a bonus, for example "+30% gold"), its picture, its store product, who may see it (everyone, new players, players who never bought, once per account), and a **real start and end time**.
- The client asks for the current deal and decides **when** to show it, as the owner set: about 3 s after the main menu opens; in a match only once the map has loaded and nothing urgent is happening (no battle, no war warning); at most once per visit. The server never forces a pop-up.
- The countdown counts to the deal's real end. The deal really ends then. (A fake countdown is a misleading pressure tactic under EU and UK consumer law: section 15.3.)
- The client reports "shown" and "No thanks", so the same deal is not shown again and so the server can measure it.
- **The bonus gold is granted by the server** when the deal's purchase is verified, never because the client says "deal".
- Until payments are connected the buy button is inactive (owner's brief).

---

## 12. News, catalogue and pictures

- **News:** a list served by the server (date, title, short text, picture, optional link). Until then, a local placeholder list.
- **Shop catalogue** (`shopCatalogue`): served by the server (section 16): gold packs (amount, bonus, picture, "Best offer" flag), subscription lengths, the Command Pass, looks. The **price shown in the apps comes from the store** (Apple and Google give the local price and currency for each product); on the web it comes from Stripe. The server never sends one price for all countries.
- **Pictures** (Gemini, after the owner's OK on count and cost) are served as URLs with a version, cached by the client; the app ships the same pictures so the menu opens without a network.

---

## 13. Payments

### 13.1 The one rule

**Nothing the client says about money is trusted.** The client may ask to buy; only the server decides, after checking with Apple, Google or Stripe directly, whether gold or subscription days are granted. Every grant is one ledger entry tied to one store transaction, and can be granted only once.

### 13.2 Which payment where

| Where the player is | Must use | Why |
|---|---|---|
| **iOS app** | **Apple In-App Purchase** for gold, the subscription, the Command Pass and looks | App Review Guideline 3.1.1: digital goods and in-game currency used in the app must be sold through In-App Purchase. **Changing:** after the April 2025 US court order in Epic v. Apple, apps on the US storefront may also link to a web purchase; in the EU, Apple offers alternative terms under the Digital Markets Act. Both were still being appealed or revised when I last knew; check the current rules before relying on either. |
| **Android app (Google Play)** | **Google Play Billing** | Google Play's Payments policy: same principle. **Changing:** after Epic v. Google (US injunction in effect from late 2025) Google allows other billing and links in the US, and offers "user choice billing" in some countries. Check current terms. |
| **Web (browser)** | **Stripe** | No store involved; we are the seller. |

- **Gold and the subscription are one account balance.** Gold bought on iOS can be spent on the web and the other way round. Apple allows content bought elsewhere to be used in the iOS app as long as the same items can also be bought in the app (Guideline 3.1.3(b), multiplatform services). Outside the US (and the EU's alternative terms) the iOS app must not tell players that the web is cheaper or link to it (the "anti-steering" rule); lawyer and the current guidelines to confirm.
- **If the game is a web page inside an app wrapper** (for example Capacitor on iOS, a Trusted Web Activity on Android), the wrapper must still call StoreKit or Play Billing for purchases (on Android, through the Digital Goods API in a TWA). Apple also rejects apps that are "just a website" (Guideline 4.2); the app needs app-like features (push, offline menu, native purchase). I am not certain how strictly that is applied to games; check at submission.

### 13.3 Store fees (check before launch)

| | Standard | Reduced |
|---|---|---|
| **Apple** | 30% of the price (after the store's tax handling) | 15% in the Small Business Program (under $1M of proceeds a year, apply to join); 15% on a subscription after a subscriber's first year |
| **Google Play** | 15% on the first $1M of earnings each year, 30% above | 15% on subscriptions from the first day |
| **Stripe (web)** | About 2.9% + $0.30 per US card payment; more for international cards (+1.5%) and currency conversion (+1%); about 1.5% + €0.25 for standard European cards | Stripe Tax and Stripe Billing add small percentages; a chargeback costs a fee (about $15 in the US) whether you win or lose |

These are my figures as of mid-2026. **The stores and Stripe change them; check each one.**

### 13.4 Checking each purchase on the server

| Store | The client gets | The server checks | Then |
|---|---|---|---|
| **Apple** (StoreKit 2) | A signed transaction (JWS). Before buying, the client passes an `appAccountToken` (a UUID the server gave for this account) | The signature chain to Apple's root certificate; bundle id; product id; environment (production, or sandbox for test accounts only); that the `appAccountToken` is this account; that the transaction id is new. Or asks the App Store Server API directly. | Grant, then the client calls `finish()` on the transaction |
| **Google** (Play Billing) | A purchase token. Before buying, the client passes `obfuscatedAccountId` (from the server) | Google Play Developer API (`purchases.products` for gold, `purchases.subscriptionsv2` for subscriptions): package, product, state purchased, account id matches, token new | Grant, then **consume** (gold) or **acknowledge** (subscription) within 3 days, or Google refunds it automatically |
| **Stripe** | Nothing that counts. The browser is sent to Stripe Checkout and back | Only the **webhook** (`checkout.session.completed`, `invoice.paid`), signature checked with the webhook secret | Grant from the webhook, never from the return page |

- **Server-to-server notices** keep subscriptions and refunds right even when the player never opens the game again: App Store Server Notifications V2, Google Real-time Developer Notifications (through Cloud Pub/Sub), Stripe webhooks. Each is checked, stored and applied once (by its own id).
- A purchase the server cannot confirm yet stays "pending" and the Shop says so; it is retried, never granted on trust.

### 13.5 One ledger

One append-only table. Every change to gold or subscription days is a row; nothing is ever edited or deleted.

| Column | Meaning |
|---|---|
| id, time | |
| account | |
| what | `gold_paid`, `gold_free`, `sub_days`, `pass` |
| amount | + or − |
| why | purchase, deal bonus, free reward (login streak, missions, end of game), spend in a game (speed-up, supplier, heal), refund, chargeback, support correction |
| source | apple, google, stripe, game, support |
| reference | the store's transaction id, the game and order, or the support ticket. **Unique per source**, so the same purchase or the same spend can never be written twice |
| money | price paid, currency, tax, store fee (from the store's report), for accounting |

- **The balance** is the sum, kept in a cached column updated in the same database transaction as the row.
- **Spending gold in a match**, in order: the rules say whether it is allowed and its price (`healWhy`/`healTap` and the others from D17 return a price; the rules never hold gold) → the ledger takes the gold (refused if not enough) → the rules apply it in the same step of that game → if the rules refuse after all, the ledger gives it back with its own row. The client only sent "heal this force".
- **Daily limits** (D17: 24 speed-up hours a game day, one supplier order a game day, 3 heals a nation a game day) are counted by the rules (`N.gd`), so they hold online too.
- **A store purchase limit** per account per day (GOLD.md suggests $100) protects young players and limits fraud (question 10).

### 13.6 Refunds and chargebacks

| | How we learn of it | What the server does |
|---|---|---|
| Apple refund (Apple decides; players ask Apple) | App Store Server Notification `REFUND` | Takes back the gold or subscription days. Apple may also send a `CONSUMPTION_REQUEST`; answering it with how much of the purchase was used helps Apple decide (only with the player's consent under Apple's rules; check). |
| Google refund or cancelled payment | Real-time Developer Notification, and the Voided Purchases API | Same |
| Stripe refund (we decide) | `charge.refunded` | Same |
| Stripe chargeback (the bank decides) | `charge.dispute.created`, then `…closed` | Same at once; if we win the dispute, give it back |

- **If the gold was already spent**, the balance goes below zero. A negative balance blocks spending and new non-store purchases until it is back above zero (my default; question 11). Nothing already done in a game is undone.
- Repeated refund abuse (buy, spend, refund) is flagged for support; bans only by a person.
- **Our own refund policy on the web** must at least meet the law (section 15.3). For store purchases, the stores' policies apply.

### 13.7 Stripe on the web

- **Stripe Checkout** (Stripe's hosted page): we never see or store card numbers, which keeps us in the simplest card-security (PCI DSS) category. Apple Pay and Google Pay in the browser come with it.
- **Gold packs:** one-time Checkout sessions. **The subscription:** Stripe Billing, with the **Customer Portal** for cancelling and changing the card (several laws require easy online cancelling: section 15.4).
- **Strong customer authentication** (3-D Secure) in Europe is handled by Checkout.
- **Tax and VAT.** On the web **we are the seller**, so we owe the tax (the app stores collect and pay it for store purchases). Digital services are taxed where the buyer lives: EU VAT (one registration through the EU's One-Stop Shop), UK VAT (from the first sale for a seller outside the UK), US state sales tax (some states tax digital goods, once sales pass each state's threshold), and similar rules in Canada, Australia, Norway, Switzerland, Japan and others. **Stripe Tax** works out and collects the tax, but we still have to register and file in each place. **An accountant must set this up.**
  - **The other way:** a "merchant of record" service (for example Paddle, FastSpring, or Xsolla, which specialises in games; Stripe has also announced its own option) is the legal seller and handles the tax, invoices and chargebacks for a higher fee (often about 5% plus a fixed amount). The owner asked for Stripe; I list this because it removes most of the tax work. Question 12.
- **Prices in Europe and the UK must be shown with tax included.**
- **Fraud:** Stripe Radar on; card testing blocked by Checkout's own limits plus our per-account daily cap.

### 13.8 Subscriptions with auto-renew

| Owner's lengths | Apple auto-renew | Google auto-renew | Stripe |
|---|---|---|---|
| 30 days | 1 month | 1 month | any |
| 60 days | 2 months | **I am not sure Google Play offers 2 months as an auto-renewing period** (I know of weekly, monthly, 3 months, 6 months, yearly) | any |
| 186 days | 6 months | 6 months | any |
| 365 days | 1 year | 1 year | any |

- The stores count in months, not days, so "30, 60, 186, 365 days" become 1, 2, 6 and 12 months there. CoN uses the same four lengths; I do not know how it sells them in the stores.
- **Option:** sell the four lengths as **prepaid** (no auto-renew: Apple "non-renewing subscriptions", Google "prepaid plans", Stripe one-time payments) that add days, and offer **auto-renew only for 1 month and 1 year**. Prepaid lengths avoid most auto-renewal law and stack cleanly. Question 13.
- **Grace periods:** both stores retry a failed renewal for some days (billing retry, optional grace period). The server keeps the perks on during the grace period, as the stores recommend.
- **Upgrades and downgrades** between lengths are handled by each store's own rules (Apple subscription groups, Google base plans, Stripe proration).
- **Where to cancel:** a store subscription only in that store's settings; the Shop links there. A web subscription in the Stripe Customer Portal.

---

## 14. Anti-cheat basics

| Risk | Answer |
|---|---|
| Seeing hidden armies | The server sends only the seat's view (section 3) |
| Changing the game state | Impossible: the state is on the server; the client sends orders only (2.4) |
| Ordering for another nation | The server fills in the nation from the seat; the client cannot name it |
| Free gold, free subscription | The ledger and the stores (13); a client message never grants anything |
| Replaying a receipt | Each store transaction id or token is unique in the ledger and tied to the account it was bought for |
| Bots and scripts | Rate limits per account and per game (for example 10 orders a second, a few thousand a day); unusual patterns flagged for a person to look at |
| Several accounts in one game ("multi-accounting") | One seat per account per game; flags when accounts share a device or network and feed each other gold, money, land or tribute (`giftCash`, `terrTransfer`, `tribute`, Market fills at silly prices); a person decides |
| XP farming | LATER.md: no XP for computer units, allies or recent allies; XP cut when "the same players trading units while nobody gains ground". The server alone writes XP |
| Developer switches | The server runs the stripped build; `DEV` does not exist there |
| Clock tricks | Game days and deal timers come from the server's clock only |
| Old or modified clients | The client sends its build version; the server refuses clients older than the oldest supported one with "Update the game" |

---

## 15. Age rating and consumer law (have a lawyer check all of this)

I am not a lawyer. These are the points I know of, with my confidence. **Each needs checking for every country we sell in.**

### 15.1 Age ratings

- **Ratings are by questionnaire:** Apple's own (in App Store Connect; Apple changed its age bands in 2025 to 4+, 9+, 13+, 16+ and 18+, and required updated answers by early 2026), and **IARC** for Google Play and most other stores (it gives PEGI in Europe, ESRB in North America, USK in Germany, and others).
- **Our content:** a modern war game with battles, nuclear and chemical weapons, no close-up violence or blood (as far as I know of the art), real nations. My guess: **PEGI 12 or 16, ESRB Teen**. I am not sure; the questionnaire decides.
- **Things that raise the rating or add labels:** **in-game purchases** (PEGI and ESRB show an "In-Game Purchases" notice), **players can talk to each other** (IARC "Users Interact"), and real-world nations at war.
- **Children's privacy:** under 13 in the US (COPPA) and under 13 to 16 in the EU (the age differs by country, GDPR) need parental consent for personal data. Simplest: **an age check at sign-up and no accounts under 13**, chat and deals off under 16 (my default; question 14). The UK's Age Appropriate Design Code also applies if children are likely to play.

### 15.2 No random boxes

GOLD.md already says: "No random boxes: every item shows exactly what you get." That keeps us clear of loot-box rules (Belgium, the Netherlands in part, probability disclosure in South Korea, China and elsewhere). **Keep it that way**, including deals and the Command Pass.

### 15.3 Paid currency (gold)

- **EU: the consumer authorities' (CPC network) "key principles" on in-game virtual currencies (March 2025).** As I recall them: the real-money cost must be clear (they suggest showing the real-money value next to prices in virtual currency); no pack sizes that force players to buy more gold than they need; no misleading pressure (fake countdowns, false scarcity); no direct calls to children to buy; clear information on withdrawal rights. **This matters for us:** the deal countdown must be real, "Best offer" must be true (it is: the best gold per dollar), and we may need to show an approximate real-money value next to gold prices in the EU. **I am not sure how binding the principles are; lawyer to check.**
- **EU right of withdrawal (14 days) for digital content.** It ends only if the player **expressly agrees to immediate delivery and confirms they lose the right**. The web checkout needs that tick box and a confirmation email. The stores handle this for store purchases.
- **Price-reduction claims.** EU rules require a "was" price to be the lowest price of the last 30 days for goods; whether that applies to "+30% gold" deals on digital content I am not sure. Keep deal claims simple and true: "+30% gold: 1,560 instead of 1,200".
- **UK:** similar rules (Digital Markets, Competition and Consumers Act 2024; the CMA's and the advertising regulator's guidance on in-game purchases). Some parts were still coming into force in 2026; check.
- **Gold does not expire** while the account exists (my default). The terms say gold has no cash value and is not refundable except where the law requires.
- **Japan:** in-game currency can be a "prepaid payment instrument" under the Payment Services Act, with reporting and a deposit once unspent paid currency passes a threshold. I am not sure how it applies to a foreign seller whose sales go through the stores; check if we sell in Japan.
- **Unspent bought gold is money owed**, in accounting terms, until it is spent. That is why the ledger keeps bought and free gold apart. Accountant to confirm.

### 15.4 Subscriptions with auto-renew

- **Before buying:** the price, the length, that it renews, how to cancel, all clearly shown next to the buy button.
- **Cancelling online, as easily as buying.** Germany requires a cancel button on the website for online contracts and lets auto-renewed contracts be ended monthly after the first term (2022 law). Several US states (California above all, with stricter rules from July 2025) require clear consent, reminders before renewal for longer plans and online cancellation. The US federal "click to cancel" rule was struck down by a court in 2025, but state laws remain. The UK's new subscription rules were expected to start later; check.
- **Store subscriptions:** the stores give the cancel button, reminders and refunds; we still must describe the subscription clearly in the app.
- **Web subscriptions:** the Stripe Customer Portal for cancelling; a reminder email before a yearly renewal (my default).

### 15.5 Also needed before taking money

Terms of service, a privacy policy, a refund policy, a support contact in the app and on the web, an imprint (Germany and Austria require one on the website), and a data-processing agreement with every service that holds player data.

---

## 16. The contract: what the screens call

### 16.1 The rule

The outside-the-game screens (main menu and profile, Find New Games, My Games, Archives, Shop, deal pop-up, bottom bar, top bar) **read and change data only through one object: `LOBBY`** (file `lobby-data.js`). They never read `localStorage`, saves, the game state `S` or a payment SDK themselves.

`LOBBY` has two adapters with the same calls and the same answers:
- **data adapter:** `LOBBY_LOCAL` today: the name and first-visit record from `iron-meridian-lobby`, the rank from `rankOf()` (a placeholder: Recruit, 0 XP, until the XP plan is built), My Games from this device's game index (`iron-meridian-games`: the old autosave and save slots adopted where they are, plus each game started from the lobby under its own key `iron-meridian-game-<id>`), Archives from `iron-meridian-archive`, four sample open games greyed out, the catalogue from a table in `lobby-data.js`. `LOBBY_SERVER` later: HTTPS and one live channel to the server.
- **payments adapter:** `PAY_OFF` today (every call answers `payments-off`); later the web (Stripe), iOS (StoreKit) or Android (Play Billing) adapter.

Switching on means one line at start-up, `LOBBY.use({data: LOBBY_SERVER, pay: PAY_WEB})`. The screens do not change. (The page tests prove it with a fake server adapter: Join enabled, gold and the end date shown, a pay button that waits for the store, on the same screens.)

**Every call returns a promise** of plain data. A call that cannot be done answers `{ok:false, why:'<code>', text:'<what to show>'}`; it never throws for an expected refusal. Codes the screens know: `offline` (needs the server), `server` (a feature that needs the server, such as Ranking), `accounts`, `payments-off`, `sub-needed`, `limit` (too many games), `storage-full` (this device's storage), `closed` (join window over), `full`, `not-enough-gold`, `pending`, `error`. The local adapter's texts for them are in `lobby-data.js` (`LOBBY.TEXT`); a server may send its own `text`.

**Every list item and button carries its own `enabled` and `why`**, so a screen greys out what the data says is not available, with the data's reason, instead of checking "are we online" itself.

### 16.2 The calls

Marked **[SCREEN]**: called by a screen today; the name, arguments and answer fields listed are fixed. Marked **[LATER]**: exists in the contract now and answers `offline` or `payments-off` until the server or payments are on; the screen already has the button, greyed.

| Call | Kind | Answer (fields the screens use) | Today (local adapter) | Online (server adapter) |
|---|---|---|---|---|
| `LOBBY.status()` | [SCREEN] | `{online, signedIn, payments, build}` (screens still read `enabled`/`why` per item) | `{online:false, signedIn:false, payments:false}` | from the server |
| `LOBBY.profile()` | [SCREEN] | `{id, name, flag, rank:{n, name, level, xp, xpNext, insignia(size)}, record:{games, won, lost, defeated, best, taken, killed, lostUnits, longest}, firstVisit, tipsDone}` | the name from the lobby record ("Commander" until set), the rank from `rankOf()` (placeholder), the record summed from Archives | `GET /v1/me` |
| `LOBBY.setName(name)` | [SCREEN] | `{ok}` or `{ok:false, why, text}` (3 to 20 characters) | stored on the device | `PATCH /v1/me` (unique, filtered) |
| `LOBBY.wallet()` | [SCREEN] | `{gold, sub:{active, ends, name}\|null, pass:null}` | `{gold:0, sub:null, pass:null}` | `GET /v1/wallet` (the ledger) |
| `LOBBY.seasons()` | [SCREEN] | `{active, name, chapter, ends, tier, points, need, claim, enabled, why, text}` | inactive: "Command Pass: coming with seasons" | the season service |
| `LOBBY.news()` | [SCREEN] | `[{id, date, title, text, image, link}]` | three posts built into `lobby-data.js` | `GET /v1/news` |
| `LOBBY.openGames({speed, players})` | [SCREEN] | `{note, sample, list:[{id, map:{key, name, thumb}, seats:{taken, total}, day, speed, joinEnds, enabled, why, text}]}`; `speed` is `'any'`, `'1'`, `'2'` or `'4'`; `players` is `'any'`, `'small'` (up to 10), `'mid'` (11 to 30) or `'big'` (31 to 68) | four samples, every one `enabled:false, why:'offline'`, `note:'Multiplayer coming soon…'` | `GET /v1/games/open?speed=&players=` |
| `LOBBY.joinGame(id, pick)` | [LATER] | `{ok, gameId}` | `offline` | `POST /v1/games/{id}/join` |
| `LOBBY.startGame(opts)` | [SCREEN] | `{ok, gameId, key, local}` | a new game id (`'L'` + time + 4 random characters) and its own storage key; the page then runs today's nation picker. Refuses with `limit` at 3 unfinished lobby games and `storage-full` when space is short | joins the best open game for `opts` |
| `LOBBY.createGame({map, speed, seats, private, goldFree})` | [LATER] | `{ok, gameId, invite}` | `sub-needed` (the button shows the subscription perk, greyed) | `POST /v1/games` (subscription checked by the server) |
| `LOBBY.myGames()` | [SCREEN] | `[{id, key, map:{key, name, thumb}, nation:{name, color}, day, hour, vp, vpNeed, place, of, unread, need:{level, count, reason}, over, result, endSeen, local, adopted, copyOf, bad, lastPlayed, saveFailed, seats, enabled, why}]`, already in "needs me most" order | from the game index | `GET /v1/me/games` |
| `LOBBY.openGame(id)` | [SCREEN] | `{ok, mode:'local', key, save}` or `{ok, mode:'online', channel}` | reads that game's save; the page calls `restore(save)` as before | opens the game's channel (section 3) |
| `LOBBY.deleteGame(id)` | [SCREEN] | `{ok}` | deletes the key and the entry; an unfinished game leaves a "Left" record in Archives | leaves the game |
| `LOBBY.archives()` | [SCREEN] | `[{id, ended, nation, result:'won'\|'lost'\|'defeated'\|'left', vp, vpNeed, place, of, xp, days, keptSave, summary}]` | from `iron-meridian-archive` | `GET /v1/me/archives` |
| `LOBBY.archive(id)` | [SCREEN] | the full record: `{…, tiles:{days, taken, unitsKilled, unitsLost, peakArmy, techs, rareRes, bestRank}, bigBattle, chart, standings:[{place, name, color, score, me}]}` | from `iron-meridian-archive` | `GET /v1/me/archives/{id}` |
| `LOBBY.archiveSave(id)` | [SCREEN] | `{ok, mode:'local', key, save}` (World statistics and Replay) | only the last finished game keeps its full save | the server keeps ended games' saves 30 days (section 9) |
| `LOBBY.replay(id)` | [SCREEN] | `{ok, id, replay}` (the packed record, section 9.1) or `{ok:false, why:'no-replay'\|'replay-dropped', text}` | from `iron-meridian-replay-<id>`; a game finished before replays whose full save is kept gets its record from that save | `GET /v1/me/archives/{id}/replay` |
| `LOBBY.replayList()` | [SCREEN] | `{notice, list:[{id, enabled, why, text, days, bytes}]}`: each Archives entry's Replay button, and the one-time "space" notice | from the replay index `iron-meridian-replays` | from the archives list; `notice` always null |
| `LOBBY.replayTold()` | [SCREEN] | `{ok}` | marks the notice shown | nothing to do |
| `LOBBY.shopCatalogue()` | [SCREEN] | `{gold:[{id, gold, bonus, image, best, price, enabled, why, text}], goldText, sub:{name, proposal, perks, note, list:[{id, days, image, best, price, enabled, why, text}]}, pass, looks, restore, manage}`; `price` = `{text, amount, currency}` | the proposed packs from the table in `lobby-data.js`, `price.text` the proposed USD price, every item `enabled:false, why:'payments-off'` | `GET /v1/shop`, with `price` filled from StoreKit, Play Billing or Stripe on the device |
| `LOBBY.startPurchase(productId, {dealId})` | [LATER] | `{ok:true, status:'granted'\|'pending'}` or `{ok:false, why}` | `payments-off` | section 16.4 |
| `LOBBY.restorePurchases()` | [LATER] | `{ok, restored}` | `payments-off` | Apple requires a Restore button for subscriptions; asks the store and the server |
| `LOBBY.manageSubscription()` | [LATER] | `{ok, url}` | `payments-off` | the store's subscription page, or the Stripe Customer Portal |
| `LOBBY.deals(where)` (`'menu'`, `'match'` or `'shop'`) | [SCREEN] | `[{id, image, title, line, offer, buy, productId, ends, price, enabled, why, text}]`, best first (the screens show the first) | the gold-week sample, `enabled:false, why:'payments-off'` | `GET /v1/deals?where=` |
| `LOBBY.dealSeen(id, 'shown'\|'dismissed')` | [SCREEN] | `{ok}` | kept in the lobby record: first shown (the countdown counts from it) and last dismissed ("No thanks": not again for 24 hours) | `POST /v1/deals/{id}/seen` |
| `LOBBY.signIn(method)` / `LOBBY.signOut()` | [LATER] | `{ok}` | `offline`, with the accounts text | section 1 |
| `LOBBY.on(event, fn)` | [SCREEN] | events `'wallet'`, `'games'`, `'profile'`, `'news'`; the screen asks the matching call again | fired after a local save, a game ending, a rename, an adapter switch | the live channel (16.3) |

Three calls exist only on the local adapter, `LOBBY.local` (the page tells it about the game, because the data layer never reads the game state `S`): `saved(gameId, key, meta, ok)` after every save, `ended(gameId, record)` when a game ends, `seen(gameId, hour)` when the player leaves it. Two more for replays: `replayKeep(gameId, replay)` right after `ended`, and `replayFree()` (the oldest replay record goes, so a game's save that failed for want of space can be written). Online they are not called: the server knows. Small helpers are shared by both adapters: `LOBBY.gameMeta(save)` (day, VP, placing and unread, from a save), `LOBBY.rankOf(profile)` (the rank placeholder), and `LOBBY.replayOf(save)`, `LOBBY.replayFrames(record)`, `LOBBY.replayOwners(frames, k)` (the replay record, section 9.1).

**What the screens do themselves, not the data layer:** when the deal pop-up shows (about 3 s on the menu; in a match after 10 calm seconds with no battle of yours, no war warning in the last minute and no missile flying at you; at most once per page load), the first-visit tips, the filters' look, the bottom bar. Sorting is not one of them: My Games comes already ordered.

### 16.3 The live channel (online only)

One WebSocket per signed-in client for the lobby: wallet changes (a purchase granted, a refund), My Games changes (new unread, a game started or ended), profile changes (XP, rank). Each message carries the same shape as the matching call's answer, so `LOBBY.on` hands it straight to the screen. A game in play has its own channel (section 3).

### 16.4 What `LOBBY.startPurchase` does online, per platform

The screen calls `LOBBY.startPurchase(productId)` and waits. The payments adapter does the rest:

| Platform | Steps |
|---|---|
| **Web** | `POST /v1/purchases {productId, dealId}` → the server makes a Stripe Checkout session for this account → the browser goes to Checkout → back on the game → the screen shows "pending" until the webhook grants it and the live channel sends the new wallet |
| **iOS** | `POST /v1/purchases` → the server answers the App Store product id and an `appAccountToken` → StoreKit purchase → the signed transaction goes to `POST /v1/purchases/apple` → verified, granted, `finish()` |
| **Android** | `POST /v1/purchases` → Play product id and `obfuscatedAccountId` → Play Billing purchase → token to `POST /v1/purchases/google` → verified, granted, consumed or acknowledged |

Server-to-server, not called by any screen: `POST /v1/hooks/stripe`, `POST /v1/hooks/apple`, `POST /v1/hooks/google` (refunds, renewals, chargebacks).

### 16.5 In a match (for completeness; not the lobby's screens)

The game screen's gold buttons (stopwatch, heal, State Supplier) call `act('speedUp', job)`, `act('healTap', force)`, `act('supplierBuy', good, lots)` like any order (section 3.4). The deal pop-up in a match uses `LOBBY.deals('match')`. Gold and the end date in the game's top bar come from `LOBBY.wallet()` and `LOBBY.on('wallet')`.

---

### 16.6 What is built today, and what waits

**Built and working (branch `lobby`):** the main menu and profile, Find New Games (Play now starts today's game against computer nations), My Games, Archives with the end-of-game stats, the Shop's four tabs, the deal pop-up and its timing, the bottom bar, the first-visit tips, the data layer `LOBBY` with `LOBBY_LOCAL` and `PAY_OFF`, the picture table (`LOBBY_ART`, `lobbyArt()`) with placeholders. Old saves and save slots show in My Games and on the main menu card and open exactly as before.

**There but greyed, each with its reason, until the server or payments exist:** Join and the sample open games ("Multiplayer coming soon"), Create game ("A subscription perk. Needs the server."), Ranking, Social, Missions, the season and Command Pass, sign-in and profile export, every buy and Pay button, Restore purchases and Manage subscription, and the deal's buy button ("Payments are not connected yet."). Nothing charges and nothing calls out: `lobby-data.js` has no network code at all (a page test checks it).

**Not built:** the server, accounts, the payments adapters, the server adapter. Building them means writing `LOBBY_SERVER` and the payment adapters to this contract.

## 17. Questions for the owner (my default in brackets)

1. Player name changes: one free, then one every 30 days? [Yes]
2. Games at once: free 3, subscribers 10 (the shop proposal's figure)? [Yes]
3. Inactivity: warning after 3 game days, the computer plays the nation after 5, the seat is freed after 10? [Yes]
4. Join window: until game day 7 or until full; late joiners only into a computer nation at peace with at least 80% of its land? [Yes]
5. Own games: a subscriber may have 2 waiting to start at once? [Yes]
6. Clan size: 30 members, as in the shop proposal (4e)? [Yes]
7. Ended games' saves kept 30 days, the final records for ever? [Yes]
8. Spending uses free gold before bought gold? [Yes]
9. Under the gold: "Renews on (date)" while auto-renew is on, "Ends on (date)" otherwise? [Yes]
10. A store purchase cap of $100 a day per account? [Yes]
11. After a refund of gold already spent: the balance goes negative and blocks spending until it is back above zero? [Yes]
12. Web payments through Stripe with Stripe Tax (we register for tax ourselves), or through a merchant-of-record service that handles tax for a higher fee? [Ask an accountant first; Stripe if we can handle the tax registrations]
13. Subscription: the four lengths as prepaid (no auto-renew) plus auto-renew for 1 month and 1 year? Or all four auto-renewing (60 days may not exist on Google Play)? [Prepaid four plus two auto-renew]
14. Age: no accounts under 13; chat and deal pop-ups off under 16? [Yes]

## 18. Order of work when going online (a suggestion)

1. Accounts, profile, the ledger (no payments yet), the lobby endpoints of section 16 against a test server.
2. The game runner: games in isolated contexts, the tick schedule, snapshots and the order log, per-seat verdicts (rules change), seat takeover for joins and inactivity (rules change).
3. The page's network mode and the seat view (the large job, section 3.4), with its own checks: an online game and the same game run locally give the same state.
4. Push, in-game chat through the server, moderation, clans.
5. Payments: Stripe on the web first (simplest to test), then Apple and Google; refunds and chargebacks before the first real sale.
6. Lawyer and accountant review of sections 13 and 15; store questionnaires for the age rating; store submissions.
