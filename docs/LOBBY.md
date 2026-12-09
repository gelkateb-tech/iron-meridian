# The screens outside the game: design (2026-12-04)

The owner's brief (2026-12-03 21:43, then the full brief at 22:00 with the 22:28 correction) asks for the screens a player sees before entering a game, laid out like Conflict of Nations' lobby but in our own look: a main menu with the profile, Find New Games, My Games, Archives, a Shop, deal pop-ups and a bottom bar. Anything that needs accounts, a server or payments is built but inactive until we go online. The game is online-only, so these screens replace the save slots.

This document is the design for that build on branch `lobby`. It says what each screen shows on a phone and on a desktop, what works today and what stays greyed, and how the screens get their data. **Nothing here changes the rules, the save format the rules read, or the golden fingerprint.**

Read with it:
- `docs/SHOP-SUBSCRIPTION-PROPOSAL.md` (cb9cc8f): gold packs, subscription prices and names, the perks, the deal offers, the Gemini picture list. The Shop and deal screens below use its numbers. The subscription perks stay a proposal until the owner says OK.
- `docs/ONLINE-SERVER.md` (draft, not yet committed): what the server and payments need. Its section 16 is the same data layer as section 9 here; the call names in this document are the ones to keep (section 9.4).
- `docs/XP-RANKS-PROPOSAL.md` (branch `xp-ranks`, not yet approved): rank, level, XP, insignia and the local profile key `iron-meridian-profile`.
- `docs/VICTORY-POINTS.md` (D20, branch `proposals-1202`, accepted 2026-12-03, not built).

**Where I am unsure or where the owner must choose, it is in section 13 with my suggested answer.**

---

## 0. The short version

| Screen | What works today | What stays greyed until online |
|---|---|---|
| **Main menu / Profile** | Banner, profile strip (placeholder rank Recruit, 0 XP), gold (0) with "Subscribe" under it, Stats and News tiles, the current game card with **Play**, the big **Find New Games** button | Ranking, Social, Missions tiles; the season bar (Command Pass); the Officers slot is left empty |
| **Find New Games** | **Play now against computer nations** (today's game: nation picker, briefing, play) | The open-games list (sample games, "Multiplayer coming soon"), Join, Create game (subscription perk) |
| **My Games** | Every unfinished game on this device, including today's autosave and the three old save slots. **Continue** opens the game exactly as today | Games on the server, other players' unread messages |
| **Archives** | Games finished on this device from now on, plus a finished autosave found at the first start. Tap one for its end-of-game stats | XP earned (shows "—" until the XP plan is built) |
| **Shop** | Tabs Gold, Subscription, Command Pass, Looks with the proposed packs and prices, "Best offer", the "?" texts | Every pay button ("Payments are not connected yet") |
| **Deal pop-up** | The card, its timing rules (3 s on the menu; calm in a match; once per visit) and "No thanks" | The buy button |
| **Bottom bar** | Profile, Games, Shop, More | Command Pass shows a "coming with seasons" page |

**The way the screens get data:** one module, `LOBBY` (file `lobby-data.js`), with async calls. Today a **local adapter** answers them from this device's storage and saves, and a **payments adapter** answers "not connected". Going online means swapping those two adapters. The screens never read `localStorage`, saves or `S` themselves (section 9).

**Old saves are safe.** Today's autosave and the three slots are adopted where they are, with no copying, renaming or deleting. They show in My Games, and Continue opens them exactly as today's Continue campaign and Load slot do (section 10).

---

## 1. Look and layout rules for every screen

### 1.1 Style

- **Market style B** (owner, C15, 2026-12-02; the Market screen on master): a **64 px picture banner** with the title in white capitals over dark art (`.mk-ban`), a **tab row of equal tabs** with an icon over an uppercase caption on the dark teal-slate band (`.mk-tabs`, `#24343b`), and our brushed-metal panels (`--pnl`, `--edge`).
- **Icons:** the glossy Style 2 look (ART-8: shine, light rim, thin navy outline, three-quarter view). The Style 2 icon files are not on this branch yet, so every icon slot uses the game's existing code-drawn icon (`icon()`) behind the picture table (section 11), and the Style 2 pictures drop in later.
- **Colours** (existing tokens, no new palette): `--bg` near-black base; `--pnl` panels; `--accent` teal-cyan (`#4fd0de`) for tabs, progress bars, secondary buttons and links; **our gold** only for gold amounts, the gold tile and the Shop tab; `--ok` green only for "Active"; red only for count badges and the one main call to action (Find New Games). White for main text, `--muted` for second lines.
- **Fonts:** `--display` (Big Shoulders Display) for titles and big numbers, `--body` (Barlow) for text, `--mono` for small counters and dates.
- **Greyed means greyed everywhere:** 45% opacity, no hover, a small lock or "soon" tag, and a reason line when tapped ("Multiplayer coming soon", "Needs the server", "Payments are not connected yet"). A greyed button is never silent: a tap shows its reason in a small toast.
- **Original art only.** CoN's screenshots were used for layout and roles; none of their art, names or wording is copied, and the pictures stay outside the repo.

### 1.2 Phone first, then desktop

- **Phone (the references' format, 360 to 430 px wide):** one column, 16 px side margins (CoN's 3.5%), safe areas from `env(safe-area-inset-*)`, every tap target at least 44 px tall. Blocks stack top to bottom in the order of each screen's table. The bottom bar is fixed at the bottom; the content scrolls between the top bar and the bottom bar.
- **Desktop (900 px wide and more):** the same blocks in the same order inside a **centred frame up to 1,120 px wide**. The banner and the top bar run across the frame. Below them, **two columns**: the left column (420 px) holds the profile, the button row, the season bar, the current game card and Find New Games; the right column holds a short My Games list and the News feed, where CoN's phone screen has only empty art. The bottom bar stays at the bottom of the frame, its five tabs centred, each at most 150 px wide. Lists (open games, My Games, Archives) become two cards per row; the Shop shows three cards per row instead of two.
- **Sideways phone (wider than 700 px, under 500 px tall):** the desktop two-column layout, with the bottom bar turned into a left rail, the way the in-game dock already moves (`--dockw`).
- **The war-room background** (`assets/art/menu-background.webp`) stays behind every lobby screen, darkened, as on today's start screen. The three.js globe (`#menuGlobe`) stays on the main menu only, behind the empty space below Find New Games on a phone and in the right column on a desktop. It is not shown on the other lobby screens, to save battery.

### 1.3 The top bar (every lobby screen except the main menu)

The owner (21:43, item 4): "A top bar on all three: my player name, rank insignia and XP bar ..., gold, plus Settings and Profile."

| Left | Middle | Right |
|---|---|---|
| Rank insignia (24 px), player name, "Lv 1" | A thin XP bar (4 px, teal) under the name, to the next level | The gold chip (gold icon, amount; tap: Shop > Gold), under it the subscription line ("Ends 12 Feb 2027" or "Subscribe"), a **Settings** gear, a **Profile** button (the player's flag or emblem; tap: the Profile tab) |

On a phone the top bar is 56 px tall; the subscription line sits under the gold amount in 10 px text, as CoN puts the date under the gold. On the main menu the full profile strip (section 2) takes this place.

---

## 2. Main menu / Profile (the Profile tab; like picture 1)

### 2.1 Phone, top to bottom

| # | Block | Height (share of a phone screen) | What it shows | Today |
|---|---|---|---|---|
| 1 | Safe area | to 6% | Empty, `--bg` | |
| 2 | **Banner** | about 10% | Our banner picture (slot `menu-banner`), full width. **Top left:** the season emblem (slot `season-emblem`), about 13% wide, greyed while there are no seasons. **Right column, about 25% wide, two stacked tiles:** (a) the **gold tile**, filled with our gold, the gold icon and the amount in big white digits with a dark outline; (b) under it a thinner tile, dark with a gold outline, holding the **subscription badge** (slot `sub-badge`, with a small green dot while active) and **"Ends 12 Feb 2027"** | Gold tile shows **0**. The subscription tile shows a muted **"Subscribe"** (no date). A tap on either opens the Shop on that tab |
| 3 | **Profile strip** | about 4.5% | The rank insignia (32 px), the **player name** in bold white capitals, the **rank name** under it in small cyan capitals, and an **XP bar to the next level** across the strip's lower edge with "0 / 50 XP" at its right end (CoN has no bar here; the owner asked for one). At the far right: the **Settings** gear | Placeholder: **Recruit, level 1, 0 / 50 XP**, insignia from the placeholder function (section 2.4). The name is "Commander" until the player sets one (a tap on the name opens a small rename box) |
| 4 | **Feature buttons** | about 8.5% | Square tiles on a faint hex pattern: **Stats, Ranking, Social, News, Missions**. Each tile: teal glossy fill, white pictogram, white capital caption under it. Red count badges can sit on the top-right corner of any tile | **Stats** works (this device's record, 2.3). **News** works (the build's own news list). **Ranking, Social, Missions** are greyed with a lock ("Needs the server") |
| 5 | **Season block** | about 10% | Line 1: season name and chapter; line 2: countdown ("41 days 6 hours left"). A red dot at the far right when a reward waits. Under it: a tier medal (hexagonal), a **striped teal progress bar** with "80 / 100" inside it, a ▶ chevron and the **tier number** in a bracket box | **Greyed as a whole**, with one line over it: "Command Pass: coming with seasons". Values shown: "Season 1", no countdown ("—"), "0 / 100", tier "[ 1 ]" |
| 6 | **Current game card** | about 9.5% | A dark slate panel, 16 px from each side. Left: the **map thumbnail** (slot `map-world64`), about 17% wide. Middle: the **map name** in bold capitals ("WORLD WAR III"), the **game line** ("Offline game vs computer" today; the game's number online), **players joined / total** with a people icon ("1 / 68"), the **game day** with a calendar icon ("Day 22") and the **time to the next day** with a clock icon. Right: a **Play** button (secondary style: teal, ▶, about 23% wide) | Works: the game this device played last (section 2.2). With no game: the card shows "No game yet" and the Play button becomes "Start a game", which opens Find New Games |
| 7 | **Find New Games** | about 6% | Full-width button, 16 px from each side: our strongest call to action, a deep red gradient (`--danger` to a darker red) with a light rim and glow, huge white capitals | Works: opens Games > Find New Games |
| 8 | Background | the rest | The war-room art and the globe. Nothing to tap | |
| 9 | **Bottom bar** | about 5% | Section 7 | |

**Room for Officers.** The owner: "No Officers button. Officers come in a later season (season 2 to 4) ... and leave room for the button then." The button row is laid out on a **six-column grid**; the five tiles take five columns and are centred, so a sixth tile (Officers) later takes the sixth column with no change to the tile size or the screen. The line "Officers: a later season (season 2 to 4); the main menu keeps room for the button" is added to `LATER.md` with the owner's words.

**Settings from here:** the gear in the profile strip, and More > Settings (section 7).

### 2.2 Which game the card shows

- The card shows **the game that needs the player most** (the first entry of My Games, section 4.2). With one game, that is the one game.
- **Players joined / total:** today "1 / 68" (one person, 67 computer nations); online, the seats taken.
- **Time to the next day:** online, the real time until the game's next midnight ("19h 6m"). Today the local game only runs while it is open, so the card says how long the next day takes at normal speed and that the clock waits: "Next day in 3 min of play" (at 1x a game hour is 15 seconds, so the rest of the day is `(24 − hour mod 24) × 15 s`).
- **Unread count:** a red badge on the card's thumbnail when the game has messages, offers or war declarations waiting (section 4.3).
- **Play** does exactly what today's Continue campaign does (section 8.3).

### 2.3 Stats (works today, from this device)

A sheet with the device's record from Archives: games played, won, lost, defeated; best placing; total provinces taken, enemy units destroyed, units lost; the longest game in days. Online, the same sheet reads the account's record. A line at the bottom: "Your record on this device. With an account it follows you."

### 2.4 The rank placeholder

All rank, level, XP and insignia come through **one function**, `rankOf(profile)`, which returns `{n, name, level, xp, xpLevel, xpNext, insignia(size)}`. Until the XP and ranks plan is built it returns **Recruit, level 1, 0 XP, next level at 50 XP** (the plan's first two levels), and `insignia` draws a plain olive stripe in code with a small "placeholder" mark in test builds. When the XP plan is approved, `rankOf` reads its profile and `rank-insignia.js`, and nothing else changes.

### 2.5 Desktop

The banner runs across the frame (gold and subscription tiles at its right end). Left column: profile strip, button row, season block, current game card, Find New Games. Right column: **My Games** (up to 4 rows, "See all" opens the Games tab) and **News** (the three newest posts with their pictures). The globe sits behind the right column.

---

## 3. Find New Games (Games tab, second segment)

The Games tab has three segments at the top, in the market style B tab row: **My Games · Find New Games · Archives**. The big button on the main menu opens this segment.

### 3.1 Phone, top to bottom

| # | Block | What it shows | Today |
|---|---|---|---|
| 1 | Top bar | Section 1.3 | |
| 2 | Segment tabs | My Games · **Find New Games** · Archives | |
| 3 | **Play now** card | A wide card in our accent: "Play now against computer nations", one line under it ("World War III · 68 nations · you choose your nation and difficulty"), a primary **Play now** button | **Works.** Opens today's nation picker (section 3.3) |
| 4 | **Filters** | Two chip rows. **Speed:** Any · 1x · 2x · 4x. **Players:** Any · up to 10 · 11 to 30 · 31 to 68. Chips are teal when chosen | Work on the sample list (they filter it), so the filter logic is tested now |
| 5 | **"Multiplayer coming soon"** note | A slim banner over the list: "Multiplayer coming soon. These are sample games: you cannot join them yet." | Shown while `LOBBY.status().online` is false |
| 6 | **Open games list** | One card per game: the **map thumbnail**, the **map name**, **players joined / total** ("41 / 68"), the **game day** ("Day 3"), the **speed** ("4x"), the **time left to join** ("Joining closes in 2d 5h"), and a **Join** button at the right | **Four sample games, greyed** (section 3.2). Join is disabled; a tap shows "Multiplayer coming soon" |
| 7 | **Create game** | A full-width outlined button at the end of the list, with the subscription badge: "Create your own game". A tap opens a form (map, speed, number of players, private with a code, gold-free switch) | **Greyed**, with the line "A subscription perk. Needs the server." The form is built and opens greyed, so its layout is checked now |
| 8 | Bottom bar | | |

### 3.2 The sample games (local adapter)

All four use the only map players have, World War III (`world64`), and are clearly marked "Sample":

| Map | Players | Day | Speed | Joining closes in |
|---|---|---|---|---|
| World War III | 41 / 68 | 3 | 4x | 2d 5h |
| World War III | 12 / 68 | 1 | 1x | 6d 20h |
| World War III | 60 / 68 | 6 | 1x | 18h |
| World War III | 27 / 30 (a smaller game) | 2 | 2x | 1d 2h |

The fourth shows that a game may have fewer seats than nations (the rest are computer nations). The data layer, not the screen, marks every sample `enabled:false, why:'offline'`.

### 3.3 Today's start: a game against computer nations

**Play now** keeps today's flow, unchanged inside:
1. The nation picker (`showPicker`, "Choose your nation", search box, AI difficulty, the win-condition text, **Lead <nation>**). It gets a **Back** button to the lobby at its top left.
2. **Lead <nation>** (`begin`) makes the new game as today, **except** that it no longer calls `clearSave()`: the new game gets its own game id and storage key (section 10), so any other game on this device is kept.
3. The title briefing (`showBriefing`) with **Start campaign**, then the camera fall into the map (`start`: `hudIntro`, `flyHome`, `setSpeed(1)`).
4. If this device already has 3 unfinished games started from the lobby (section 10.4), Play now first says: "You have 3 games in progress on this device. Finish or delete one to start another." with a button to My Games.

Online, Play now becomes "Quick join": `LOBBY.startGame({speed, players})` joins the best open game for the chosen filters. The button and the card stay the same.

### 3.4 Desktop

The filters move to a column on the left (220 px); the list shows two cards per row; Play now and Create game sit above the list.

---

## 4. My Games (Games tab, first segment)

### 4.1 Each row

| Left | Middle | Right |
|---|---|---|
| **My nation's flag** (from `flags.webp`), 40 px, with a red **unread badge** on its corner | Line 1: nation name and map ("Brazil · World War III"). Line 2: **Day 22**, **VP 31 / 185**, **Rank 4 of 52**. Line 3 (small, muted): why it is at this place in the list ("War declared on you", "2 offers waiting", "Last played 2 h ago"), and "Offline game vs computer" today | **Continue** (primary). A "⋯" button with: Rename, Delete (section 10.6) |

- **VP and rank** come through one function (section 4.4), so they follow D20 when it is built.
- A game that has ended but whose end screen the player has not seen yet shows **"Ended: see the result"** instead of VP and rank, and its button says **Result**. Once the end screen has been seen, the game moves to Archives.
- An old save slot shows "(saved copy)" after its nation name when it is an earlier copy of another listed game (section 10.3).
- **Empty state:** "No games yet." with a **Find New Games** button.

### 4.2 "Ordered by what needs me most": the rule

Each game gets a need level, then the list sorts by level (highest first), then by the count inside the level, then by the time last played (newest first).

| Level | Needs me because | Counted from | Today (local) |
|---|---|---|---|
| 6 | **Under attack now:** a battle in my land or with my forces, or an enemy missile flying at my land | the server's live view | Online only (a local save holds no live battles: `saveJSON` stores `battles:[]`) |
| 5 | **War declared on me**, not yet answered | `S.decl` entries with `to === 0` | Yes |
| 4 | **Ended, result not seen** | `over` set and the end screen not yet seen | Yes |
| 3 | **Offers waiting** (they expire) | `S.offers`, leaving out muted senders (as `dpWaiting()`) | Yes |
| 2 | **Unread messages** | `S.unread`, leaving out muted people (as `unreadAll(0)`) | Yes |
| 1 | **The clock ran while I was away** (online: game hours since I last looked; nothing ready to order: an empty build queue, finished research) | the server | Online only |
| 0 | Nothing waiting | | Yes: sorted by last played |

The unread badge on a row is the same count as the in-game Diplomacy badge: offers waiting + war declarations on me + unread messages. From a saved game:

```
unread = sum(save.unread[k] for k not muted) + (save.offers || []).filter(o => !save.mute?.[o.from]).length + (save.decl || []).filter(d => d.to === 0).length
```

Dispatches, battle reports and morning papers are not counted: their "read" mark is a page variable (`seenHour`) that the save does not hold. The lobby keeps the last hour seen per game in its own record (section 10.2), so a later build can add "new dispatches" without changing the save.

**The order is computed by the data layer** (`LOBBY.myGames()` returns the list already sorted, each item with `need:{level, count, reason}`). Online, the server computes it the same way, with levels 6 and 1 filled in. The screen only draws.

### 4.3 What Continue does

Exactly today's Continue campaign (section 8.3): load that game's save, `restore`, close the menu, `hudIntro`, `flyHome`, `setSpeed(1)`, and `endOnLoad`. If that game is already the one in memory (the player came back to the lobby from it), Continue skips the load and only closes the lobby.

### 4.4 VP and rank: one function

`gameMeta(save)` in `lobby-data.js` reads a save object (the live `S` or a parsed save; both have the same fields) and returns `{day, vp, vpNeed, place, of, unread, need, over, result}`. Today:
- **VP** = land provinces held: the count of `save.owner[p] === 0` (sea is −2, neutral −1). `owner` stays a full array even in packed world64 saves. **VP needed** = `landNeed(0)` (the game's win line), which needs the map, so the page stores it in the game index at every save. An old save that has not been opened since the lobby build shows "VP 31" without the target until it is opened once.
- **Rank** = from the last row of `save.hist` (one row per game midnight): row `n[i] = [score, provinces, power, cash]` or `null` for a dead nation. Rank = 1 + the number of living nations whose score is higher than the player's. "of" = the number of living nations. A dead player has no rank ("—").
- **Day** = `Math.floor(save.hour / 24) + 1`.

When D20 is built (city VP 4/5/6, capital +5, solo target 1,800), only `gameMeta` changes. When the server is on, the server sends the same fields.

### 4.5 Desktop

Two cards per row; the right side of each card also shows a small score line (the game's `hist` scores) like the end screen's chart, if there is room.

---

## 5. Archives and the end-of-game stats (Games tab, third segment)

### 5.1 Each row

| Left | Middle | Right |
|---|---|---|
| Flag, with a coloured band: green **Won**, amber **Lost**, red **Defeated** | Line 1: **date it ended** ("3 Dec 2026") and nation ("Brazil"). Line 2: **final VP** ("VP 190 / 185"), **placing** ("1st of 12"), **XP earned** ("+0 XP", or "—" until the XP plan is built) | A ▶ chevron: tap to open its end-of-game stats |

Newest first. **Empty state:** "No finished games yet. Finished games on this device are kept here."

**The three results** (from the rules' verdict, `rules/state.js` `verdict`):
- **Won:** `S.over === 'win'` (alone, or with the coalition: "Won with the coalition").
- **Defeated:** `S.over === 'lose'` and my nation is gone (lost its last city).
- **Lost:** `S.over === 'lose'` and my nation is still alive: a rival or a rival bloc reached the target (`overReason` names them).

### 5.2 The end-of-game stats view

The same screen as today's end screen (`showEnd`), drawn from the archive record instead of the live game:
- the **Victory** or **Defeat** band with its picture (`moment-victory.webp`, `moment-defeat.webp`), the flag, the reason text;
- the **8 tiles**: Days, Provinces taken, Enemy units destroyed, Units lost, Peak army, Technologies, Rare materials into research, Best rank;
- the **biggest battle**;
- the **score chart** (my score per day, up to 100 points);
- **final standings**: the top 10 nations by score, and my line if I am lower;
- **XP earned** (placeholder "—");
- buttons: **World statistics** (only for the last finished game, whose full save is kept; for older games it is greyed: "Kept for your last finished game only"), **Replay** (every finished game with a replay record, section 10.8; greyed "No replay for this game." for games finished before records were kept), and **Back**.

Each Archives row also has its own **Replay** button beside it (section 10.8), so a finished game plays in one tap.

Online, `LOBBY.archive(id)` returns the same record from the server.

---

## 6. Shop (the Shop tab; like pictures 3, 4 and 5)

Prices, packs, names and texts are those of `docs/SHOP-SUBSCRIPTION-PROPOSAL.md` and are still waiting for the owner's OK. The screen reads them from `LOBBY.shopCatalogue()`, so a change of price is a data change, not a screen change.

### 6.1 Phone, top to bottom

| # | Block | What it shows |
|---|---|---|
| 1 | Top bar | Section 1.3 (the gold chip is the brightest thing on the screen, as in CoN) |
| 2 | **Shop banner** | The market style B banner, 64 px: "SHOP" in white capitals over our shop header picture (slot `shop-header`: a gold vault in our war room), a close button only when the Shop was opened from inside a match |
| 3 | **Tabs** | Four equal tabs, icon over caption: **Gold · Subscription · Command Pass · Looks**. The chosen tab is lighter. (CoN uses two rows of tabs; we have four tabs, so one row) |
| 4 | **Deals strip** | A gold button "Offers" with a red "!" badge when a deal is running; a tap shows the deal card (section 7). Hidden when no deal runs |
| 5 | **Tab content** | 6.2 to 6.5 |
| 6 | **Pay bar** | Fixed above the bottom bar: on the left, the chosen item in a dark tag ("1,200 GOLD", "30 DAYS WAR CABINET"); in the middle, a wide gold button "Pay $9.99". **Today the button is greyed** and reads "Pay $9.99"; under it: "Payments are not connected yet." |
| 7 | Bottom bar | Shop highlighted |

### 6.2 Gold tab (picture 3)

- A "?" button at the right of the tab content's first line opens the gold text (proposal 1.3: what gold buys, what it never buys, no random boxes).
- **Two cards per row** (three on a desktop). Each card: the **gold amount** at the top in big gold digits ("1,200 GOLD"); the **pack picture** in the middle, growing with the amount (slots `gold-1` to `gold-6`: one bar, two bars, small stack, big stack, crate, two crates); the **bonus ribbon** ("+20%") on the card's corner; the **price tag** at the bottom in our own tag shape (navy with a gold edge, not CoN's red tag): "$9.99".
- The six packs: $0.99 = 100, $4.99 = 550, $9.99 = 1,200, $19.99 = 2,500, $49.99 = 6,500, $99.99 = 14,000.
- **"Best offer"** label over the $99.99 card (the most gold per dollar).
- A tap chooses the card (teal glow), and the pay bar shows it.
- Today the price tags show the proposed USD prices from the catalogue file. Online they show the store's local price (`price.text`).

### 6.3 Subscription tab (pictures 4 and 5)

- **Header panel:** the name (proposed: **War Cabinet**) in white capitals, under it in brackets **"[ Active, ends on 12 Feb 2027 ]"** in green, or **"[ Not active ]"** in grey. A **"?"** box at the right opens the perks text (6.3.1).
- **Four cards, two per row:** 30, 60, 186 and 365 days. Each card: the length in big gold digits ("30 DAYS"), "WAR CABINET ACCESS" under it, the **badge** (slot `sub-badge`, one picture for all four; the length is printed in code), and the price tag: $7.99, $11.99, $23.99, $39.99. **"Best offer"** over 365 days.
- The pay bar: "30 DAYS WAR CABINET" and "Pay $7.99", greyed.
- Under the cards, two greyed text buttons for later: **Restore purchases** (Apple requires one) and **Manage subscription**.

#### 6.3.1 The "?" perks text (draft; the perks are a proposal and are not built in the game)

> **War Cabinet**
> - **Longer queues:** up to 4 units and 4 buildings queued in each city.
> - **Fire modes:** Aggressive, Offensive, Return Fire and Shoot on Sight. (Default and Hold Fire are free for everyone; owner, 4 December.)
> - **Rally point extras:** rally points for ships and aircraft, one per kind of unit, and joining a force on arrival.
> - **Artillery targets:** choose what your artillery fires at first.
> - **Your own games:** create games with your own map, speed and players. *(with multiplayer)*
> - **Clans:** create and lead a clan. *(with multiplayer)*
> - **More games at once:** 10 instead of 3. *(with multiplayer)*
> - **The War Cabinet chat.** *(with multiplayer)*
>
> Computer nations never get these. Everyone can win without them. Each purchase adds days to your end date; nothing renews by itself.

The perk list comes from the catalogue (`sub[i].perks`), so the owner's changes to the proposal only change data.

### 6.4 Command Pass tab

The Command Pass banner (slot `pass-banner`), "Command Pass: coming with seasons", a short line on what it will be (a free track and a paid track of season rewards, earned by playing), and a greyed preview of the first five tiers. Nothing to buy. The pay bar is hidden.

### 6.5 Looks tab

"Looks: coming later. Flags, frames and badges, bought with money or earned by playing. Never with gold, never changing play." No items. The pay bar is hidden.

### 6.6 Desktop

The banner and the tabs run across the frame; three cards per row; the pay bar sits under the cards inside the frame instead of fixed.

---

## 7. The deal pop-up (like picture 2)

### 7.1 The card

- The screen behind is **dimmed to about 40% brightness** (no blur) and cannot be tapped.
- The card is **centred, about 62% of the phone width** (at most 420 px on a desktop), about half the screen tall, a little above the centre. Its whole background is the deal's picture (slots `deal-gold`, `deal-starter`, `deal-sub`), darkened at the top for the text.
- Inside, top to bottom:
  1. **Headline**, bold white capitals ("GOLD WEEK").
  2. **One line** of sentence-case text ("More gold on any pack while it lasts.").
  3. **Countdown**, very large white digits ("23h 59m", or "9m 34s" under an hour). It ticks every second.
  4. **Hero picture** (part of the deal picture).
  5. **The offer** on a ribbon in our red: the largest text on the card ("+30%").
  6. **Buy button**, gold, our dark capitals, short enough to fit ("GET +30% GOLD"). **Today greyed**, with "Payments are not connected yet" under it.
  7. **"No thanks"**, plain white text, centred at the bottom.
- Unlike CoN's card, it also closes with the Back key, Esc, or a tap outside, so it never traps anyone. There is still no close X: "No thanks" is the clear way out.

### 7.2 When it shows

The owner: "never straight away: after a short delay (about 3 seconds on the menu, and in a match only once the map has loaded and nothing urgent is happening, like a battle or a war warning). At most once per visit, so it doesn't annoy. Not again until the next time I open the game."

**Test pages:** an automated page (`navigator.webdriver`, test builds only) counts the deal as already shown, so the old page tests run as before with no card over them; a test that checks the deal opens the page with `?deals=1`. The public build has no such flag.

**A visit is one page load.** A flag in memory (`DEAL_VISIT`) is set the moment a deal card shows. It is never stored, so the next opening of the game is a new visit. After "No thanks", after buying, or after the card closes any other way, no deal shows again in this visit.

**On the main menu:** a 3-second timer starts when the main menu is shown and stays shown. If the player leaves the main menu before 3 seconds, the timer stops, and starts again (from 0) the next time the main menu shows. It does not start while the first-visit tips are showing (section 8), during the tutorial, or while any other sheet is open.

**In a match:** the timing hook (the only change inside the game screens besides the way in and out) checks once a second, and shows the card when **all** of these have held for **10 seconds in a row**:

| Condition | How the page knows |
|---|---|
| The map has loaded | `booted`, `S.started`, the camera fall has ended (`camFly === null`), the HUD intro has ended (no `hud-intro` class on `body`), and at least 20 s have passed since the game opened |
| No sheet or pop-up is open | `$('modal').hidden` and no first-time tip, no tutorial (`TUT` null) |
| The game is not over | `!gOver()` |
| No battle involving me | no province in `S.battles` where I have a force or which I own |
| No war warning | no war-warning sheet in the last 60 s (`modalKind === 'war'` records the time), and no war declaration on me waiting (`S.decl` with `to === 0`) |
| No missile coming at me | no missile in `S.inflight` owned by someone else and aimed at my land (`S.owner[m.to] === 0`) |
| No bad news just now | no toast of kind `bad` in the last 10 s |
| Not a new player's first game day | for a player with no finished game, not before day 2 (proposal question 8) |

If it never becomes calm, the deal simply does not show in this visit. Opening the deal card in a match pauses the clock like any sheet (`openModal` already does this) and closing it restores the speed. Online the clock cannot pause, so the card shows only under the same calm rules.

### 7.3 How a deal is chosen

`LOBBY.deals(where)` (`where` = `'menu'` or `'match'`) returns the deals this player may see, already in order; the screen shows the first one. The rule (the server applies it online; the local adapter applies it today to one sample deal):
1. Never a deal for something the player cannot buy (no subscription deal while the subscription is active; no deal at all for a player the age rules exclude).
2. **Starter offer** first, if the account is under 7 days old and never bought it.
3. Then the **subscription deal**, if the player never had the subscription and has finished at least one game.
4. Then the **gold bonus** (+30%), at most one a week.
5. A deal dismissed with "No thanks" is not shown again for 24 hours, then may come back while its countdown runs.
6. **The countdown starts the first time the deal is shown** and does not restart: the lobby keeps the first-shown time (`LOBBY.dealSeen(id, 'shown')`).

Today the local adapter returns the **gold bonus** sample deal, with `enabled:false, why:'payments-off'`, so the card, the timing and "No thanks" all work and the buy button is greyed.

---

## 8. The bottom bar, first visit and the way in and out

### 8.1 Bottom bar (all lobby screens)

Five equal tabs separated by thin lines, each an icon over a sentence-case label; the chosen tab has a lighter fill.

| Tab | Opens | Today |
|---|---|---|
| **Profile** | The main menu (section 2) | Works |
| **Games** | My Games, Find New Games, Archives (segments) | Works. A red badge = the total unread of My Games |
| **Shop** | Section 6 | Works (pay buttons greyed). **Always gold**: gold icon and gold label |
| **Command Pass** | The season page ("coming with seasons") | Built, nothing to do |
| **More** | A list (below) | Works |

**More holds:** Settings (today's settings sheet, without the old Save slots block, which became My Games); Help and controls; Replay the tutorial; Achievements; Sign in (greyed: "Accounts come with multiplayer"); Export / import profile (from the XP plan); Privacy and terms (placeholder text until the lawyer's version); Credits; the build number ("Dev Build v79").

### 8.2 First visit

The owner (22:00): "A new player lands on the main menu the first time, with the tutorial tips." Returning players land on the main menu too.

- **Every start** of the game lands on the **main menu** (Profile tab). The old rule in `start()` ("a save: the title briefing; no save: the nation picker") goes. The background game that `start()` makes for the globe stays as today.
- **A new player** is one with none of: a lobby record (`iron-meridian-lobby`), a save (`iron-meridian-save-v5`, any `iron-meridian-slot-N`, any `iron-meridian-game-*`), achievements, seen first-time tips (`SET.tipSeen`), or the tutorial mark (`iron-meridian-tutorial`). Anyone with any of these is a returning player and sees no tips, so no current tester is shown the tips again.
- **The tips** (three, one after another, each pointing at its block with a teal outline, "Next" and "Skip tips"):
  1. On Find New Games: "Start here. Your first game is against computer nations."
  2. On the current game card: "Your games show here. Play takes you back in."
  3. On More: "Settings, help and the tutorial are here."
- After the tips, **Find New Games > Play now** for a new player starts the game **paused with the step tutorial** (the `start-tut` action that exists today but has no button) instead of Start campaign. The briefing shows two buttons: **Play with the tutorial** (first) and **Skip the tutorial**.
- The lobby writes `firstVisit` and `tipsDone` into its own record. The unread `iron-meridian-tutorial` key becomes "has done the tutorial" and is read by this check. (The test `.test/mk-click.js` sets a different key, `iron-meridian-tut`; it is corrected to the real key.)

### 8.3 The way into a game

Play (main menu card) and Continue (My Games) both run today's `continue` path for that game: load its save (`LOBBY.openGame(id)` returns `{mode:'local', save}`), `restore`, `closeModal`, `dtWorker`, `capLotsNow`, `hudIntro`, `flyHome` (the 2-second camera fall), `setSpeed(1)`, `endOnLoad`. If `restore` refuses the save (a newer version), the lobby shows `restore.why` on that row and leaves the save untouched.

### 8.4 The way out of a game

- The in-game Help's "New campaign…" becomes **"Main menu"**, and the in-game Settings gets a **Main menu** row. Both save first (`save()`), stop the clock and open the lobby. The game stays in memory, so Continue from the lobby returns to it at once.
- The end screen keeps its four buttons in today's order (`newgame`, `stats-open`, `replay-open`, `resume`); `newgame` ("New game") now opens Find New Games instead of the picker, and the game is written to Archives first (section 10.5).
- Nothing else in the game screens changes.

---

## 9. The data layer: `LOBBY`

### 9.1 The rule

Every lobby screen reads and changes data **only** through `LOBBY` (file `lobby-data.js`, next to `fx.js`, loaded by `index.html` and copied by `tools/mkpage.sh` and `tools/build.js` like the other root scripts). It holds no DOM code and never touches `S`; the page passes it what it needs (section 9.3). `LOBBY` has two adapters with the same calls and the same answers:

- **data adapter:** `LOBBY_LOCAL` today (this device: `localStorage` and the saves); `LOBBY_SERVER` later (HTTPS and one live channel).
- **payments adapter:** `PAY_OFF` today (every call answers `{ok:false, why:'payments-off', text:'Payments are not connected yet.'}`); later the web (Stripe), iOS (StoreKit) or Android (Play Billing) adapter.

Switching on means one line at start-up, `LOBBY.use({data: LOBBY_SERVER, pay: PAY_WEB})`. **No screen changes.**

**Every call returns a promise of plain data.** An expected refusal is an answer, never an exception: `{ok:false, why, text}`, with `why` one of `offline`, `payments-off`, `sub-needed`, `limit`, `closed`, `full`, `not-enough-gold`, `pending`, `storage-full`, `error`. **Every list item and button carries its own `enabled` and `why`**, so a screen greys out what the data says, with the data's reason, and never checks "are we online" itself.

### 9.2 The calls

| Call | Answer (fields the screens use) | Today (local adapter) | Online (server adapter) |
|---|---|---|---|
| `status()` | `{online, signedIn, payments, build}` | `{online:false, signedIn:false, payments:false}` | from the server |
| `profile()` | `{id, name, flag, rank:{n, name, level, xp, xpLevel, xpNext}, record:{games, won, lost, defeated, best}, firstVisit}` | the name from the lobby record, the rank from `rankOf()` (placeholder), the record from Archives | `GET /v1/me` |
| `setName(name)` | `{ok}` or a refusal | stored on the device | unique, filtered by the server |
| `wallet()` | `{gold, sub:{active, ends, name}\|null, pass:null}` | `{gold:0, sub:null, pass:null}` | the server's ledger |
| `seasons()` | `{active, name, chapter, ends, tier, points, need, claim}` | `{active:false, name:'Season 1', tier:1, points:0, need:100, claim:false}` | the season service |
| `news()` | `[{id, date, title, text, image, link}]` | a list built into the page (the latest Dev Build notes) | `GET /v1/news` |
| `openGames({speed, players})` | `{note, list:[{id, map:{key, name, thumb}, seats:{taken, total}, day, speed, joinEnds, enabled, why}]}` | the 4 samples (3.2), all `enabled:false, why:'offline'`, `note:'Multiplayer coming soon'` | `GET /v1/games/open` |
| `startGame(opts)` | `{ok, gameId, local}` | makes a new game id and storage key and answers `{ok:true, local:true}`; the page then runs the picker (3.3). Refuses with `limit` at 3 games, `storage-full` when space is short | joins the best open game |
| `createGame({map, speed, seats, private, goldFree})` | `{ok, gameId, invite}` | `offline` | the server checks the subscription |
| `joinGame(id, pick)` | `{ok, gameId}` | `offline` | `POST /v1/games/{id}/join` |
| `myGames()` | `[{id, map, nation:{name, color, flag}, day, vp, vpNeed, place, of, unread, need:{level, count, reason}, over, local}]`, already in "needs me most" order | from the game index (section 10) | `GET /v1/me/games` |
| `openGame(id)` | `{ok, mode:'local', key, save}` or `{ok, mode:'online', channel}` | reads that game's save | opens the game's channel |
| `deleteGame(id)` | `{ok}` | section 10.6 | leaves the game |
| `archives()` | `[{id, ended, nation, result, vp, vpNeed, place, of, xp}]` | from `iron-meridian-archive` | `GET /v1/me/archives` |
| `archive(id)` | the full record (5.2) | from `iron-meridian-archive` | `GET /v1/me/archives/{id}` |
| `shopCatalogue()` | `{gold:[{id, gold, bonus, image, best, price}], sub:{name, perks, list:[{id, days, image, best, price}]}, pass, looks}`; `price` = `{text, amount, currency}` | the proposed packs from a table in `lobby-data.js`, `price.text` the proposed USD price, every item `enabled:false, why:'payments-off'` | the server's catalogue, prices from the store |
| `startPurchase(productId, {dealId})` | `{ok:true, status:'granted'\|'pending'}` or a refusal | the payments adapter: `payments-off` | the platform's purchase flow |
| `restorePurchases()`, `manageSubscription()` | `{ok}` | `payments-off` | the store |
| `deals(where)` | `[{id, image, title, line, offer, productId, ends, price, enabled, why}]` | the gold-bonus sample, `enabled:false, why:'payments-off'` | `GET /v1/deals` |
| `dealSeen(id, 'shown'\|'dismissed')` | `{ok}` | kept in the lobby record (first shown, last dismissed) | `POST /v1/deals/{id}/seen` |
| `signIn(method)`, `signOut()` | `{ok}` | `offline` | accounts |
| `on(event, fn)` | events `wallet`, `games`, `profile`, `news` with the new answer | fired after a local save, a game ending, a rename | the live channel |

**What the screens decide themselves:** when the deal shows (section 7.2), the first-visit tips, the filter chips' look, the bottom bar. Sorting is not one of them: My Games comes sorted.

### 9.3 How the page tells the data layer about the game

`LOBBY_LOCAL` must not reach into `S`, so the page calls it at three moments:
- `LOBBY.local.saved(gameId, key, meta)` after every `save()`, with `meta = gameMeta(S)` (section 4.4). This keeps My Games up to date without parsing saves.
- `LOBBY.local.ended(gameId, record)` from `IM.on('over')`, with the archive record built from `S` (section 10.5).
- `LOBBY.local.seen(gameId, hour)` when the player leaves a game, for the "last seen" hour.

Online these three are not called: the server knows.

### 9.4 Names to keep

The draft of `docs/ONLINE-SERVER.md` (section 16) named some calls differently: `me` = `profile`, `catalogue` = `shopCatalogue`, `buy` = `startPurchase`, `deal` = `deals` (one deal there, an ordered list here). **The names in this document are the ones built**, and the committed `docs/ONLINE-SERVER.md` uses them. Its endpoints, error codes and live channel are the same.

### 9.5 Checks for the data layer

- A Node test (`.test/lobby-layer.js`; not `lobby-data.js`, because `tools/mkpage.sh` copies the root `lobby-data.js` into `.test/`) runs every call on the local adapter with a fake `localStorage`, and checks every answer has the documented fields, every greyed item has a `why`, and nothing throws. It also checks the file has no DOM, no `localStorage` and no network code.
- A second adapter, a fake server (test only, written inside `.test/lobby-screens.js`, not shipped), answers like an online server (open games enabled, a wallet with gold and an end date, payments "pending"). The page tests open every screen with it and check that the screens show it **with no screen change**: Join enabled, the date under the gold, a pay button that waits. This is the proof that "switching on only means connecting".
- `tools/split-lint.js` is for the rules files and stays as it is; the no-DOM check of `lobby-data.js` is in `.test/lobby-layer.js`.

---

## 10. Several games and finished games on this device

### 10.1 Today

There is one live game (the autosave `iron-meridian-save-v5`), three manual snapshots (`iron-meridian-slot-1` to `-3`, written over the autosave when loaded), and a new game wipes the autosave with no warning (`begin` calls `clearSave()`). Saves have no game id. A finished game stays only until the next new game. About 250 KB for a new 68-nation game; it grows with `S.hist` (up to 200 days), `S.rec` (the replay) and the logs. A browser gives about 5 MB per site.

### 10.2 The keys

| Key | What | Size |
|---|---|---|
| `iron-meridian-save-v5` | **Kept as it is.** Adopted as one game | as today |
| `iron-meridian-slot-1` to `-3` | **Kept as they are.** Each adopted as one game | as today |
| `iron-meridian-game-<id>` (new) | The save of each game started from the lobby | 250 KB to about 1 MB |
| `iron-meridian-games` (new) | **The game index:** `{v:1, cur, list:[{id, key, made, lastPlayed, seed, map, nation:{name, color, flag}, day, vp, vpNeed, place, of, unread, need, over, result, endSeen, seenHour, copyOf}]}` | about 1 KB a game |
| `iron-meridian-archive` (new) | **Finished games:** `{v:1, list:[record]}` (10.5), newest first | about 3 KB a game |
| `iron-meridian-lobby` (new) | The lobby's own device record: `{v:1, name, firstVisit, tipsDone, deals:{id:{first, dismissed}}, lastTab}` | under 1 KB |
| `iron-meridian-profile` | Owned by the XP plan (rank, XP, games' best XP). The lobby only reads it through `rankOf()` | small |
| `iron-meridian-replay-<id>` (new) | **The replay record of one finished game** (section 10.8), `<id>` its Archives id | about 11 KB (30 days) to 21 KB (120 days) a game |
| `iron-meridian-replays` (new) | **The replay index:** `{v:1, list:[{id, key, at, days, h, size, dropped}], drop, told}`, newest first | under 1 KB for 10 games |

The game id: `'L' + Date.now().toString(36) + 4 random characters` (local games start with L; server games get the server's ids). **As built: the id is not written into the game.** Writing `S.gid` into the state changed the golden fingerprint from day 1 (the golden run hashes the whole saved state), so the page keeps the id beside the game it opened (`LB.cur`: id and key) and the save stays exactly as before. The XP plan's id (its section h) is `LB.cur.id`; if the XP plan needs the id inside the save, it must come with a new golden file, agreed with the owner.

### 10.3 Moving today's saves in (the first start of the new build)

**Nothing is copied, renamed or deleted.** The first start of the lobby build:
1. Looks for `iron-meridian-save-v5` and `iron-meridian-slot-1..3`. For each that parses, it adds one entry to the index pointing at **that same key**, with its meta from `gameMeta(save)`. A save that does not parse is listed too, as "Cannot be read", and is left alone.
2. Matches games by their `seed` and nation: a slot with the same seed and nation as another entry is an earlier copy of the same game. It stays its own entry, marked "(saved copy, day 12)", so nothing is hidden. The owner may prefer them folded under the main game (question 4).
3. A **finished** autosave (`over` set) gets an archive record built from it (its stats are in the save) and stays as the "last finished game" for World statistics and Replay.
4. Writes `iron-meridian-games` last. If anything fails, the index is not written and the next start tries again. The index can always be rebuilt from the keys (step 1), so losing it loses nothing.

From then on each game saves to **its own key**: `save()` writes to the current game's key instead of the fixed `SAVE_KEY`. Loading an old slot no longer writes over the autosave. The Settings sheet loses its Save slots block (the entries live in My Games). A rollback to an older build still finds `iron-meridian-save-v5` where it was.

### 10.4 Limits

- **3 unfinished games started from the lobby** on one device (the free online limit). Adopted old saves do not count against it and are never removed to make room.
- **Space check before a new game:** if the storage already used plus 1 MB would pass 4.5 MB, Play now says "Not enough space on this device for another game. Delete a game in My Games." The check measures the keys' lengths; it never deletes anything.
- **A failed save never deletes anything.** If a write fails (storage full), the game shows today's toast ("Could not save: browser storage is full or blocked") and the lobby shows a red line on that game: "Not saved since day 14: free some space".
- **Archives:** up to 300 records (about 1 MB at most). Beyond that the oldest record keeps only its summary line (date, nation, result, VP, placing, XP) and drops its stats and chart; records are never removed.
- **The last finished game's full save** is kept for World statistics. When another game finishes, the older full save is deleted and its archive record stays.
- **Replay records** (section 10.8): all together at most about 1 MB (about 50 to 90 games). When space is short, the oldest records go first; a game or an Archives entry is never removed for them.

### 10.5 What is recorded when a game ends

On `IM.on('over')` the page already stops the clock, saves and shows the end screen. Before the end screen it now also writes one archive record:

```
{ id, started (date), ended (date), days, map, nation:{name, color, flag},
  result: 'won'|'lost'|'defeated', reason (overReason), coalition,
  vp, vpNeed, place, of,
  xp: null (until the XP plan),
  tiles: {days, taken, unitsKilled, unitsLost, peakArmy, techs, rareRes, bestRank, bestRankDay},
  bigBattle: {where, day, size},
  chart: [my score per day, at most 100 points],
  standings: [top 10 {name, color, score, alive}, plus my line],
  keptSave: key or null }
```

All of it comes from what the save already holds (`S.stats`, `S.hist`, `bigBattle*`, `S.over`, `S.overReason`), so nothing in the rules changes. The game's entry stays in My Games ("Ended: see the result") until the end screen has been seen, then it moves to Archives.

### 10.6 Deleting a game

Only the player deletes a game: My Games > ⋯ > Delete, with a confirmation that names the nation and day ("Delete Brazil, day 22? This cannot be undone."). An unfinished game that is deleted gets an archive record with the result **"Left"** (question 3), so the history stays complete. A finished game's full save can be deleted from its archive record without deleting the record.

### 10.7 Online

The server keeps the games and the archives; the device keeps only the lobby record and settings. The device's games stay playable offline as "Offline games" in My Games until the owner decides what happens to them (question 6).


### 10.8 Replays in Archives (built 4 December 2026)

The owner (4 December): "when a game ends, keep its replay record (who held which provinces each day) with the game in Archives, so any finished game can be replayed from Archives, online too."

**What is kept.** The game already records who held each province: the start (`S.own0`) and, every game day, the provinces that changed owner (`S.rec.d`, `rules/tick.js` `recordStats`). That is what the old in-game replay view drew. When a game ends (`IM.on('over')`, after the Archives entry), the page packs it with `LOBBY.replayOf(S)` and hands it to `LOBBY.local.replayKeep(gameId, record)`. Nothing in the rules changes (the golden run is the same). The record holds only what the replay view needs:

```
{ v:1, map, scn, p (provinces), h (the hour the game ended), days (daily frames),
  n: [[name, colour], ...]  the nations in id order (nation 0 is the player),
  o: the owners at the start, run-length coded,
  d: the changes of each day, the days split by ',',
  e: the changes after the last full day, so the last frame is exactly the end }
```

Numbers are written in base 45 with 90 printable characters (none that JSON escapes), owners as owner + 2 (sea -2, independent land -1, nation k); a change is (provinces skipped since the last change that day, new owner). `LOBBY.replayFrames(record)` unpacks it; `LOBBY.replayOwners(frames, k)` gives the owners of frame k. A record this build cannot read is refused, never drawn wrong.

**Size per game** (real headless games of the nations world, 68 nations, 3486 provinces; `.test/replay-size.js`): about 5 KB is fixed (start owners 2.5 KB, nation list 1.5 KB) plus 10 to 50 bytes a day. 30 days: 5.2 to 5.9 KB packed, 10.6 to 11.9 KB on the device. 60 days: 5.5 to 7.2 KB, 11.1 to 14.5 KB on the device. 120 days (the busy game): 10.5 KB, 21 KB on the device; 200 days would be about 15 KB, 29 KB on the device. The same days in the save as plain JSON take 22 to 27 KB. (A browser counts 2 bytes a character, so "on the device" is twice the packed size.)

**Where it is kept.** In `localStorage` (the store the page hands to `LOBBY.init`), one key per game (`iron-meridian-replay-<id>`) and an index (`iron-meridian-replays`), beside the Archives entry with the same id. A separate key keeps the Archives list small to read (the list is read on every lobby screen).

**When the device is full.** All records together stay under about 1 MB (`RP_MAX`). A new record that does not fit pushes out the **oldest** records first; the newest games keep theirs. If a write fails because the browser's storage is full, older records are removed until it fits. Play now, when space is short, also removes the oldest records before it says "Not enough space"; and a game's save that fails for want of space removes the oldest record, one at a time, and tries again. **A game or an Archives entry is never removed for a replay.** A removed record leaves its entry with a greyed Replay: "Replay removed to make room on this device. The newest games keep theirs." The first time records are removed, Archives shows once: "This device was running short of space, so the replays of your oldest finished games were removed. The games stay in Archives."

**Old entries and old saves.** An Archives entry from before this build has no record: it loads as before and its Replay is greyed, "No replay for this game." The last finished game whose full save is still kept (for example an adopted finished autosave) gets its record made from that save the first time Replay is pressed. Saves are unchanged.

**The screens.** Archives: each row has a **Replay** button beside it (on a phone the label sits under the triangle), and the game's sheet has one too; greyed ones say why. Replay opens the replay view over the lobby; the game is not loaded and nothing in My Games changes. The view (the same one the end screen's **Watch replay** uses) shows the world map coloured by owner, **Play/Pause**, a **day slider** ("Day 31 of 61", the last frame "Day N, the end"), the top 8 nations with their province counts, the **speed** (1x a day every 140 ms, 2x, 4x) and **Close**, which returns to Archives. Works on a desktop and a phone.

**The data layer calls.** `LOBBY.replay(id)` → `{ok, replay}` or a refusal (`no-replay`, `replay-dropped`); `LOBBY.replayList()` → `{notice, list:[{id, enabled, why, text, days, bytes}]}` for the Archives buttons; `LOBBY.replayTold()` after the notice is shown; the local hooks `LOBBY.local.replayKeep(id, record)` and `LOBBY.local.replayFree()`. Online: docs/ONLINE-SERVER.md 9.1.

**Checks.** `.test/replays.js` (Node: the record written at the end, every day and the end replay to the same owners, a real headless game, old entries, storage full, the budget, Play now making room), `.test/replay-screens.js` (the page on a desktop and a phone), `.test/replay-size.js` (the sizes), `.test/replay-shots.js` (the pictures).

---

## 11. The picture table

Every picture slot goes through **one table**, `LOBBY_ART` in `index.html`, and one function, `lobbyArt(id)`. Each entry has the slot's size, how it fits (cover or contain), its file once it exists, and its placeholder. Today every Gemini slot shows its **placeholder**: a code-drawn panel in our colours with the slot's name in small capitals and, in test builds, a "placeholder" corner tag. When the Gemini picture is made, its file name goes into the table and nothing in the layout moves.

**Made on 4 December 2026** (the owner's OK of 07:07: the core list and the 12 menu icons, no badge per length), in one Gemini batch with `tools/gen-art.py` (`LOBBY_PICS`; sources in `assets/art-src/lb-*`, then `--prep-lobby` writes `assets/art/lb-*.webp`: strips 1680×560, squares 512, portraits 480×720, news 800×450, cut-outs 256, icons 128 and @2x 256). Every slot below has its file **except the gold packs (`gold-1` … `gold-6`) and the gold deal (`deal-gold`)**: their pictures are made but not used, because gold waits for the owner (placeholders stay). `deal-starter` has no deal yet (the starter offer has gold in it). The 12 icons replace the code-drawn ones in the bottom bar, the feature tiles and the shop tabs (`LB_GIC`, `lbGic`); an icon whose picture does not load falls back to the code one. The table below is the plan as it was written.

**Redone on 4 December 2026** (the owner, 22:51: "questions 1 and 2 yes"), one batch with the check, one try each: the Games icon (`lb-ic-games`: a three-quarter view, made-up rifles), the Command Pass icon (`lb-ic-pass`: a thin stripe, three-quarter view) and news picture 2 (`lb-news-2`: the same scene, an edit of the first version, with a made-up tank). The first versions stay in `assets/art-src/` as `<name>.v1.*`; the prompts are the redo block after `LOBBY_PICS` in `tools/gen-art.py`.

| Slot | Where | Size on screen (phone) | Placeholder now | Gemini picture later | Count |
|---|---|---|---|---|---|
| `menu-banner` | Main menu banner | full width × 10% | `menu-background.webp` cropped to the strip, darkened | A battle scene in our palette, 2K, 3:1 | 1 |
| `game-card` | Current game card art (behind the thumbnail, online) | 17% square | the map thumbnail placeholder | A soldier at a map table, 1K square | 1 |
| `map-world64` | Map thumbnail: game card, My Games, open games | 17% square | A code-drawn globe disc (teal on navy) with "WWIII" | An edit of the menu globe render, 1K square | 1 |
| `gold-1` … `gold-6` | Gold pack cards | about 40% of the card | The gold icon drawn in code, repeated 1, 2, 4, 9, a crate outline, two crate outlines | One bar, two bars, small stack, big stack, crate, two crates; each an edit of the one before with the gold icon attached, cut-out | 6 |
| `deal-gold`, `deal-starter`, `deal-sub` | Deal card backgrounds | the whole card | A dark radial gradient with a gold glow | Three dramatic scenes, 1K, 2:3 portrait | 3 |
| `sub-badge` | Subscription tile, Subscription tab, Create game | 48 to 160 px | A code-drawn shield with a meridian ring, gold and navy | The War Cabinet badge (shield, meridian globe, laurels), 1K cut-out | 1 |
| `pass-banner` | Command Pass tab | full width × 10% | `menu-background.webp` cropped, tinted teal | Command Pass banner, 2K, 3:1 | 1 |
| `season-emblem` | Main menu top left, season block | 13% wide | A code-drawn hexagon with "S1" | The season emblem, 1K cut-out | 1 |
| `news-1` … `news-3` | News posts | full width, 16:9 | `menu-background.webp` crops | Three news pictures (an update, the season, an event), 1K, 16:9 | 3 |
| `shop-header` | Shop banner | full width × 64 px | `menu-background.webp` cropped, gold tint | A gold vault in our war room, an edit of `menu-background.webp`, 2K, 3:1 | 1 |
| | | | | **Core list** | **19** |
| `ic-profile`, `ic-games`, `ic-shop`, `ic-pass`, `ic-more` | Bottom bar | 28 px | The game's code-drawn icons (`icon()`) | Style 2 menu icons (optional B1) | 5 |
| `ic-stats`, `ic-ranking`, `ic-social`, `ic-news`, `ic-missions` | Feature buttons | 36 px | code-drawn icons | Style 2 (B1) | 5 |
| `ic-tab-sub`, `ic-tab-looks` | Shop tabs (the Gold tab uses the gold icon) | 28 px | code-drawn icons | Style 2 (B1) | 2 |
| | | | | **With B1** | **31** |
| `sub-badge-60`, `-186`, `-365` | Subscription cards | | the one badge | Badge per length (optional B2; I suggest no) | 3 |

**Cost:** the core list is about **$0.85**, at most **$1.45**. With B1, about $1.37, at most $2.29. With B1 and B2 (34 pictures), about **$1.50**, at most **$2.50**. The Gemini balance leaves about $7.15 above the $5 floor, so it fits.

**No Gemini needed:** the war-room background (`menu-background.webp`), the end-screen pictures in Archives (`moment-victory.webp`, `moment-defeat.webp`), flags (`flags.webp`), rank insignia (drawn in code by the XP plan), the gold icon (made, ART-10; on branch `art-gold-g2`, drawn in code here until it is merged), and the Looks tab (no items yet).

**Anchors for the Gemini batch** (from the proposal): `menu-background.webp` for the banners and the shop header; the gold icon `res-gold-x.g2` for the gold packs; the Style 2 icons `res-money.g2` and `res-iron.g2` for the badge, emblem and icons; `bn-fac-1.webp` for realism and light from the top left; `moment-victory.webp` for the deal cards' light.

---

## 12. Build notes: what changes in the code, and the checks

### 12.1 Changes

- **New files:** `lobby-data.js` (the data layer and both local adapters; no DOM), `.test/lobby-layer.js`, `.test/lobby-screens.js`.
- **`index.html`:** the lobby screens as a new full-screen layer (`#lobby`, above the map, under toasts), its CSS in market style B, `LOBBY_ART`, `rankOf()`, `gameMeta()` hooks, the deal timing hook, the first-visit tips. Boot (`start()`): always the main menu. `begin`: no `clearSave()`, a new game id and key. `save()` and `loadSaved()`: the current game's key. Help and Settings: "Main menu". Settings: the Save slots block removed.
- **Not changed:** `rules/*.js` (still separate files, same rules), the map look, the in-game screens (except the deal hook and the way in and out), the end screen's layout.
- **`LATER.md`:** "Officers: a later season (season 2 to 4); the main menu keeps room for the button", with the owner's words.

### 12.2 Checks

- **Golden:** `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` must print **GOLDEN same**.
- **Full checks:** `tools/checks.sh` (known failure: anchor (G); flaky under load, pass on rerun: controls, patrol-loop, pinpoint, natold, air-tap, waypoints). Delete `.test/base8d9` afterwards.
- **Page tests that drive the old start screen are updated, not deleted.** About 100 tests click `begin` and `start`. 74 of them go through `.test/pick-nation.js`; that helper first opens the lobby (Find New Games > Play now) when the main menu is showing, so they keep working unchanged. The others are updated one by one to call the same helper. Tests with direct changes: `fp-final.js` (the end screen's `newgame` now opens Find New Games; still 8 tiles and the 4 buttons in that order), `nat-oldsave.js` (an old-build save in `iron-meridian-save-v5` must show in My Games and on the game card, and Continue must load it exactly as before), `playtest.js` (the save slots now in My Games), `mk-click.js` (the tutorial key).
- **New page tests** (`.test/lobby-screens.js`): every screen on a desktop (1440 × 900) and a phone (390 × 844) with no console error; old saves and slots listed; Continue and Play load the right game; Play now starts a game without deleting another; the 3-game limit; a finished game goes to Archives with its 8 tiles; the deal shows once per page load, 3 s after the menu, never during a battle, a war warning or an incoming missile; every greyed button gives its reason; the fake-server adapter shows the online state with no screen change.
- **Screenshots** for the owner on desktop and phone: main menu (with a game, and empty), Find New Games, My Games, Archives with the stats view, the four Shop tabs, the deal card, More, and the first-visit tips.

### 12.3 As built (4 December 2026)

- **Built:** every screen in sections 2 to 8, the data layer (section 9), the keys and the adoption of old saves (section 10), the picture table with placeholders (section 11). `lobby-data.js` is in `tools/build.js`'s list of root scripts.
- **Different from the design:** `S.gid` is not written (section 10.2); the data test is `.test/lobby-layer.js` (section 9.5); the fake server lives in the page test (section 9.5); test pages hold the deal back unless `?deals=1` (section 7.2); the subscription chip on a phone drops the year when the end date is this year.
- **Tests changed** (updated, none deleted): `.test/pick-nation.js` (new `toPicker(p)`: main menu > Find New Games > Play now, used by `pickNation`; new `playCard(p)`: the main menu card's Play, the old Continue); `tools/split-golden.js` (the same lobby step before the picker). Tests that waited for the start screen now call `toPicker`: air-tap, asf-harass-shots, cities-panel, feel, fp-battle, fp-final, patrol-loop, patrol-loop-shots, playtest, rebels2-page, rebels2-scene, tut, black-map, cfx-flight, cfx-perf, cfx-shots, city-perf, eco-rep1, fx-anchor, mk-cap, mk-click, mk-shot, nat-africa-shots, nat-americas-shots, nat-asia-shots, nat-europe-shots, nat-me-shots, nat-oceania-shots, nat-play, nat-shots, nat-split-shots, nat-world, perf-ui, rdstale, rotate, stealth-play, territory-ui, uicon-ui-shots, unit-display-shots, v4research-shots. Tests that pressed Continue now press the card's Play (`playCard`): nat-oldsave, nat-world, v3trade, x1000-oldsave. `playtest.js`: "save to a slot and load it" became "leave to the main menu and continue from My Games". `mk-click.js`: the tutorial key (`iron-meridian-tutorial`).
- **The old save check** in `.test/lobby-screens.js` makes its save with master c39d20c's own page (built once in `.test/basec39`, about 22 MB, code only; its assets link to `.test/assets`).

---

### 12.4 The War Cabinet build (4 December 2026)

The owner's decisions are at the top of docs/SHOP-SUBSCRIPTION-PROPOSAL.md; docs/DECISIONS.md section 22 lists them.
- **Shop:** the tab is called **War Cabinet**: the badge, "[ Active, ends on (date) · n days left ]" or "[ Not active ]", the four lengths with the price, the price per 30 days and the saving, the line "One-off purchase: it adds its days to your end date", and the perks list. The Gold tab says its packs are placeholders. The menu chip and tile say "War Cabinet".
- **Data layer:** `wallet().sub` = `{name, active, ends, left, dev}` from the lobby record (`sub.ends`); `grant(productId)` adds the length's days (the pay adapter's "done" goes through it); `LOBBY.warCabinet()`; Dev Build only `devSub(on)`.
- **In a match:** the page sets the player's seat's flag (`setMember`) from the account's War Cabinet when a game starts, when the lobby closes, on every wallet event and every 30 seconds (`wcSync`). A reminder shows once a day in the last 3 days.
- **Dev Build switch:** More tab, first row "War Cabinet (Dev Build)", and the developer panel's "War Cabinet (Dev Build)" toggle. Both are inside `/*@DEV*/` blocks, so the public build has neither.
- **Locked states:** a lock and "War Cabinet" on each gated control; a tap opens the Shop on the War Cabinet tab (`wc-shop`).
- **Deals:** the War Cabinet deal (`deal-sub`) after the first finished game; the gold deal stays a placeholder.
- **Fix round (4 December, late):** the Games tabs (My Games, Find New Games, Archives) carry the class `seg`, so the game bar's `.seg` rules (28 px high, a pill) reached them and their 46 px buttons hung over the first row; the tab rule `.lb-tabs.seg` now sets its own height, padding and shape. A menu deal no longer shows when the player has left the menu while the deals were being asked for. `.test/lobby-screens.js` checks that the tabs do not cover the first row of each segment, waits for a toast to go before tapping a button under it, and does not count a deal run whose tap came after the deal had already shown (busy machine).
- **Tests:** `.test/lobby-layer.js` (prices per 30 days, add-days purchases, the Dev switch only in @DEV, the War Cabinet deal), `.test/lobby-screens.js` (the new names), `.test/fire-modes.js` (new, the rules), `.test/econ-start.js` and `tools/headless.js` (a queue of 4).

## 13. Questions for the owner (my suggested answer after each)

1. **Find New Games colour:** a deep red, like CoN's, so it is the strongest thing on the menu (red is also our danger colour in the game)? Or bright teal? **Red: it is only used for this one button and the small badges.**
2. **Stats and News tiles:** working now (this device's record, and the build's own news), with Ranking, Social and Missions greyed? **Yes.**
3. **A deleted unfinished game** goes to Archives as **"Left"** (a fourth result next to Won, Lost and Defeated)? **Yes: the history stays complete.**
4. **Old save slots** in My Games: each its own entry, marked "(saved copy)" when it is an earlier copy of another game; or folded under that game as "earlier saves"? **Own entries for now: nothing hidden.**
5. **Local game limit:** 3 unfinished games started from the lobby on one device (adopted old saves not counted)? **Yes.** (The two proposals differ on the subscriber's online limit: 10 in the shop proposal, 8 in the server draft. **10**, as in the shop proposal the owner is reading.)
6. **When we go online**, what happens to offline games on a device? Keep them playable as "Offline games" until a date, then archive them? **Keep them playable; no XP from them.**
7. **A new player's first game:** start paused with the step tutorial, with a "Skip" button? **Yes.**
8. **Deal in a match:** not before day 2 of a new player's first game? **Yes** (also the shop proposal's question 8).
9. **Desktop:** the bottom bar stays at the bottom (like the phone), or becomes a left rail like the in-game dock? **At the bottom on a desktop; a left rail only on a sideways phone.**
