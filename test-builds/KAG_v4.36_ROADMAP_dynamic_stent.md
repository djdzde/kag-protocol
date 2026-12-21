# 4.36 development candidate: dynamic stent schematics and sequential graft epicrisis

Base: cd5cd58604cd60649ee10889cebd1cccae32cddb (third Astra review). User approved all dynamic sketches and clinical corrections 21 Dec. Test build only; no production HTML, version, changelog, published release or statistics receiver changes.

## Clinical

- Preserve each actual entered proximal graft stenosis, first anastomosis, every visualised interanastomotic segment and subsequent anastomosis in the epicrisis for a treated sequential graft, with its own percentage. Local ordinary readings stay at their selected third; the pullback remains separate and refers to the whole conduit. Do not invent a local reading for an anastomosis or describe stenoses downstream of an occluded intervening segment.
- Exact Astra case: «Секвенциальный АКШ к ОВ и ВТК: в проксимальной трети стенозирован до 50%, межанастомозный сегмент ОВ–ВТК стенозирован до 90%. При протяжке по секвенциальному АКШ к ОВ и ВТК: МРК 0,85 – гемодинамически значимое поражение».
- Dative after «по»: «по секвенциальному АКШ» and expanded internal mammary name «по шунту из…». Pullback thresholds and numeric/interpretation order unchanged. Actual treated lesser anastomosis and isolated sequential lesion retained; no unrelated untreated graft added.

## Dynamic cards

- Based on approved four visual states: ordinary stent remains the focal dark-blue mesh; contextual neighboring implant(s) and confirmed bifurcation branches are pale, overlap extent dashed (short symbolic edge overlap in the two-stent bifurcation context, not a stent-within-stent), contextual vessel fades at edges and active implant stays sharp. Ostial OV uses context of LM/PMJV plus active branch. Existing bidirectional/transition and named branches use actual selected topology; no implication of exact length/diameter or invented branching.
- Refresh on selection of proximal/middle/distal, boundary, ostium, transition, overlap, bifurcation membership, personalization, order of ribbon and Undo. Order changes context/ordinal, not vessel anatomy. Ordinary stent illustration excluded from balloon angioplasty, recanalisation attempt, damaged implant and already linked bifurcation members.
- Existing compact header geometry, no input hit-area changes, decorative small inline SVG with cache keys; redraw affected graphics, not all cards. The SVG lives in shadow DOM so large graphic contents are not serialized into undo snapshots. No external resources or animation.

## Verification

Verified integration: all 367 generated text snapshots exactly match the last candidate (no new fixture errors; 10 historical stale selectors covered separately by nine current graft fixtures and actual #253/#255), 2202 texts in grammar audit, zero findings, zero page errors. Five undo snapshot differences are only transient kt-help animation classes. Targeted actual sequential physiology 19/19, prior physiology 19/19, pullback 35/35; real ribbon drag, preserved geometry and neighbor, Undo; both protected bifurcation cases; nine migrated graft UI cases; help 3/3 scales. Source refinement after initial 367 corpus only changed decorative SVG placement/cropping and one help paragraph; no changes to clinical or statistical code.

Isolated A/B on 10 stents (9 ordinary, one bifurcation-linked), 24+24 measured updates after five warm-up iterations. Same clinical control without schemes → checked UI before short-edge visual refinement, median / p95 milliseconds:
- Clinical parameter sync 145.6 / 173.7 → 143.1 / 185.2; including two rendering frames 153.7 / 181.3 → 150.8 / 194.3.
- Segment update sync 165.5 / 201.1 → 166.4 / 200.3; including frames 178.8 / 214.8 → 179.0 / 212.8.
- 24/24 unrelated clinical changes reused all 9 SVG nodes; 24/24 separate segment changes replaced exactly 1 of 9. Six generated texts and STATC/STATF were strictly equal before and after the benchmark. No live network requests or records.

Final short-edge illustrative refinement (user feedback 14:28 and 14:31; accepted 14:34): anchored confirmed bifurcation/branch context remains pale; symbolic overlap with the separate ordinary stent is capped, actual example dashed span 29.15 out of 152.75 SVG px (~19%; not a clinical percentage). Actual T-stenting test on final deliverable: 2 pale meshes including secondary branch, 1 direct overlap, branching point x=145 in pale main mesh x=39.55–211 and outside active x=181.85–334.6. Preserved cardinality and unchanged text. Actual provisional context verified; ordinary overlap unchanged. The blue mesh never implies the bifurcation device in the tested ordinary overlap example. Ordinary overlap diagrams remain identical to preceding UI version. Final exact rendering plus help/compact viewBox deltas are limited to UI only; 100→130→150→100 real scale controls and real ribbon drag+Undo rechecked successfully on final deliverable.

Final SHA-256 `2a697022b39fe826b1fcf51d675607c51ed39d9b18555b798c26a13d1f8be50b` (offline preview, connect-src none). Comparative corpus used same clinical code and initial dynamic renderer (`93e5528c…`), final local layout/cropping/help and shortened edge overlap are purely visual and verified separately. Performance A/B used the identical final clinical code and cached renderer before only the short-edge/junction visual refinements (`9df08993…`); neither the cache key/update mechanism nor the clinical processing changed. No service endpoints used.
