# Replays in Archives (branch `replays`)

Your words (4 December): "when a game ends, keep its replay record (who held which provinces each day) with the game in Archives, so any finished game can be replayed from Archives, online too. Add it to docs/ONLINE-SERVER.md, and keep it with the finished games on this device for now. Tell me the size per game."

Branch `replays`, made from `origin/lobby` (ee7a886). Pushed. Not merged.

## What was built

- **The record is kept when a game ends.** The game already wrote down who held each province: the start, and each day the provinces that changed owner. The old in-game replay used that. Now, when a game ends, the page packs it small and keeps it with that game's Archives entry. The rules did not change. The golden run is the same.
- **A Replay button for every finished game.** In Archives, each row has a **Replay** button beside it. The game's sheet (the end-of-game stats) has one too. Before, only the last finished game could be replayed. To do that, the whole game had to be loaded.
- **The replay plays over the lobby.** The game is not loaded and My Games does not change. It shows the world map coloured by owner and the top 8 nations with their province counts. It has **Play/Pause**, a **day slider** ("Day 31 of 61", with the last frame called "the end") and the **speed** (1x, 2x, 4x). **Close** goes back to Archives. It works on a desktop and a phone.
- **The same view in the game.** The end screen's **Watch replay** now uses this same record. Its last frame shows the exact owners at the end, even when the game ended in the middle of a day. It also has the speed buttons.
- **Old games still load.** An Archives entry from before this build has no record. It shows as before, with a greyed Replay: "No replay for this game." The last finished game whose full save is still kept gets its record made from that save the first time you press Replay. Old saves are not changed.
- **Ready for the server.** Everything goes through the lobby data layer (`LOBBY.replay`, `LOBBY.replayList`). The server only has to answer the same calls.

## Size per game

These are real headless games of the nations world (68 nations, 3486 provinces), using the rules of `tools/headless.js`. The computer plays every nation. It never starts a war by itself, so the test starts wars between neighbours every 10 days: 3 pairs in a normal game, 30 pairs in a busy one. Tool: `.test/replay-size.js`.

| Game | Owner changes | In the save today (plain JSON) | Kept record (packed) | On the device (as saved) |
|---|---|---|---|---|
| 30 days, normal | 408 | 22.1 KB | 5.2 KB | 10.6 KB |
| 60 days, normal | 472 | 22.7 KB | 5.5 KB | 11.1 KB |
| 30 days, busy | 629 | 23.8 KB | 5.9 KB | 11.9 KB |
| 60 days, busy | 1,053 | 27.1 KB | 7.2 KB | 14.5 KB |
| 120 days, busy (measured) | 2,136 | 35.5 KB | 10.5 KB | 21.1 KB |
| 200 days, busy (projected) | about 3,600 | | about 15 KB | about 29 KB |

- About 4 to 5 KB of every record is fixed: the owners at the start (2.5 KB) and the list of nations (1.5 KB). Then it grows by about 10 to 50 bytes a game day, or about 3 bytes for each change of owner.
- "On the device" is twice the packed size, because a browser counts 2 bytes for each character. For comparison, the whole save of the 60-day game is about 690 KB.
- A person who conquers a lot changes more provinces than the computer does. Even 100 changes every day would add only about 300 bytes a day.

## Where it is kept

- On this device, in the browser's **localStorage** (the same store as the games and Archives). Each game has its own key, `iron-meridian-replay-<id>`, and there is a small index, `iron-meridian-replays`. The Archives entry keeps the same id. A separate key keeps the Archives list quick to read.
- **When the device is full:** all replay records together stay under about 1 MB, which is about 50 to 90 games. The **oldest records go first** and the newest games keep theirs. If the browser itself says it is full, older records are removed until the new one fits. Play now also removes old records before it says "Not enough space". A game's save that fails because the device is full removes the oldest record and tries again. **A game or an Archives entry is never removed.** A game that lost its record shows a greyed Replay: "Replay removed to make room on this device. The newest games keep theirs." The first time this happens, Archives tells the player once: "This device was running short of space, so the replays of your oldest finished games were removed. The games stay in Archives."
- **Online:** this is in docs/ONLINE-SERVER.md 9.1. The record format is the same. The server makes the record itself when a game ends and keeps it with the game's final record. Any device can replay it. A game finished offline is uploaded once, when the account is connected.

## Checks

- **Golden:** `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints **GOLDEN same**.
- **New tests, all pass:**
  - `.test/replays.js` (in Node, 20 checks) checks that:
    - the record is written at the end;
    - every day and the end replay to the same owners as the game, including in a real headless game;
    - old entries load and say "No replay for this game";
    - when storage is full, the oldest records go and the entries stay;
    - the player is told once;
    - the 1 MB limit holds;
    - Play now makes room.
  - `.test/replay-screens.js` checks the page on a desktop and a phone (27 checks).
- **`bash tools/checks.sh`, run once at the end:** 26 of 31 passed. These 5 failed:
  - **anchor:** the known failure (G).
  - **pinpoint, controls, patrol-loop:** on your list of tests that fail under load. The machine was busy (load about 13) because other jobs were running.
  - **lobby** (`.test/lobby-screens.js`) failed twice:
    - **"deal: a new visit may show it again".** This timing check also fails on unchanged `origin/lobby`. I ran that build's own test and saw it fail.
    - **A timeout waiting for the Profile tab** after Help > Main menu, in the War Cabinet part.
  - **Rerun once: pinpoint, controls, patrol-loop and lobby failed again** (the machine was still loaded, about 13). I ran the same tests on unchanged `origin/lobby` in a copy, on the same machine. **controls** fails there with the same 2 checks ("a 4 px jitter is still a tap" and "it ends at the tapped point"). **lobby** stops there at the same Profile-tab timeout (line 196, phone). So these failures come from the base, not from replays. pinpoint and patrol-loop failed on timing (too few frames under load). This change does not touch map taps or aircraft.
  - In short: nothing failed because of replays, but **pinpoint, controls, patrol-loop and lobby are not green on this machine today**. They should be rerun on a quiet machine before merging.
- I changed one line in `.test/lobby-screens.js`. It expected the sheet's Replay to be a "kept save" button. Now it checks that World statistics is that button and Replay is the new one.

## Different from the brief, and why

1. **The record has its own key, beside the Archives entry, not inside it.** Archives is read on every lobby screen. Twenty records inside it would make every screen read 300 KB or more. The two are joined by the game's id. The other job (xp-build) also changes Archives entries, so this also keeps us from touching the same lines.
2. **The Replay button on the rows is added after the list is drawn** (in its own function, `lbRpRows`), not written into the row's markup. A row is itself a button, and a button cannot hold another button. I left the row's markup alone so it merges easily with xp-build. The sheet's Replay button is one call, `lbRpBtn`.
3. **A bug I found and fixed for these rows:** on a phone, a style meant for the game's top bar (`.res`, 38 px high, moved to the end) also hit the Archives rows. On `origin/lobby` a long row is cut off at 38 px. Now the rows grow to fit. A similar style (`.seg`) makes the Archives tab cover the top edge of the first row on a phone. That is also on `origin/lobby`. I did not change it.
4. **The pictures use a computer-played game.** No person played it, so it has no real result: I set "Lost" for the picture. Its tiles show 0 because the computer's statistics are counted only for a player's seat. The map changes between days are real, but slow: the computer fights small wars.
5. **"Left" games** (deleted before the end) get no replay record. They did not finish.

## Pictures (desktop 1440x900 and phone 390x844, at 2x)

- Before (`origin/lobby`): `before-desktop-1-archives.jpg`, `before-desktop-2-sheet.jpg`, `before-phone-1-archives.jpg`, `before-phone-2-sheet.jpg`. There is no Replay on the rows, and the sheet's Replay is greyed ("Kept for your last finished game only").
- After:
  - `after-*-1-archives.jpg`: a Replay button on each row. The old game's button is greyed.
  - `after-*-2-sheet.jpg`: Replay enabled in the sheet.
  - `after-*-3-replay-early.jpg`: day 7.
  - `after-*-4-replay-middle.jpg`: day 31.
  - `after-*-5-replay-last.jpg`: day 61.

## Open questions (my suggested answer after each)

1. **How much space for replays on a device?** About 1 MB is about 50 to 90 games. **Keep 1 MB. Online, the server keeps them all.**
2. **Tell the player once, ever, or each time records are removed?** Today it is once, ever. After that the greyed button explains it. **Once is enough.**
3. **Should a deleted ("Left") game keep a replay too?** **No. It did not finish.**
4. **The replay shows only who held which province.** Should it also show battles, capitals lost or wars declared, as marks on the slider? That would add about 1 to 2 KB a game. **Later, with the server, as "key moments" on the slider.**
5. **Should World statistics (the full stats) also work for every finished game, not only the last one?** That needs about 20 to 40 KB more a game. **Yes, when the server keeps the final records. Not on the device.**
6. **The two phone styles that leak from the game bar** (`.res` and `.seg`, point 3 above). **Fix `.seg` in a small separate job, so this branch stays small.**
