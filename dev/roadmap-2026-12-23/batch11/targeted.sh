#!/bin/bash
set -u
base=dev/roadmap-2026-12-23
export NODE_PATH=/opt/codex/cua_node/lib/node_modules
export KAG="${KAG:?exact integrated HTML required}"
export QA_OUT=/tmp/b11/targeted
mkdir -p "$QA_OUT"
run () {
 f=$1; name=${f//\//-}
 node -r "$PWD/$base/batch11/redirect-fixture.cjs" "$base/$f.cjs" > "$QA_OUT/$name.log" 2>&1
 printf '%s %s\n' "$name" "$?" >> "$QA_OUT/status.txt"
}
run batch10/offline-smoke
run batch10/help-tour
run batch9b/qa
run batch9b/rebuild
run own-text-p1/caret
run batch8a/catalog
run batch8a/access
run batch8b/qa
run batch5a/qa
run batch5b/capacity
run batch6/prefill/qa
run chain22/complex
run batch4b/qa
