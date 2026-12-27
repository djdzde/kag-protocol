# Item 24 targeted Astra tour P1 + owner keyboard UX

Base local `57db4e7040fcda16aaa963591b56362799fd1ea1` (tree equals remote UI candidate `b034fbf9`). Candidate `test-builds/KAG_v4.38_item24_tab_tour_offline.html`, SHA-256 `471222ba2b2092a24e58690dac6f2217ce610c5e710b0ed8f511ae451222e34d`. Production `KAG.html` unchanged SHA-256 `aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f`.

## Tour P1
Independent baseline reproduction on actual Chromium **131.0.6778.0**: open saved PMJV–DV Provisional card tour, click Next; step 1 stays and `TypeError: Cannot read properties of null (reading 'classList')`. `seedQuick()` returned the label, whose synthetic activation causes a trusted forwarded checkbox click in this browser; the tour protector intercepts it. `seedBif` now directly clicks the actual `.ebf` checkbox (same canonical event, no bypass of normal handler or weakening of protector). No other tour logic altered.

`tour.cjs`: baseline `BASELINE=1 CHROMIUM=/path/to/chromium131 node .../tour.cjs` reproduced error, current build on same Chromium independently passed all four steps through real Next clicks and separately through real highlighted step 1 click; K OFF before explicit K ON, actual numeric value, visible non-disabled initial toggle/actual highlighted targets, Tab/Shift+Tab remains in tour panel, close/reopen, full user snapshot unchanged (SEQ, history, text, physical implant, counters, K). No console/page errors candidate. Screenshots baseline and both actual routes provided.

## Tab path
Only ordinary wizard `#bfch .dil13` step 3. Forward Tab from a diameter follows actual visible DOM branch/stage order; backward Shift+Tab reverse, first reverse retains normal preceding control. Last diameter → Create/Save. Optional fields require their logical reveal flags as well as visible/enabled state, so no focus during collapse. Pressures remain focusable and editable by click or keyboard: Tab from Create/Save traverses visible non-diameter controls (pressures, add/remove and K switches) then normal footer. Step-3 first/last boundary stays inside modal; other wizard steps and all other application fields unchanged. Existing focusout normalization/input handlers unchanged.

Actual Chromium 158 `tab.cjs` (user entry point, synthetic data):
- TAP direct PMJV–DV at 100%, `bpb→k1→k2→pb→Create`; visible auxiliary pressure fields reached.
- Culotte inverse at 125%, two predil BKs and independent intermediate K: `bpb→bpb2→ki1→ki2→k1→k2→pb→Create`; all actual branch labels and controls retained, all seven diameters normalized, every pressure and both removal buttons reached.
- Provisional OV–VTK at 150%, K OFF + two predil BKs: `bpb→bpb2→pb→Create` (K fields skipped). All three scenarios exact forward/backward focus, normal first Shift+Tab, actual auxiliary route/footer focus, mouse pressure editing, Create and Edit roundtrip, prior candidate byte-identical actual generated text (all outputs), physical IDs and counters; actual clipboard parity. No page errors.
- `MOTION_ONLY=1`: immediately remove second predil/intermediate K/disable K; next Tab skips collapsing fields, no stale focus. Passed.
- Exact final strict `offline-smoke.cjs`: launch and reload each five CSP-blocked requests, zero routed HTTP, no page errors.

Only `src/js/kag/artery-order.js` and `src/js/ui/tour.js` modified; no clinical logic, production, version, journal, dual, receiver or release changes. No full-suite or native Windows/EMIAS test. Independent Astra audit pending.
