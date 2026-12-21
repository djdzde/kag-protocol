# 4.36 development candidate — Astra second review follow-up (test only)

Base: 1c882ceebe5f5b2eff72f37b92de96c6344242a5. User approved all three remaining findings and the help redesign (21 Dec). Production `KAG.html`, version, journal and published 4.36 release are untouched. Offline test SHA-256 `f8e2cb3b22c6733f6b0ae9686f2899da2de7b8cf9dc30be25e05c95e217e32ca`, preview=true, connect-src none.

## Clinical

- Verified the authentic v4.36 release SHA against prior checked asset. Ordinary MRK/FFR used index before significance; some other outputs used a short adjective and the most recent negative-result epicrisis erroneously reversed the order.
- In generated KAG, conclusion, PCI and epicrisis, ordinary indices now precede the full interpretation «гемодинамически (не)значимое поражение»; pullback retains its existing thresholds, minimum-index rule and entered pattern details. Post-PCI optimal/suboptimal control uses its distinct existing criteria.
- Fixed the P0 epicrisis: local ordinary readings stay tied to their own segment and percentage; a simultaneous pullback is vessel-level. Example: ПМЖВ в проксимальной трети стенозирована до 80% (ФРК 0,92 – гемодинамически незначимое поражение), в средней трети — до 55% (ФРК 0,76 – гемодинамически значимое поражение). При протяжке по ПМЖВ: МРК 0,85 – гемодинамически значимое поражение. Same safeguards for grafts. If one segment and only pullback, retain the compact approved bracket form. Lower-percentage treated lesion is retained. Graft conclusion with localized measurements also preserves the corresponding segment percentages rather than only the maximum.
- No change to physician-entered medical decision, cutoffs or non-physiological wording.

## Statistics

- Only stent cards with valid entered diameter and length count towards implanted devices and implant locations. Empty/partial cards, BAP and recanalization attempts do not count as stents. Existing Papyrus event accounting retained.
- All targets of sequential grafts plus graft type are included; explicitly emit count tags `шунтов: N` and `анастомозов: N`. Both payload routes remain exclusive and use the same category set. No actual patient values or free text sent.
- Both spreadsheet dashboards classify these two count tag families as shunts; totals use only explicit recorded tags and are hidden until new data appears. Source/receiver sheets, Apps Script and published generator were not changed. No synthetic data submitted.

## Help

- Updated second bifurcation screenshot from actual constructed card, current Create/Save/Edit labels and inversion guidance.
- Search in the existing header, keyboard results/navigation, Russian inflections, inline subsections and internal links. Existing modal size/style retained. Examples of ordinary MRK, mixed localized FFR plus pullback, and incomplete delta; ribbon section shortened by 23.5%, whole help by 3.4%.
- Tested actual search/navigation/close/reopen and screenshot layout at 100%, 130%, 150%.

## Verification

Final exact HTML: 19 targeted clinical scenarios, 35 pullback scenarios, 9 former legacy graft fixtures via actual current target-selection dialog, #253/#255 actual transactional branch edit, 2 real wizard kissing checks and 2 additional graft checks: PASS. The previous 29 targeted clinical and 14 native wording checks also passed on the clinical staging build; the final dedicated tests cover the subsequent localized graft/epic refinements.

All three mocked copy modes: PASS (33 new scenarios, 11 per mode, and 13 size forms per mode; no real endpoints called). A headless browser ephemeral file-profile storage flake at reload was retested using an isolated persistent profile; mode 2 passed including admin state persistence. Final help actual UI 3/3 scales, no JS error; visual screenshots inspected.

Comparative 367 reference snapshots: 356 output-identical, 11 expected changes limited to approved physiological wording and epicrisis parentheses (no unrelated output change). Ten historical harness steps use controls removed by the new graft/bifurcation selection UI; matching prior fixture errors were separately covered by the nine actual current graft cases and actual #255/#253 tests. 28 action fixtures executed with test-only CSP bypass to allow the harness eval, not changing the shipped CSP. Four undo snapshot differences only transient kt-help animation classes. JS page errors 0. Grammar audit 2,202 texts, 0 findings.

Source test diff clean; one inherited trailing whitespace in compiled CSS preserved in immutable HTML. No production changes.
