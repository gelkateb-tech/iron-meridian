#!/bin/bash
# The standard checks (BUILD.md "Standard checks"): run them all before a merge. bash tools/checks.sh [log folder]
# One log per check in the folder (default .test/checks-log) and summary.txt there: one line per check, "<name> <exit code>" (0 = passed).
# The browser tests run one after another: run side by side on a loaded machine their tap checks fail for want of frames (controls.js, 2026-11-26).
# The build's ./dist is deleted at the end (it is not kept in the checkout).
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT" || exit 1
L="${1:-$ROOT/.test/checks-log}"; mkdir -p "$L"; : > "$L/summary.txt"
run(){ local n="$1"; shift; timeout 2400 "$@" > "$L/$n.log" 2>&1; local r=$?; echo "$n $r" >> "$L/summary.txt"; echo "$n $r"; }
run lint node tools/split-lint.js
run mkpage bash tools/mkpage.sh
run golden node tools/split-golden.js 10 12345
run headless node tools/headless.js --check
run fire-modes node .test/fire-modes.js   # (WAR CABINET: the fire modes; Aggressive never starts a war, Shoot on Sight does; old saves play as before)
# the browser tests, one at a time
run uic node .test/units-in-cities.js
run pinpoint node .test/pinpoint.js
run waypoints node .test/waypoints.js
run pinpoint-guard node .test/pinpoint-guard.js   # (PINPOINT-3: moves, waypoints, fleets and drags end on the tapped spot on a map with garrisons)
run deselect-tap node .test/deselect-tap.js .test/page.html   # (B1: a province, a city, your force and a foreign one tapped again are released; a long press never; no page text selection outside the text boxes)
run controls node .test/controls.js
run rebels2 node .test/rebels2.js
run d10 node .test/d10.js
run dealings node .test/dealings.js
run anchor node .test/anchor-check.js 1440 900 1
run stack-shots node .test/stack-shots.js   # (army efficiency: the panel line, Merge, convoys, crowding, desktop and phone)
run patrol-loop node .test/patrol-loop.js   # (PATROL LOOP: the patrols' small, slow orbit, easy to tap; the sight ranges the same)
run feel node .test/feel.js                  # (the polish job: taps, orders and building marks and sounds)
run fp-battle node .test/fp-battle.js         # (the polish job, round 2: battle embers, first contact, won and lost, war breaks out)
run fp-final node .test/fp-final.js           # (the polish job's last step: the old war warning, the Defeat and Victory screens without achievements, no shake on hit, the Paused tab, the teal bar buttons)
# nat-oldsave loads a save of the old build (master 8d9051c) into this one: that build is made once in .test/base8d9 (not kept in git)
if [ ! -f "$ROOT/.test/base8d9/.test/page.html" ]; then echo "making .test/base8d9 (the old build nat-oldsave needs)"
  rm -rf -- "$ROOT/.test/base8d9"; mkdir -p "$ROOT/.test/base8d9" && git -C "$ROOT" archive 8d9051c | tar -x -C "$ROOT/.test/base8d9" && bash "$ROOT/.test/base8d9/tools/mkpage.sh" > "$L/base8d9.log" 2>&1; fi
run natold node .test/nat-oldsave.js
run mkt-oldsave node .test/mkt-oldsave.js   # (the Market on old saves: four saves from before the order-book rework and the 0.1 price step load, trade and play on)
run lobby-layer node .test/lobby-layer.js     # (the lobby's data layer: every call's fields, every greyed item's reason, old saves adopted, no page or network code)
run lobby node .test/lobby-screens.js         # (the screens outside the game on a desktop and a phone; makes .test/basec39 once, master c39d20c's page, for the old-save check)
run xp-unit node .test/xp-unit.js           # (XP and ranks: the XP table against the formula, the rank table, a kill/building/win example, old profiles)
run xp-page node .test/xp-page.js           # (XP and ranks in the page: old saves and profiles, the XP lines, the save, the reward celebration, skip, Battery saver, no Dev toggle in the public build)
run replays node .test/replays.js             # (REPLAYS IN ARCHIVES: the record kept at a game's end, replays to the end owners, old entries, storage full)
run replay-screens node .test/replay-screens.js   # (REPLAYS IN ARCHIVES on the page: the Replay buttons and the replay view, desktop and phone)
# the balance checks, one after another too: balance plays in a browser, and run beside nations-balance on a loaded machine its page crashed
# ('Target crashed', PINPOINT-3, 2026-11-27); eco-check and stack-duel are heavy plain Node runs, so they take their turn as well
run balance node tools/balance.js
run natbal node tools/nations-balance.js
run eco node tools/eco-check.js --scenarios
run duel node tools/stack-duel.js --scenarios
# mercenaries (docs/MERCENARIES.md 5): the scenario checks (outpost, cap, capture, unpaid mercenaries leaving, Q13 switch, old save, classic world),
# the page (.test/merc-page.js), and the headless runs with wars forced against the build before mercenaries (da6def1, made once in .test/baseda6;
# its 3 games are kept in .test/merc-before.json, they never change): the pass marks of MERCENARIES 5 (tools/merc-check.js marks)
if [ ! -f "$ROOT/.test/baseda6/index.html" ]; then mkdir -p "$ROOT/.test/baseda6" && git -C "$ROOT" archive da6def1 | tar -x -C "$ROOT/.test/baseda6"; fi
run merc node tools/merc-check.js --scenarios
run merc-page node .test/merc-page.js
run merc-wars bash tools/merc-wars.sh
run hospitals node .test/hospitals.js   # (the Hospital and Field Hospital: healing per level, the growth boost, the Field Hospital's site, prices)
run stacks node .test/stacks.js   # (army efficiency rules, old-save split, the computer's convoys, the duel on 3 seeds)
run intmig node .test/int-migrate.js   # (anti-air job 2: the numbers, the old-save conversion of the Interceptor, the air duel, the old report)
run stack-probe node tools/stack-probe.js --seeds 12345 --days 30 --check   # (no computer force over a limit)
run build node tools/build.js
rm -rf -- "$ROOT/dist"
if awk '$2 != 0 { bad = 1 } END { exit bad }' "$L/summary.txt"; then echo "ALL PASSED ($L)"; else echo "FAILED: $(awk '$2 != 0 { printf "%s ", $1 }' "$L/summary.txt")($L)"; exit 1; fi
