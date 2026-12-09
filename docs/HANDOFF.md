# Handoff: 2026-12-09 11:10 UTC (after Dev Build v84)

Start here in a fresh session. Read in this order:
1. **docs/STANDING-RULES.md**: the owner's rules 1-3, verbatim (work order, model and effort, fresh sessions), plus every older standing rule. These override everything else.
2. **This file**: where things stand and what to do next.
3. **docs/QUEUE.md**: the full ordered list, under "Running", status 2026-12-09 11:05.
4. **docs/OWNER-NOTES-2026-12-09.md**: the owner's 9 December list, the add-on and the Step 3 references, all verbatim.

## Where things stand

- **master = 3fc465f**, pushed. It holds every finished job (see RELEASES.md, "Dev Build v84") plus pack-icons, which packs the research pictures to fit the host's file limit.
- **Dev Build = version 84**, https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R. It has 453 files: the build's 454 minus play.html, which is never published.
  - The host counts each publish. v83 was the first half of the same two-part publish.
  - The owner was told v84.
- **No job is running.** No helper agents and no workflows. The Tripo cloud session is idle and waiting for answers. Nothing is half done.
- The golden is unchanged: `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints `GOLDEN same`.

## Publishing the Dev Build (learned this session)

- Run `node tools/build.js`. It prints the file count and stops if the count is over 500. The host refuses more than 511 files per version.
- Compare dist/test with the live listing: `Artifact action:list scope:files url:<dev url>`, using the sha256 prefixes.
- Publish only the changed, added and removed files:
  - `file_path` = dist/test/index.html;
  - `root` = dist/test;
  - `files` = a map of the changed files, with `null` for each removed one;
  - always `"play.html": null`.
- **At most 255 entries per publish.** For more, split the publish: removals and new files first, changed files second.
- index.html's hash never matches the listing, because the host wraps the page.
- Copy each changed file onto itself first so that no hard link points into the repository.
- Then run `rm -rf dist`.

## Jobs and branches

| Item | Branch / place | Status |
|---|---|---|
| Tripo test (Step 1c) | cloud session `session_01KVGBbxoZSQMXwsnZRLkN9S`, branch `tripo-test` 32a6068 | Idle. Needs the owner's answers 1-6 sent to it (verbatim below). Questions 7-8 are still open. 335 credits left. |
| Missile Defence rules | `aa-job3` 8bc38f2 (inside master, no own work yet) | Step 2 |
| Insignia colour plan (B7) | `xp-insignia` 552c7de, 1 Gemini sample (~$0.39, not in the spending log until merged) | Step 2 |
| 3 celebration styles | `xp-celeb-a/b/c` 40d2f48 (= xp-build head, no work yet) | Step 2, after the insignia |
| art-gold-g2 (icon tool settings, 6 spending-log lines ~$0.14) | `art-gold-g2` 8f734dc | Small follow-up merge, any time; keep a tag for Styles 1 and 3 |
| proposals-1202 (docs/GOLD.md, RESOURCE-PROVINCES.md, VICTORY-POINTS.md) | `proposals-1202` 61b6946 | Small follow-up merge (docs only), any time |
| Can be closed (already in master, or superseded) | xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130, qf-badges, dev-1209, pack-icons | Delete when convenient |

Local worktrees (/home/user/iron-meridian-*) exist only in this container, so a fresh container won't have them. Every branch above is pushed. Work from `origin/<branch>`.

## The next steps, exactly

**Step 1** is the owner's order, verbatim in docs/OWNER-NOTES-2026-12-09.md. Rule 1 (work order) puts the cheap things first and anything a later job would redo last. Rule 2 means each job states its model and effort before it starts.

1. **1a: darker enemy red (B8) and tap again to deselect (B1).**
   - Model: Opus, high effort. This is the look of the map.
   - Reference: shots/2026-12-08/owner-refs/con-map-enemy-red-zoom.png.
   - The owner also asked to recheck the red once the new map texture is in.
   - Before/after on desktop and phone go to shots.
2. **1b: map texture and zoom.**
   - Free part first: record a slow zoom from the globe to close-up on desktop and phone, and list every switch point and why.
   - Then propose 2-3 ways to make the texture: Blender from public-domain data, Gemini, or a mix. Say whether Blender runs in the cloud container or needs the owner's Mac.
   - Test each way on Ankara at every zoom, on desktop and phone, with file size and phone speed.
   - Cost first. Make a before/after zoom clip, then **wait for the owner's pick**.
   - Model: Opus, high effort.
3. **1c: Tripo.** Send the Tripo session the owner's answers 1-6 (verbatim in the add-on, docs/OWNER-NOTES-2026-12-09.md):
   - yes to vehicles;
   - remake the soldier with the rifle held away (~75 credits);
   - one base colour per doctrine;
   - normal quality (HD only for big ships or bombers if they look soft);
   - camo painted on our side;
   - fixed turrets and a drawn rotor blur;
   - **plus** the infantry transport vehicle: the soldiers ride, get out when stopped or fighting, and the vehicle stays parked behind them.

   Show the test, then the full-roster plan and cost, then wait. Remind the owner that questions 7 (fewer frames; load only the doctrines in the game) and 8 (an aircraft and a ship in the next test) are open.
4. **1d: name and logo (G).** 3 logos, 3 app icons, a gold-bar emblem. Cost first.
5. **1e: coalition flags (H7).** About 20, with Gemini. Cost first, then the sheet.
6. **1f: casualty counting rules (H1).** A rules change: Opus, high effort. The golden changes only with the owner's OK.

Then **Steps 2, 3 and 4**, and the any-time items, exactly as listed in docs/QUEUE.md.

## Owner's latest decisions (9 December)

- Merge everything first, then publish one build and send the version and change list. **Done (v84; the message is on shots, messages/2026-12-09/).**
- Standing rules 1-3 replace every earlier rule message from that night (docs/STANDING-RULES.md).
- The Step 3 CoN references are noted, not started. They are for layout and features only, never CoN's art, names or text.
- Tripo answers 1-6, as above.

## Open questions for the owner

- Gold's real-dollar value: every gold price is a placeholder.
- Tripo questions 7 and 8.
- The War Cabinet Extras button at the Mercenary Outpost is untested, so it was left out.
- Research sheets are about 5.9 MB, against about 1.1 MB for the single files, and load only on the research screen. A lighter version is possible later if phones feel it. No decision is needed now.

## Balances

- **Gemini:** about $16.3-16.7 left. The spend guard in tools/gen-art.py counts the owner's $10 top-up of 4 December. The floor is $5. State the cost first. Stop and ask before more than $12 in one job.
- **Tripo:** 335 credits.

## Rules a new session must keep (short form; full text in docs/STANDING-RULES.md)

- **Every message to the owner, word for word, goes to the shots branch**, and so does every owner message:
  - path: messages/<date>/<HH-MM>-reply-<job>.md (UTC), and <HH-MM>-owner-<topic>.md for the owner's;
  - push in the same push as any pictures;
  - verify with `git fetch -q origin shots && git ls-tree --name-only origin/shots messages/<date>/`.
- Before/after pictures, desktop and phone, go to shots/<date>/<job>/ as JPG of at most 1600 px.
- A new owner message never cancels a running job unless it says cancel/stop with the job's name. Every brief quotes the owner verbatim.
- Model and effort: Haiku low for mechanical steps; Sonnet low or medium for clear merges, small fixes, docs and reports; Opus high wherever quality could suffer. Say which you used in each report. No fan-out for small jobs.
- Say "NEW SESSION TIME" (first line, capitals) after each big milestone, or when the session gets long. Write docs/HANDOFF.md first.
- Code:
  - rules/*.js stay separate files;
  - the golden is unchanged unless a rules change is approved;
  - old saves must load.
- Hands off: the approved city look, province outlines, roads, the sea, the city sheet tiles.
- Art:
  - never redo a picture unasked;
  - the Gemini check only flags, with no automatic retry;
  - no red cross on white anywhere (use a green cross);
  - CoN references are for layout only, and are never committed to the game.
- Security:
  - never read, print or commit the Gemini key (the proxy injects it) or TRIPO_API_KEY;
  - the owner's email is private;
  - no model names in commits or code, except the commit trailers.
- Downloads go in their own empty folder and are run with `python3 -I`.
- Commit trailers come last:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01KVGBc2Umi6eiR6tSvLXXtJ
  ```
  Use the new session's own Claude-Session line if the system gives one.
