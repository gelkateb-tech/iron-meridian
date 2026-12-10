#!/bin/bash
# Step 1b, the full world texture: every level's pages (tools/map-world-pages.py), two workers at a time (each takes every other region:
# one prepares the data while the other's Blender renders), restartable (regions already in a level's log are skipped), then the packs.
#   BPY_PYTHON=<python with bpy> bash tools/map-world-all.sh <npy folder> <15" tile folder> [levels...]      (log: .shots-zoom/world/run.log)
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; D="$1"; T="$2"; shift 2; LV="${*:-1.25 2.5 5 10 20}"; N=${WORKERS:-2}
cd "$ROOT"; LOG=.shots-zoom/world/run.log
for r in $LV; do
  echo "== r $r $(date -u +%H:%M:%S)" >> $LOG
  for k in $(seq 0 $((N - 1))); do python3 -I tools/map-world-pages.py "$D" "$T" $r --part $k/$N --skip-done >> $LOG 2>&1 & done
  wait
  echo "== r $r done $(date -u +%H:%M:%S)" >> $LOG
done
echo "== ALL DONE $(date -u +%H:%M:%S)" >> $LOG
