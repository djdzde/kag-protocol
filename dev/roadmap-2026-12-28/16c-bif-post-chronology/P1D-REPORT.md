# Item 16C P1D — primary BG, actual anatomy and independent emission

Scope: only the two Astra P1s on `3e707d0f1f23a816ddd072e761bf66810ee9987b`. No UI, new clinical feature, public release, or protected ref changes. Exact tested offline product SHA-256 `4cc67103b5c9a1298726b835ea6c172202b836c11d255a2c7473e8ff410f51b2`, 2,423,327 bytes. Parent product SHA-256 `d0318821c4384e59a3586c13645551743d038f6525c1dfd751175e45fd156d1e`, 2,421,983 bytes.

## Reproduction and correction

1. TAP ПМЖВ–ДВ, both acute, negative BG assigned to main or side only: parent protocol and real clipboard are byte-identical; selecting both emits the ambiguous sentence twice. `bgTxt` had no artery in its negative branch. It now uses the established actual anatomy label when the covered routes and active ACS records contain several distinct vessel keys: «После бужирования ПМЖВ баллонным катетером антеградный кровоток не получен.» and «После бужирования ДВ баллонным катетером антеградный кровоток не получен.» only for the respective selected vessels. Unambiguous single-vessel negative protocol remains byte-identical, including all copy paths. Positive BG formatting is unchanged.
2. With Provisional main stent and acute protected side, parent emits BG only when TA is enabled; turning off TA hides the selected BG, and GP alone does not restore it. Uncovered selected primary BG with no TA now gets its own internal treatment/wiring phase before implantation, using the existing physical artery/entry resolver. This is not a new movable ribbon event, implant, TA, or aspiration grade. An actual covering implant keeps existing body emission; actual TA keeps existing lead-in and explicit ordering. Same type+physical artery ownership and BG claim/BGM remain shared so true TA and BG are each emitted once. Guide/wire/route bookkeeping recognizes the actual treatment. For a separate vessel basin with BG alone and no implant or explicit measured GP, no fabricated final TIMI III/stent-control is emitted. No change to existing fully empty PCI without any implant (early preexisting `!EA.length` path), new unsupported anomaly route, or general export guard.

The product diff is limited to `src/js/text/gen.js` (26 additions, 11 removals). Existing 16C group/chronology, prior P1B/P1C identity, final TIMI, K/POT/pre and legacy output rules are retained.

## Exact Chromium verification

A separate run of the direct parent proves both rejected real-UI/clipboard cases (2/2). On the frozen candidate:

- `primary-bg-qa.cjs`: 2/2 original real UI button, Ctrl+C and Ctrl+X cases; actual BG on protected side independently of TA and GP; negative site and toggle/Undo.
- `primary-bg-qa.cjs` matrix: 4/4 groups, 48 actual states over PM/DV, OV/VTK, RCA bifurcation (BG unset/negative/positive/thrombus × TA × GP), plus 7 explicit TA/GP positions; clinical output and real clipboard.
- `primary-bg-extra-qa.cjs`: 7/7: exact unambiguous single-vessel parity, inverted numbered DV2/VTK2, distinct native vessels same/different basin, existing graft intervention with actual native BG, explicit TA ownership. No fabricated TA, implant or normal final TIMI on BG-only basin.
- Prior P1C multi-artery clinical regression and P1B/17 targeted results are recorded in the QA manifest, with per-case evidence and actual browser logs. Earlier full suites are not repeated for this narrow fix.

All synthetic patient-free runs use the exact frozen HTML in real Chromium via Playwright. Network is intercepted; no clinical data and no publication. Native Windows manual UI remains outside this execution environment. Startup-only historical-fixture environment omissions in the separate legacy BG runner ran no browser cases and were rerun with the requisite historical HTML paths; those logs are retained separately.

Final verified result: **37/37 unique corrected candidate test groups**, 159 explicitly enumerated matrix states (55 new P1D + 75 previous dual-vessel ACS combinations + 12 previous explicit/auto orders + 17 previous BG ownership states), plus 2/2 separate exact-parent reproductions. New groups 13/13, prior P1C multi-vessel coverage 7/7 (including OCC1/second wire and Undo), prior P1B/17 targeted groups 17/17 (43 observed pages). All completed with zero JS and HTTP errors. Legacy-shard manifest SHA-256 `423ffdb6488c45d78dab5b6584b59242fd5e6aab20ee73b1b67ead2103c5906d`. Independent Astra audit is still required; not release-ready merely from self-tests.
