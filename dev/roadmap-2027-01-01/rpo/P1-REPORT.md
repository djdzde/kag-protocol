# RPO-1 · two Astra P1s and visual hierarchy only
Parent: 3caff98aabfade35b28f6d623f516b092f61334e (pre-correction HTML be25530385622c43d7f3bbb4be581519fba65509e9b240cb956e48102760b6c6).

Both observations reproduced in Chromium on that exact parent. P1-1 stored [P=true,C=true,D=false], fromOstium=true, and mirrored 90 in P and C after switching an acute native ostial occlusion to the previously implanted stent in C. P1-2 stored and resurrected the unavailable P–C connector after clearing the failed-BG origin 78, thus blocking export despite empty observations.

Fix 1 computes the effective in-stent mask solely from actual marked stent segments; native hidden ostium/terminal controls do not override it. Nonacute and occlusions ending in D remain ineligible. Actual origin/site/path changes retain real findings as a conflict; no reassignment.

Fix 2 normalizes the origin-boundary connector in case state whenever its origin is no longer measured or its original anchor is invalid. No automatic resurrection on re-entry. Other actual findings retain the export guard. Undo restores the previous confirmed state. TTG4, success/failure mode changes, microcatheter and explicit clear do not inherit an unavailable boundary.

Visual hierarchy: the RPO panel is a wrapped child of the acute card with symmetric 13 CSS-px insets, retains the existing numeric input dimensions and pale read-only mirrors. The generic retained-draft conflict remains directly clearable if the acute parent turns semantically hidden, without revealing any legacy ACS controls.

Final wrapped HTML SHA256 8e6a00a37485a8e7298314a8a1f90ab3dfafd75dca5aecf17fdfa43d5108510b, 2447510 bytes. This is RPO-1 only; no new observation source binding, text assembly, clinical chronology or generation changes, no RPO-2+, no public release. The known neutral-stent wording issue remains deliberately deferred to RPO-5.

Reproduce with Node/Playwright and a Chromium executable:
    node dev/roadmap-2027-01-01/rpo/build-offline.cjs draft /tmp/KAG-RPO-1-p1.html
    CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-1-p1.html QA_OUT=/tmp/rpo-p1 node dev/roadmap-2027-01-01/rpo/p1-qa.cjs
    CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-1-p1.html QA_OUT=/tmp/rpo-ui node dev/roadmap-2027-01-01/rpo/draft-qa.cjs
    CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-1-p1.html node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs

Use EXPECT_BUGS=1 only on the exact rejected parent to reproduce both Astra defects. MATCH is an optional regexp to run a subset of the P1 scenarios. All cases are synthetic, HTTP(S) denied by fixture, offline wrapper blocks connect/form.
