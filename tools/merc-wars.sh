#!/bin/bash
# The headless runs of docs/MERCENARIES.md 5 (tools/checks.sh runs this): 3 nations-world games of 90 days with wars forced (3 pairs every 10
# days) on this build, side by side, against the same games on the build before mercenaries (da6def1 in .test/baseda6; played once and kept in
# .test/merc-before.json, since that build never changes), then the pass marks (tools/merc-check.js marks). Exit 1 on an exception or a failed mark.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT" || exit 1
SEEDS="12345 7 99"; B=.test/merc-before.json; pids=""
if [ ! -f .test/baseda6/index.html ]; then mkdir -p .test/baseda6 && git archive da6def1 | tar -x -C .test/baseda6; fi
for s in $SEEDS; do node tools/merc-check.js wars 90 "$s" ".test/merc-after-$s.json" > ".test/merc-after-$s.log" 2>&1 & pids="$pids $!"; done
if [ ! -f "$B" ]; then for s in $SEEDS; do IM_ROOT=.test/baseda6 node tools/merc-check.js wars 90 "$s" ".test/merc-before-$s.json" > ".test/merc-before-$s.log" 2>&1 & pids="$pids $!"; done; fi
r=0; for q in $pids; do wait "$q" || r=1; done
echo "== with mercenaries"; cat .test/merc-after-*.log
join(){ node -e 'const f = require("fs"), [out, ...ins] = process.argv.slice(1); f.writeFileSync(out, JSON.stringify(ins.flatMap(x => JSON.parse(f.readFileSync(x, "utf8")))));' "$@"; }
if [ ! -f "$B" ]; then echo "== before mercenaries (da6def1)"; cat .test/merc-before-*.log; join "$B" $(for s in $SEEDS; do echo ".test/merc-before-$s.json"; done) || exit 1; fi
join .test/merc-after.json $(for s in $SEEDS; do echo ".test/merc-after-$s.json"; done) || exit 1
node tools/merc-check.js marks .test/merc-after.json "$B" || r=1
exit $r
