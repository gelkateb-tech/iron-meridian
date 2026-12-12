# Handoff: 2026-12-10 12:45 UTC (Step 1b/2 session, branch claude/compassionate-cray-r5zl80)

Read first: docs/STANDING-RULES.md, then this section, then docs/OWNER-NOTES-2026-12-10.md (owner 01:41, verbatim: map pick, city look, Tripo HD), docs/OWNER-NOTES-2026-12-09.md (22:25, 23:45), docs/MAP-ZOOM-1209.md ("Texture tests, 10 December"), docs/QUEUE.md Step 1b/1c lines dated 2026-12-10.

## Where things stand (10 December)

- **10 Dec 22:40 UTC: master = de17a2e7 = the Tripo units merged (owner's A2 OK), default on (?tripo=0 today's), sheets in assets/units-tri/ fetched on first draw; golden same. build.js refuses on master (926 files, 318.7 MB > 500 / 256 MB): no claude.ai Dev Build from master until the owner picks a host. The session branch has NOT taken master yet (so it can still publish to claude.ai if the owner says yes to Q2). Running: cities3d (+ ct-tex Sonnet batch), fixes-1210b, fx-blasts-1210, ui-polish-1210, cargo-1210.**

- **10 Dec 21:55 UTC: owner 16:48 (UTC-5; verbatim in OWNER-NOTES-2026-12-10.md; rule C in STANDING-RULES).** Reply sent (shots messages/2026-12-10/21-55-reply-main.md). Running (worktree agents): A2 Tripo merge to master (Opus high, branch tripo-merge-1210; owner OK'd this master merge; push master only after review + golden); A3 cities test (Opus high, cities3d-1210; returns first with the texture list + cost, then a Sonnet-medium Gemini batch job, then resume it); A4+A5 bubbles resource-only + planes on top (Sonnet medium, fixes-1210b). Tripo units don't fit claude.ai (≈950 files, >400 MB with the texture): owner picks hosting (Q1) and whether fixes go on a claude.ai Dev Build without Tripo (Q2). Part B is the Tripo session's (owner pasted it there).

- **10 Dec ~14:00 UTC (overnight rules still on).** Since 12:45, merged into this branch and pushed:
  - icons-1210 (64aef27d): shield side buttons, jet tag, dug-in shield, profile hologram (real 360° turn), shop tabs hidden. docs/ICONS-1210.md (7 owner questions).
  - map-bubbles-1210 (4ee642b3): one bubble kind on every city and countryside province, name declutter, anchors from hex 40-55 (DECISIONS MAP-18; 8 owner questions in the agent's report, sheets shots/2026-12-10/bubbles/).
  - Day/night line fixed (89ed2204): the far light's copies met at the sun's meridian; now one repeating fill. Owner checks on the Dev Build (not reproducible in the software renderer).
  - Golden same after each; build 479 files.
- roads2-1210 merged (60704b9c): dots/stubs/crossings/spur triangles fixed; rules diff empty against 545065fd (against master it differs only by tonight's approved rules); golden same; 479 files; sheets shots/2026-12-10/roads2/. Not yet on a Dev Build (v86 is before it).
- **Running:** world texture cloud session (render ~13:30 → ~00:30 UTC, mountain add-on after). Tripo session (credits 30 left; waits for top-up).
- **Waits for the world texture:** clouds (realistic, on the globe, fade sooner), snow detail, preload/keep zoom levels.
- **Morning:** Dev Build from this branch + ONE reply (finished, Dev Build, every question), merged with the Tripo session's list.
- **Dev Build v86** published 14:00 UTC (version 1796911204-3dcf, 478 files; RELEASES.md). Byte ranges can't be tested from here; the world session was told to probe at runtime (Range bytes=0-0 → 206 or whole-pack fallback).
- **Morning reply draft:** docs/MORNING-REPLY-1211-DRAFT.md (fill the TODO lines, then send once).

- **10 Dec 12:45 UTC (overnight, owner rules verbatim in docs/OWNER-NOTES-2026-12-10.md "overnight rules").** Done since 11:15 and on this branch (60405d74 + later):
  - All helper jobs merged: quick fixes, the plane landing rule (AIR-7), the Nuclear Submarine and globe proposals, the 30 city buildings (36 in CB_META).
  - City levels look: the 7 levels side by side desktop + phone (shots/2026-12-10/city-look/city-levels-1-7-*.jpg). Istanbul fixed: cityLandK grows a town's radius by the sea inside its circle (Istanbul 973 buildings, Ankara 662; levels 15/47/143/299/437/662/973). Istanbul has fewer high-rises than Ankara on desktop (narrow land: tall towers must lean onto land) — owner question.
  - The city look is now on EVERY town by default (owner 04:55 part 4); ?cb=ankara = the old Ankara-only test, ?cb=0 = boxes. Phone speed: tools/city-speed.js.
  - docs/WIN-LIMITS-TESTS-1210.md (test results; AI can't stand in for a strong player; 3 options; no limit chosen, WIN_VP null).
  - docs/HOSTING-PROPOSAL-1210.md (claude.ai Dev Build can't load outside pictures; Cloudflare Pages recommended, free; measured phone load times).
- **Running:**
  - Gemini icon pass (Step 1 h) in a worktree agent (Sonnet, medium), branch icons-1210: plane icon in the unit marker, 4 side buttons as shields with advisor portraits, dug-in icon, profile hologram loop, shop placeholders hidden. Cost estimate written first; stops over $3. Deal/shop art skipped (waits for gold prices).
  - Full world texture: cloud session session_01KVGBc2EDqiyTsMtTTwQMvv on env iron-meridian (Opus, high), branch maptex-world; reports by send_message. Merge after review.
  - Tripo session session_01KVGBc1ap4jrvH7QKg7RrWZ (no top-up tonight; ~1,870 credits; asked for its morning list).
- **Next here:** after the world texture, the rest of Step 1b (owner 04:55 part 6: bubbles, names fading, port anchors, clouds, soft day/night, preload, roads round two). Morning: Dev Build from this branch + ONE reply (finished, Dev Build, every question) merged with the Tripo session's list.

### Earlier on 10 December
- **10 Dec ~11:15 UTC: OVERNIGHT (owner rules, verbatim in docs/OWNER-NOTES-2026-12-10.md "overnight rules"): keep working; questions go in one list; morning: one reply (finished, which Dev Build, every open question).** Running now:
  - Win-limit test games (tools/win-limits.js: AI-only 45-60 day games, hawks stand in for a strong player, set coalitions; outputs in the scratchpad wl-*.json). The owner decides the limits; until then the win stays the land rule.
  - Helpers in worktrees (merge into this branch after review): Step 1 quick fixes (Sonnet, medium), the plane landing rule (Opus, high), Nuclear Submarine + globe proposals (Opus, high, docs only), the 30 city buildings (Sonnet, medium; gen-art.py + cutout-city.py, CB_META for 36).
  - Committed: city levels + VP by level + growth + CBRN on cities + AI by level (24abeaa7), town look by level (CLV_LOOK, lookPop). Note: Istanbul (L7) still draws small: its footprint is capped by its province's size (r0 in cityPlanGen): tune with the 7-level side-by-side.
  - Next for this session: the 36 buildings into CB_META, the 7 levels side by side (desktop + phone), then the Gemini icon pass (Step 1 h: cost first, sheet), then Step 1b leftovers (owner 12:32 part 3: bubbles, names, anchors, clouds, day/night, roads; preload waits for the final texture).

- Session branch claude/compassionate-cray-r5zl80 (pushed). Not merged to master, no Dev Build since v85. On it: the plane badge fix (above the drawn plane), the flat far plane icon without its dark edge, the texture test tools (tools/map-tex-test.py, map-tex-blender.py, map-tex-gemini.py, map-tex-grade.py) and docs. Golden same.
- **12 Dec 05:10 UTC: cargo-1211 DONE (93c21e7e on markers-1211; not merged): Shipping routes setting removed (old prefs ignored); ships spread along every lane zoomed out (36 close in up to 110 zoomed out, TRSHCAP 120); no ships/trucks/lane lines at the minimum zoom or globe (fade in over the first 26% above it); lane lines only while a warship/fleet is selected (Escort/Raid/Blockade live on that bar); red cut routes and orange detours still always drawn (as the old Off); ?lanes=on old look; tradeShip/trKind untouched (only the TRSH line) for the Tripo merge; there is no Trade map mode in the game. Golden same; build exit 0; phone faster in normal play (lines hidden). Shots shots/2026-12-11/cargo/. Questions K1 'fully zoomed out' = minimum zoom only?, K2 lanes for a selected foreign fleet, K3 hide cut/detour lines too, K4 wreck flashes and CONTESTED/BLOCKADE markers only with lanes, K5 dots vs real ships near min zoom, K6 110 ships, K7 land trucks follow the same rules.**
- **12 Dec 04:30 UTC: markers-1211 DONE (cc8e0634 on cities-v85-1211; not merged): planes drawn above all ground markers, wing badges after all aircraft; dug-in icon already close-in only (DUG_HEX 122, no change); resource pins: teardrop + C14 picture + soft pale glow, no outline, neutral on any land, fading in hex 76-110 (before the dug-in icon); city names 'Kabul(6)'; tag symbols: 8 families (infantry, armour, artillery, air defence, EW, helicopters, heavies, drones) x 3 code-drawn options behind ?tags=A|B|C or per family (?tags=inf:A,heavy:B), default today's; fighters, rebels, ships untouched. ?bubz=old old pin zoom. Golden same; Cloudflare build 4,558. Shots shots/2026-12-11/markers/. Questions M1 pick A/B/C per family (heavies C, drones B, armour C look weak), M2 pin zoom band, M3 pin size/glow/land tint, M4 '(level)' at every zoom and on non-city capitals, M5 dug-in icon OK as is, M6 plane bodies over other wings' badges. Cargo ships job starts on top of markers-1211.**
- **12 Dec 03:40 UTC: fx-examples-1211 DONE (1581ddb3 + 247f1677 on ea1104db; not merged): explosion examples behind ?fxb=1 / Developer panel, off by default; Blender 5.3.1 (pip bpy, headless Cycles) renders an original sheet assets/art/fxb-sheet.webp (2048, 0.95 MiB: fire, smoke, gas, mushroom; Mantaflow is broken in bpy, so volumes from noise-warped spheres); ballistic/cruise x conventional/chemical/nuclear + ICBM, battle blasts (tank, infantry, artillery, naval); golden same; Cloudflare build 4,557; phone frame cost about +1 ms median. To do in the build-out: tinted copies use 16-55 MiB memory, drop unused ones (look unchanged). Doc docs/EXPLOSIONS-EXAMPLES-1211.md (sounds note section 5, plans section 8). Shots shots/2026-12-11/fx-examples/. Questions X1-X9 (doc section 7): battle blasts by shooter's weapon or target, fire/smoke feel, chemical shade/bomblets/28 s, nuclear sizes/times, cruise blast forward, muzzle flash spots, infantry dust colour, Effects Low on phones, sounds hand-over.**
- **12 Dec 02:10 UTC: cities-v85-1211 phase 2 DONE (e1b11a28 on 44e85f53/55e01e5b; not merged): Gemini tiles wired as the default v85 look (?ctex=0 plain v85, ?ctex=mock, ?city=v88 today's look); each wall tile laid by its own storeys/bays (houses and shops: ground floor once; no picture redone); construction options behind ?cons=1|2|3|g (code tower crane, luffing crane, mobile crane, Gemini crane; frame, scaffolding, trucks, dust; no progress ring), default off; point 8: v85 also cuts shore buildings at the coast (Tunis, Istanbul clearest), not fixed; golden same; Cloudflare build 4,558 files; phone speed: textured v85 at least as fast as v88. Sheets: shots/2026-12-11/cities-v85/ (3-way Ankara/Istanbul/Brussels desk+phone, cons-options, point8, wall tiles). Questions C1 fix the cut shore buildings, C2 which construction option, C3 textured walls read darker: OK or lighter, C4 redo any of the 36 flagged tiles, C5 pick the look before the Dev Build. Map markers job starts on top of this branch (it touches the label tiers).**
- **12 Dec 01:30 UTC: winlimits-1211 DONE (a58a95af + f2d53f2d, on hospitals-1211): world VP at full morale day 25/30 = 4,880/4,917 -> 4,900; solo 1,225; coalitions 2: 1,960, 3: 2,610, 4: 3,271, 5+: 3,920 (nations world only; classic keeps the land rule); golden same; no nation/coalition reached a limit in 60-day AI games; docs/WIN-LIMITS-1211.md; shots shots/2026-12-11/winlimits/. Questions W1 hospitals in the figure, W2 score bar always VP, W3 the capitals win (11) now usually decides first: keep/raise/drop, W4 a scripted strong-player test.**
- **12 Dec 01:10 UTC: oldsave-fix-1211 DONE (f932edbe): the old-save check was too strict (S.clv is built lazily on the first city-level read); the game is fine; test fixed (+ stale shop-tab check); .test/lobby-screens.js ALL PASS 219; golden same. Merge note: overlaps quick-1211's .test/lobby-screens.js edits near line 113. Disk was 98% full: deleted the regenerable .test/assets copies in finished worktrees (15 GB free now). tripo-preload-1211 running (Opus medium).**
- **12 Dec 00:50 UTC: maptex-smooth-1211 DONE (49958c76; the square patches are baked into the r20 pages; phones soften each r20 page once at decode (?soft=0/1/2); golden same; no measurable frame cost; sheets shots/2026-12-11/maptex-smooth/). Questions: stronger (2 halvings, mushier) or as is; desktop too?; r10 too?**
- **12 Dec 00:30 UTC: icons-1211 DONE (7df03b05; 15 emblem options (5 nation groups x A/B/C) + 11 diplomacy icons (framed + bold unframed; dove reused); ~$0.90 Gemini; not wired; sheets shots/2026-12-11/icons/). Questions: pick per group; relation icon colours (all blue like the dove, or keep today's colour coding); emblem shape in the research banner (shield or diamond); "five doctrines" read as the five nation groups. oldsave-fix-1211 started (Opus medium).**
- **12 Dec 00:10 UTC: quick-1211 DONE (92067633: casualties ON, golden hash changes only because S.mcas is saved, dice/forces/log identical; Achievements + Command Pass hidden via LB_HIDE; shots shots/2026-12-11/quick/). Questions: a) casualty display now or with the newspaper; b) re-record golden now or later; c) hide the Achievements block in World statistics + achievement toasts; d) hide the "Seasons are coming ... Command Pass" news item. PRE-EXISTING FAILURE found: .test/lobby-screens.js "old save: Play opens it exactly as before" fails on the session branch without this job: to investigate. icons-1211 started (emblems + diplomacy icons, Gemini cap $1.50 to stay over the $5 floor).**
- **11 Dec 23:55 UTC: weather-1211 DONE (eaaef013; storms removed, blizzards look-only, snow clouds north of 62N; golden CHANGES from day 1 (approved rules change; new lines in scratchpad golden-new.txt, re-record on merge); 5 look questions in its report: extent 62N, density, drift, wind sound, night colour; sheets shots/2026-12-11/weather/). maptex-smooth-1211 started (Sonnet medium).**
- **11 Dec 23:40 UTC: c85 Gemini batch DONE (44e85f53; 54 pictures, $2.41; 36 flagged weak, redo = owner; contact sheet shots/2026-12-11/cities-v85/). Cities phase 2 running (wire textures, 3-way sheets, construction). hospitals-1211 DONE (33a1d9df; golden same; sheets shots/2026-12-11/hospitals/; owner questions H1-H6 in docs/HOSPITALS-1211.md s.10; city Hospital not drawn on the map yet = H4). winlimits-1211 started from hospitals-1211 (Opus high).**
- **11 Dec 23:00 UTC: missiles-plan-1211 DONE (76d7ab24, plan only: docs/MISSILES-WARHEADS-PLAN-1211.md; 12 owner questions inside, one at a time; CoN warheads-per-shot not found, 1/2/3 proposed). Explosions examples job started (fx-examples-1211, Opus high; Blender via pip bpy). NOTE: worktrees can start at de17a2e7 (old master): every brief must base on the session branch tip.**
- **11 Dec 22:40 UTC: OWNER AWAY: "Work through your whole queue in order without waiting on me. If you hit a question, park it, note it, and move on to the next decided task. Don't merge anything; I'll review everything when I'm back." So: NO merges (not master, not the session branch, not devbuild); every job stays on its branch for review.
  - Ready for the owner's go when back: Tripo tripo-test e355e594 to master (25 models + Contract Riflemen, owner OK'd; merge without tripo-out/show/).
  - Running (5): c85 Gemini batch (Sonnet, in the cities-v85-1211 worktree), quick-1211 (casualties ON, hide Achievements/Command Pass; Sonnet), hospitals-1211 (Opus), weather-1211 (Sonnet), missiles-plan-1211 (Opus, plan only).
  - Next as slots free: cities phase 2 (wire textures, three-way sheets, construction options; Opus), explosions examples (Opus; Blender?), win limits after hospitals (Opus), map markers then cargo after cities (Sonnet; markers skip the ship tag), world texture phone smoothing (Sonnet), emblems + diplomacy icons (Gemini, Sonnet; balance near the $5 floor: may park), Tripo loading (Opus medium, after the Tripo session's batches).**
- **11 Dec 12:25 UTC: Cloudflare Dev Build LIVE and LOCKED (probe: 302 to Access). devbuild deploys via GitHub Actions. Owner doing login step 3 (his own check on phone). Cities job running (cities-v85-1211, Opus high: v85 look back, texture plan + cost, construction options, sheets). Tripo session: 25 models + soldier on tripo-test await owner picks.**
- **11 Dec 06:10 UTC: hosting changed (owner): Cloudflare's Git link failed, so GitHub Actions deploys devbuild (.github/workflows/devbuild-deploy.yml; secrets set by the owner). First deploy running. Then: owner turns on Access, step by step. QUEUED right after the lock: owner's CITIES DECISION (OWNER-NOTES, 11 Dec 06:06): v85 shapes + Gemini textures, construction options, three-way sheets.**
- **11 Dec 04:40 UTC: cities round 4 done (cities3d-1210 d52f945b, dense plan behind ?cd=1, default round 3; golden same; speed same; sheets shots/2026-12-11/cities-round4). Dense does not close the gap: today's towns are ~3x bigger and their pictures overlap. Cities parked on the owner's pick (keep sizes / bigger towns / let buildings overlap more). Point 10 construction waits on the cities OK.**
- **11 Dec 03:05 UTC: casualties-1211 (off by default) and art-g-h7-1211 (candidates, not wired) merged into the session branch; golden same; 31/31 casualty checks; Cloudflare build 4,556 files OK. The plain claude.ai build is over its 500-file limit since master (Tripo) came in: claude.ai Dev Builds have ended; `devbuild` on Cloudflare is the Dev Build (kept at bb04b0af until the owner checks it live). Cities round 3 done (cities3d-1210 93399f89, sheets shots/2026-12-11/cities-round3): per building close, whole view still less dense than before; round 4 running = a denser option behind a switch (default round 3), to show the owner both. Owner question: denser plans, or bigger towns.**
- **11 Dec 02:30 UTC: HOSTING (owner 20:10 local): Cloudflare Worker with static assets, built from branch `devbuild` (bb04b0af: master's Tripo units + v88 + world texture, merged and checked with wrangler dev, desktop and phone, no page errors). Waiting for the owner to connect the repo (step 1 of 4 sent) and turn on Access; then he checks the live link on his phone. docs/HOSTING-CLOUDFLARE.md. Also done: Step 1d-e art (branch art-g-h7-1211, sheets shots/2026-12-11/logos-flags), Step 1f casualties (branch casualties-1211, off by default): both unmerged, owner questions. Cities test still running (quality pass).**
- **10 Dec 23:00 UTC: Dev Build v88 live (A4/A5, dug-in zoom, cargo on, the full world texture; without Tripo units, which are on master but over this host's limits). Running: cities3d-1210, fx-blasts-1210, ui-polish-1210, peace-icon-1210 (local agents); the Tripo session waits for the owner's picks and the top-up. World texture session done. Queued: point 10 construction after the cities OK. Owner questions below.**
- **10 Dec 10:30 UTC: owner 04:55 (verbatim in docs/OWNER-NOTES-2026-12-10.md; rule 0 in STANDING-RULES). Tripo part 2 passed to the Tripo session. Done and sent: city buildings fuller (Ankara again), the 36-type list (docs/CITY-LOOK-1210.md) and the population/VP proposal (docs/POP-VP-PROPOSAL-1210.md, levels drafted in tools/city-levels-draft.json). Waiting for both OKs; then the other 30 buildings and the city levels together. Nothing merges without the owner's OK; Dev Build first.**
- **10 Dec 09:20 UTC: city look, the first 6 buildings are in the game on Ankara and sent to the owner (docs/CITY-LOOK-1210.md); waiting for the style OK. Then the 30-type list, the other 24, then the full world texture.**
- **10 Dec 09:40: owner OK'd the warm map (03:29); grey lighter done. NOW: Step 2's city look, 6 buildings first on Ankara (brief verbatim in docs/OWNER-NOTES-2026-12-10.md part 2), then the full world texture.**
- **10 Dec 08:30: the warm look is in the game for the test areas and sent to the owner; waiting for the OK** (docs/MAP-ZOOM-1209.md "In the game"). Then Step 2's city look starts.
- **Step 1b (Opus, high): the owner picked the warm game look of way (c)** ('g' grade in tools/map-tex-grade.py) **with the mountain add-on at the close zooms**. NOW: build it into the game for the test areas (Ankara, the Amazon, the Caucasus), then in-game shots desktop + phone at every zoom, file size, phone speed, the before/after zoom clip; check own green, enemy red, borders and units stand out on the warm land (if lost, adjust those colours, not the land) and show the owner. Then the full world texture, then the part 3 items (QUEUE 1b).
- Data: the public-domain data (NOAA ETOPO 2022, Natural Earth I) is on helper branch claude/mapdata-step1b-1796873631 (mapdata/README.md has the bounds). The world-wide 15"/30" downloads need the "iron-meridian" environment (env_0182vAUsXUopdyC6RzoocCWm; it allows www.ngdc.noaa.gov and naciscdn.org). This session could not move onto it; a new session started on it can.
- Blender: pip bpy 5.3.1 works in a venv (python3.11 venv, `pip install bpy`), Cycles CPU, ~30 s a 1024 px frame.
- **Step 2, first item (the city look)** waits for the owner's OK of the warm map in game. Brief verbatim in OWNER-NOTES-2026-12-10.md part 2.
- **Step 1c Tripo**: cloud session session_01KVGBc1ap4jrvH7QKg7RrWZ (Opus, high), branch tripo-test, originals on tripo-originals. Owner 01:41 part 3 sent to it word for word (HD for all; owner topped up $20; batch: soldier C, transport B, four tanks, frigate HD; then in-game shots). Relay its replies to the owner word for word with pictures, and the owner's answers back.
- Balances: Gemini about $15.8 (Tripo session spent ~$0.16 on concept redos). Tripo: 235 credits before the owner's $20 top-up; the Tripo session reads the new balance.

---

# Previous handoff (2026-12-09 12:45)

## Handoff: 2026-12-09 12:45 UTC (after Dev Build v85)

Start here in a fresh session. Read in this order:
1. **docs/STANDING-RULES.md**: the owner's rules 1-3 and the 12:32 unit-concept rule, verbatim, plus every older standing rule. These override everything else.
2. **This file**: where things stand and what to do next.
3. **docs/QUEUE.md**: the full ordered list, under "Running", status 2026-12-09 12:40.
4. **docs/OWNER-NOTES-2026-12-09.md**: every owner message of 9 December, verbatim (04:45 list, add-on, 06:51 references, 11:09 gold/phone/Tripo, 12:16 red undo, 12:32 part 2).

## Where things stand

- **master = 2796c2b** (plus a docs commit on top for this handoff), pushed. The session branch claude/youthful-franklin-151xqj is the same.
- **Dev Build = version 85**, https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R (453 files; play.html is never published). See RELEASES.md "Dev Build v85". The owner is told v85.
- **No job is running.** No helper agents, no workflows. The Tripo cloud session is idle. Nothing is half done.
- Golden unchanged: `bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints `GOLDEN same`.

## What 9 December decided (short; verbatim in the owner notes)

- Step 1a done and in v85: tap again to deselect (B1), the phone long-press fix. The darker enemy red (B8) was built and then **undone at the owner's word (12:16)**: the old red stays; B8 is closed, no recheck on the new map.
- Gold: about 1,400 gold per $1, like CoN (ECO-18). The price table is docs/GOLD-PRICES-1209.md (sent 11:36, 10 questions). **The owner answers separately. Do not apply it yet.** After the OK: one job (Sonnet, medium) applies every price before any other gold feature, old-save gold x the same factor, with an old-save check.
- Tripo Q7: no to both (keep every frame, load every doctrine; keep full-quality originals). Q8: yes, one aircraft and one ship in the next test, within the 335 credits, no top-up before the owner's OK.
- New standing rule (12:32): every new unit gets a Gemini concept picture first, in its doctrine's style; the owner OKs it; then Tripo.
- UNI-15's city diamonds are overridden (remove them; Step 1b).

## Publishing the Dev Build (works this way)

- `node tools/build.js` (stops over 500 files; the host refuses more than 511 a version).
- `mcp__claude-artifacts__list_files` on slug 6bd1d78a-c5c9-4731-b332-bcda47e0b348 (its output is large: it is saved to a file; compare its sha256 with dist/test by script).
- `mcp__claude-artifacts__publish_files` with slug, base_version (get_artifact), and only the changed/added files (`as` = path under dist/test, `path` = absolute path), `remove` for removed ones. At most 255 entries a publish. index.html's hash never matches (the host wraps it). Copy each changed file onto itself first (no hard links into the repository). Then `rm -rf dist`.

## Jobs and branches

| Item | Branch / place | Status |
|---|---|---|
| Step 1b, map texture and zoom, with the owner's part 3 additions | new branch from master | NEXT. Opus, high. Scope in docs/QUEUE.md Step 1 b |
| Step 1 quick fixes (part 4) | new branch | Queued (Step 1 g). Sonnet, medium |
| Gemini art pass (part 5) | new branch | Queued (Step 1 h). Cost first, then the sheet. Sonnet, medium |
| Tripo test (Step 1c) | cloud session `session_01KVGBbxoZSQMXwsnZRLkN9S`, branch `tripo-test` 32a6068 | Idle. Send it answers 1-6 (owner notes add-on), Q7/Q8 (11:09), the zoomed-out plane note (12:32 part 6), and the new concept-picture rule. 335 credits |
| Missile Defence rules | `aa-job3` | Step 2 |
| Insignia (B7) | `xp-insignia` 552c7de (~$0.39 sample, not in the log until merged) | Step 2 |
| 3 celebration styles | `xp-celeb-a/b/c` | Step 2, after the insignia |
| Nuclear Submarine proposal (part 8) | none yet | After the Missile Defence rules. Opus, high |
| art-gold-g2 | `art-gold-g2` 8f734dc | Tools ported to master (v85). Keep the branch: it holds Styles 1 and 3 |
| proposals-1202 | `proposals-1202` | Merged (v85). Can be closed |
| To close (owner OK 12:32) | xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130, qf-badges | **Not closed**: this session's permission guard refused the branch deletes and archive tags. polish-final (5 commits) and art-gemini-1203 (4) are not in master; the others are. The owner can delete them on GitHub, or allow it |

## The next steps, exactly

1. **Step 1b: map texture and zoom** (Opus, high). Free part first: a slow zoom recording globe to close-up, desktop and phone, every switch point and why. Then 2-3 ways to make the texture (Blender from public-domain data / Gemini / mix; can Blender run in the cloud container?), tested on Ankara at every zoom, desktop and phone, file size and phone speed. Cost first, before/after zoom clip, **wait for the owner's pick**. The part 3 additions (city diamonds out, one resource bubble everywhere, decluttered names, later port anchors, satellite-photo clouds also on the globe and fading sooner, soft day/night edge keeping the glow, preloaded zoom levels tuned on the final texture, snow detail, roads round two) are in its scope now, so the map and zoom are reworked once. Photos: shots/2026-12-09/owner-refs/ (fetch shots with an explicit refspec).
2. Then the rest of Step 1 in docs/QUEUE.md order (1c Tripo, 1d name and logo, 1e flags, 1f casualties, 1g quick fixes, 1h art pass). 1g and 1h do not depend on the map and can run beside 1b if the owner wants speed.

## Open questions for the owner (10 Dec 23:00 UTC; each item parked, other decided work goes on)

- Hosting: A Cloudflare Pages or B Netlify (docs/HOSTING-PROPOSAL.md), and whether to add a login lock. Master (Tripo units) is over the Dev Build host's limits, so it cannot be published there.
- A4/A5 fixes: put them on a claude.ai Dev Build without the Tripo units? (The session branch has not merged master, so it can still publish.)
- Planes on top: only the same owner's planes go over ground units today. Should allies count as the same side?
- Clouds point 9 (rain storms are rules: they ground aircraft and slow forces): a keep them shown another way / b draw rain like the blizzards / c remove rain storms from the rules.
- Tripo: all nations' units; the old look flashing before a sheet loads; mixed looks.
- Tripo picks (shots/2026-12-10/tripo-redo/, reply messages/2026-12-10/22-43-reply-tripo.md): sheets 01-09 old or new per unit; sheet 10 soldier pictures (SF, Paratroopers; Marines new or old); Rocket Artillery or SAM option 1 (11) or 2 (12). Tripo still 30 credits; nothing built.
- DECIDED 11 Dec: cities keep v85 fixed sizes (owner "okay v85 fixed sizes"); ?citylv=1 stays parked.
- City size table (docs/CITY-*.md, the cities test report). Growth 1%/day. Supertall.
- Cities: denser plans inside the smaller towns, or bigger towns (round 3 sheets; round 4 shows the denser option).
- Dug-in icon zoom: 122 now (fade to 136), or 90, or 60 (shots/2026-12-10/fixes-a4a5/).
- Explosions point 7 (merged b2786fd0, off by default; ?fxb=1 or Developer panel > Explosion examples; plan docs/EXPLOSIONS-PLAN-1210.md; clips shots/2026-12-10/explosions/): the 11 choices in the plan (direction code-drawn vs fx-video clips, chemical colour, chemical spray/airburst, arrival streaks, nuclear dome and fallout, Blender fireball later, battle blasts by unit kind, city hits, globe, 3 boom sounds, close fx-video). Then the build (Opus high).
- Points 2-3 missile dropdown + research flag header (local branch ui-polish-1210 at 35ee35ff, NOT merged: the owner sees it before any Dev Build; shots/2026-12-10/ui-polish/): OK to put on a Dev Build? Choices: two columns + silos row; the "Missiles · N ready" bar; existing art vs new Gemini tile icons (~$0.25); folded edge vs soft fade under the badge; phone streaks behind "RESEARCH"; still vs slow animated wave.
- Peace icon (shots/2026-12-10/peace-icon/; merged ef1e1cb0, today's icon still the default, ?peaceIcon=dove|hand|flag on the test page): which of the three; a frameless bolder version for the 36 px list diamonds (a new Gemini picture); redo the other five relation icons to match (a separate job)?
- World texture (merged into the session branch 2b61dfb4; sheets shots/2026-12-10/map-world/): 1 the mountain add-on is 60 MB not ~17 MB: keep full, or a smaller footprint (relief over 1200 m, or r20 only over 1500 m)? 2 keep the snow-line fix on high plateaus (Tibet was all white)? 3 square paint patches at the closest phone zooms: keep, or a smoother finish for r20 only? 4 phone settled render +0.35 to +0.75 s (slowed phone): accept, or a follow-up to win part back?
- Cargo ships (merged 88f97223; sheets shots/2026-12-10/cargo/): 1 when the 36-ship drawing cap cuts ships zoomed out, keep the route-list order or spread them across routes (drawing only)? 2 zoomed out the ships fade to nothing: keep lanes-only there, or keep ships visible further out? 3 a player who picked Off before today gets On once (can't be told from the old default): OK?
- Win limits options; the gold table's 10 questions.
- Older lists still open: icons (7), bubbles (rim, held points, anchors, fade bands, sizes, fixtures), plane landing (6), Nuclear Sub (9), globe (7), roads (Ankara layout, junction dots).
- Closing the five old branches (blocked here). The War Cabinet Extras button at the Mercenary Outpost (untested, left out).

## Balances

- **Gemini:** about $9 or less (10 Dec 22:50: $12.3 less the Tripo session's $3.20; fx, ui-polish and peace-icon jobs capped at $1.50, $1.00, $1.00 still running. Each branch logs its own spend, so add them up; tools/gen-art.py guard; floor $5; cost first; stop and ask past $12 in one job).
- **Tripo:** 30 credits at 22:16 UTC 10 Dec (the owner's $32 top-up had not arrived yet).

## Rules a new session must keep (short; full text in docs/STANDING-RULES.md)

- Every owner message and every reply, word for word, to the shots branch: messages/<date>/<HH-MM>-reply-<job>.md and <HH-MM>-owner-<topic>.md (UTC), pushed with any pictures, verified with `git fetch -q origin shots && git ls-tree --name-only origin/shots messages/<date>/`. Pictures: shots/<date>/<job>/, JPG, at most 1600 px.
- A new owner message never cancels a running job unless it says cancel/stop with the job's name. Briefs quote the owner verbatim.
- Model and effort per job by Rule 2; say which in each report. No fan-out for small jobs.
- "NEW SESSION TIME" first line after each big milestone; write this file first.
- Code: rules/*.js separate; golden unchanged unless a rules change is approved; old saves load.
- Hands off: approved city look, province outlines, roads (except the owner's roads round two in 1b), the sea, city sheet tiles.
- Art: never redo a picture unasked; the Gemini check only flags; no red cross on white; CoN references for layout only, never committed to the game.
- Security: never read or print the Gemini key or TRIPO_API_KEY; the owner's email is private; no model names in commits or code except the trailers.
- Downloads in their own empty folder, Python on them with `python3 -I`.
- Commit trailers last: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and the session's own `Claude-Session:` line.
