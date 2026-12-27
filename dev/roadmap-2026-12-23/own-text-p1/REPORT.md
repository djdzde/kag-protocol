# Focused 9B P1 + insertion caret + Culotte captions

Base: 06751506ce4c2544f2a814b894aa1b33d831b81f (docs-only continuation of 9B). 
Offline test SHA256: 181810550fa366c1256e171d4430d30caab04af6316d3f4aa45c93e914401d66.
Production KAG.html unchanged (aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f). No version, changelog, receiver deployment, clinical route, learned K or help changes.

## P1 authorization race
Actual delayed Clipboard API / native fallback copy reproduces personal→common and common→personal unauthorized destination migration on baseline (race-red.log). The copy snapshot now binds authorized route, mode, case identity, auth epoch, form/history revisions, route-entry revision and click-time aggregate metrics. Confirmed successes send only the original still-authorized route; changed authorization including ABA or edited/reset case cancels the send, never migrates it. Native full copy shares the guard. Synthetic receiver only; no real records, note content or external traffic.
GREEN: 10 cases passed: both directions, both ABA directions, opt-out, edit, edit+Undo, RESET all zero sends; unchanged common delayed rejection/native fallback and personal success send correct authorized route and click-time metrics, clipboard exact.

## Insertion caret
Fixed 2px blue vertical caret at the geometric Range of the exact eligible semantic word boundary, no inline layout changes. Pointer drag and click-to-place share committed anchor; keyboard also moves it. Hidden for other fields, notes and structured numeric targets. Real output scrolling and edge autoscroll, Esc cancel, thin frame/plain copy retained. Actual Chromium at 100 light, 110 dark, 125 light, 150 dark: exact visual caret alignment and committed anchor; invalid targets, wrap, scroll, drag, keyboard and cancel passed. Trace/screenshots under evidence.

## Culotte captions
Only label changed: field shows «Конец в [actual anatomical vessel]» for both roles, Create and Edit. Actual browser 16 pair×direction cases with Create/Edit and Cancel: LM→LAD/LCx; RCA→PDA/PL; LAD→D1/2/3; LCx→OM1/2/3. Direct labels list parent then side, inverse side then parent; numbered names maintained. Actual inverse ОВ–ВТК / ОВ Step 2 now «Конец в ОВ» (evidence/inverse-culotte-ov-endpoint.png). Direct/inverse TAP non-crossover side remains «Сегмент». Localization and route data unchanged.

## Regression
Final exact offline artifact: original 9B actual six output fields, full/partial native clipboard, stale copy/Undo, pointer/keyboard anchor, structured numerical cell edit, true manual lock and unresolved notes, hidden mode/ClearPCI/Undo/RESET all passed. Synthetic common and personal aggregate usage confirmed full valid note copy only, revision/dedupe/removal/undo, degraded capability/opt-out, no content payload. Launch/reload strict offline CSP blocked six expected requests each, zero HTTP requests. Chromium cloud Linux, not native Windows; exact 125% owner case reproduced under browser zoom. No live receiver deployment or full unrelated suite.
