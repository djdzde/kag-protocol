# Gap22 — bare vessel strip for visible adjacent non-overlapping implants

**Base:** main `148d1881f8f9c5fb1437c37b91fdae10cb6a5be0` (Chain22 accepted independently; owner approved actual before/after DV montage). Isolated offline candidate only; the working release is untouched.

## Implementation

Only `src/js/stent/ribbon.js` visual projection is changed. The previous non-overlap branch snapped a neighboring schematic implant endpoint to the bifurcation leg endpoint (gap=0), or left a falsely intersecting RCA leg. For a visibly adjacent, unconfirmed pair, preserve an existing adequate gap or leave a 5-unit schematic strip of uncovered vessel. Keep accepted proximal framing; do not extend it unless there would be no visible leg. This is illustrative spacing, not a medical distance or modified implant selection.

Preserve resolved true overlap: bifurcation members can share one physical shaft, such that an exterior leg has a confirmed edge to one group member and an unconfirmed adjacent reference to the other in the same direction. Do not apply a new gap to the latter in this specific situation; preserve accepted ON geometry. The first attempted change was rejected by the inverse OV proximal ON parity test; exact parity is restored in the final candidate.

No change to the nearest-neighbor selection, hidden-group/fade behavior, overlap graph, actual selected thirds, stent dimensions, clinical generator, stats, card slot, colors, numbers, or dual work.

## Real browser evidence

Actual autonomous HTML via Chromium file://, synthetic inputs set through the actual wizard/cards, HTTP intercepted and barred by CSP. For every case, compare all six generated texts, STATC/STATF and bif records with accepted Chain22; compare exact ON mesh path strings if an overlap resolves, check OFF path IDs/absence of phantom overlap/fade parity, measure bare strip both reciprocal views, compare physical miniature slot at 100/125/150%, toggle actual overlap control then Undo, and copy actual text to clipboard. No full-suite rerun.

- Exact four-stent direct PMJV–DV scenario: #3 standalone LAD context and cyan #4 DV OFF, previously touching x144; now start x149, bare strip 5 schematic units. Reciprocal card shows the same strip. #4 ON restores exactly the accepted overlapping path; remote #3 not drawn as phantom mesh, existing fade retained.
- PMJV direct/inverted parent proximal and distal, mirrored OV–VTK side and inverse parent, RCA ZBV distal and RCA proximal: 5-unit uncovered strip, true ON geometry byte-identical to Chain22, identical texts, slot, Undo, actual clipboard.
- Standard inverted PMJV→DV transition ending proximal with standalone middle DV OFF has pre-existing genuine omitted neighbor (.5 station separation exceeds .46 cutoff); deliberately unchanged, fade-only. ON creates the accepted visible overlap, exact parity.
- Natural two ordinary adjacent nonoverlapping implants retain existing anatomical gap byte-identical. Same-third ambiguous OFF remains isolated with no invented extra mesh.
- Actual 100/125/150 images inspected, including 150% #4, proximal inverse PMJV and RCA ZBV. Owner montage includes before, after, ON, reciprocal, mirrored and RCA examples.
- Exact offline launch and reload each show 5 CSP-blocked connect requests, zero HTTP requests reaching route interception. No live telemetry.
- Production `KAG.html` SHA256 unchanged: `aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f`. Candidate HTML SHA256: `c5677ead66333e58aaad32f266a8cb5439e50f209625aa69c218e19a7f1114f2`.

Reproduce: `node dev/roadmap-2026-12-23/gap22/build-offline.cjs`; `qa.cjs` (10 indexed cases, CASES filters), `natural.cjs`, `offline-smoke.cjs`. Set CHROMIUM to local binary and QA_OUT to an output directory. Evidence logs and actual screenshots are included (ZIP includes all tested view screenshots). Windows desktop/BAT and broad suite not tested. Requires targeted independent Astra acceptance; no publication/release authorization.
