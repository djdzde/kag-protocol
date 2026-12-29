# Cycle I pressure follow-up — balloon diameter display only

Exact accepted parent: `82cab88732549babb6d541791091290556a5e6a2` (integration and repair branch). Astra 6.3 GO `e02f1db0-b255-5603-a36f-39af54986290` for that parent; separately authorized by owner on 29.12.2026 at 14:43:49 MSK with `=выполнить=`. Independent acceptance of this correction remains pending.

## Implementation and reproduction

Actual Chromium at 1366×768 / 150% reproduced the second-predilatation truncation and the same issue for first predilatation and POT. The accepted narrow 57 CSS px width left 30 rendered px available, but a four-glyph 2,25 or 2,75 requires 42 px. All other tested diameter controls already fit.

Only at the existing saved-bifurcation narrow breakpoint, the affected `.bpb`, `.bpb2`, and `.pb` diameter capsules are widened to 66 CSS px. Kissing diameters retain 57 px and their existing inset-unit padding. No diameter width changes outside this breakpoint. The outer-card width thresholds are increased by the corresponding 9 px for one affected column or 18 px for two; compact whole-stage wrapping stays intact. No pressure widths, fonts, input heights, diagram styles, clinical JS, parser, defaults, keyboard behavior, journal, version or release changes.

## Targeted evidence

Real Chromium 131, app zoom 100/110/125/150%, 1920×1080/1366×768, light/dark. The seven actual fixture classes comprise simple and extra ordinary balloons, wizard step 3, saved Culotte with extra pre/intermediate and final K/POT, broken-device repeat, standalone BAP, and BAP with K. Real diameter entries use 225/275 then Tab, and both rendered decimal strings are measured for each control. Wizard Apply, extra-balloon controls, K and repeat actions use real UI. The test is adapted from the accepted pressure harness; only focused checks run, not the unrelated clinical matrix.

- **112/112** candidate configurations; 384 diameter and 416 pressure measurements. Actual before/after geometry and screenshots included. Exactly the twelve clipped instances changed width (three inputs × 1366/125 and 150 × two themes); all other measured diameter and pressure widths are identical. At 1366/150 the text area is now 43.5 rendered px for 42 px required, and at 1366/125 it is 35 px for 35 px required. Visually both decimal digits and units are fully present. No new overlapping fields/groups, horizontal overflow, diagram-size change, or extra stage-height gap. At 1920/125 the complete saved fixture screenshots are byte-identical.
- All six generated outputs and real native PCI clipboard match the parent in four synthetic scenarios; zero HTTP requests during the measured cases, zero page errors. Offline CSP remains `connect-src 'none'; form-action 'none'`. No patient data.
- Browser fixture: `BASE=/absolute/accepted.html KAG=/absolute/candidate.html QA_OUT=/absolute/evidence node dev/roadmap-2026-12-28/cycle1-repairs/diameter-layout.cjs`. Set `NODE_PATH` for Playwright and `CHROMIUM` for the installed Chromium binary. `REPRO=1 PROBE=1` isolates the narrow baseline.

## Offline artifact

`KAG_4.40_C1_09_diameter_display_test.html`, 2,252,297 bytes, SHA-256 `9aa84290633381941df0fb4916bc5b7c05d99f0eae6c54aa5789e76ddd052e6f`; Library `libfile_3e6d36ef03b08191883609a6127f790b`.

The restarted workspace had no prior checkout. Candidate was reproduced from the exact accepted offline HTML (SHA `d782459d91cc1d9bc2a0865498fa5cff177ffcc670b6dfc705805eff929f64b2`) by replacing its single verbatim occurrence of the parent stylesheet, confirmed by its Git blob SHA `feb9a0885473f6ae26b5a11139017fb49945cb5b`. This is equivalent to the repository concatenation builder, `node dev/roadmap-2026-12-28/02-templates/build-offline.cjs /absolute/candidate.html`, with exactly this CSS source changed. Recomputed candidate bytes compare equal. Evidence Library `libfile_42ab7584d2388191b62adfcf8383a6aa`, 1,817,198 bytes, SHA-256 `b7503590e40b22b8b9cd7cf72580166fd1154c9866b9b94bfa43da0032f3e82b`.

No production, integration, version, changelog, anomaly or publication work. Independent Astra review and physical Windows acceptance remain separate gates.
