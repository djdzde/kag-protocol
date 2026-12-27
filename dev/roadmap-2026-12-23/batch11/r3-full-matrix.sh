#!/bin/bash
set -u
base=dev/roadmap-2026-12-23/batch11
export NODE_PATH=/opt/codex/cua_node/lib/node_modules
export KAG="${KAG:?exact R3 HTML}"
export CANCEL_FIRST=1
for i in $(seq 1 240); do
 [ -f /tmp/b11/r3-animation/exit.txt ] && [ -f /tmp/b11/r3-own/exit.txt ] && break
 sleep 10
done
# Four workers maximum to protect UI timing and prevent unnecessary CI timeouts.
for x in tr:ov pka:zbv pm:dv pm:dv2 pm:dv3 ov:vtk ov:vtk2 ov:vtk3; do
 IFS=: read -r f s <<< "$x"
 FAMILY=$f SIDE=$s MATRIX_JSON=/tmp/b11/r3-full-$f-$s.json node "$base/matrix.cjs" > /tmp/b11/r3-full-$f-$s.log 2>&1 &
 while [ "$(jobs -rp | wc -l)" -ge 4 ]; do wait -n || true; done
done
wait
