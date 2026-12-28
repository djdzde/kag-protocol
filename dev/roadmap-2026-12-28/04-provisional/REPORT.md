# Package 04 — Quick Provisional before stent size

**Scope:** isolated internal test only. Base accepted package 01 `93d6071ecb0dc6da848021df524830bc7199cbb1`. Production `v4.39` remains `513b8dfce8979fe2d09da479aa3dc2d99b39d882`, main roadmap `458272234ecb37d0b6de682e267971e01c1f3ab8`. No integration, version, changelog, tag or release changes. Independent Astra review still required.

## Implementation
- Shared `transitionDefault` resolves the selected eligible branch or canonical first eligible ordinary transition. LAD/LCx non-crossing stays direct, already-selected crossover stays inverted; LM/RCA use actual eligible transition (RCA follows ordinary selector, not independent wizard default). Explicit unavailable routes and occupied default junctions cannot silently fall back to another branch or capture another implant. Left dominance and separate ostia remain governed by existing anatomy.
- `quickCommit` still calls `applyBifPlan`. `bifPlanValid` accepts an unfinished existing single main implant only for the quick Provisional path; manual wizard validation remains strict. No parallel physical implant model. Existing localization/segment selection, explicit transitions and selected branch retained; reversible auto-imposed transition restored on removal. One Undo per toggle.
- A saved quick group with incomplete member size remains a draft. The real member field is marked required, draft not narrated as implanted, copy and native/merged/fallback export are blocked for affected PCI outputs; no fictional implant statistics. When size is corrected, ordinary text/export resumes. An unavailable selected branch retains its original choice, shows an explicit warning, and blocks affected export instead of switching anatomy silently.
- Existing learned kissing default OFF and learned ON pressure 12/12 with empty diameters are unchanged; no item 05 diameter auto-fill. Size warning has precedence over K warning; K OFF adds no automatic side-ostium compromise clause. Preserve ordinary/manual wizard and package 01 basin logic; no wire-engine modifications.

## Reproduce
From repository root, `node dev/roadmap-2026-12-28/04-provisional/build-offline.cjs /absolute/path/KAG_4.40_04_provisional_test.html`.
The builder adds offline CSP `connect-src 'none'; form-action 'none'` and test title but never overwrites KAG.html. Set KAG to the resulting path, CHROMIUM to a Chromium executable, NODE_PATH to Playwright dependency, QA_OUT to an evidence directory. Run:
- `node dev/roadmap-2026-12-28/04-provisional/qa.cjs` (8 pre-edit frozen base fixtures; actual clipboard + saved-state equality)
- `node dev/roadmap-2026-12-28/04-provisional/draft.cjs` (14 draft/anatomical scenarios)
- `node dev/roadmap-2026-12-23/r5-owner-fixes/learned-k.cjs`
- `node dev/roadmap-2026-12-23/r5-owner-fixes/clipboard.cjs`
- `node dev/roadmap-2026-12-28/01-wires/mixed.cjs`
- Representative prior single-basin golden shard: `MATCH='^(pm-dv|pka-zbv)-(prov|T|tt|cul)-(dir|rev)$' node dev/roadmap-2026-12-28/01-wires/qa.cjs`.

## Verified evidence
- Baseline frozen before source edits (local freeze commit `34a5641`, connector mirror tree `41233a48178d85a2e3ea167c1e23e15414c4a833`). Base offline HTML SHA-256 `e74551a9178372d67a260f079b8ea9b9e04863ed1ab4823fbc197129c4247916`. 8/8 exact state and real clipboard text parity for already-valid quick LM→LAD/LCx, LAD/LCx direct and inverted numbered, both RCA destination choices.
- 14/14 draft/anatomy checks across executions of same final HTML: 7 empty/partial/invalid/filled/re-blank/remove, explicitly inverted numbered Undo, learned ON draft, occupied default/no capture, unavailable route and edit cancel, LCx extra branches, strict manual wizard, left dominance/separate ostia. Initial combined harness run had a live locator `.last()` drift after adding a second stent; corrected test to use immutable `data-seq`, targeted remaining five cases passed. Clean all-case rerun and representative additional golden shard logs supplied in evidence bundle.
- R5 learned K 8/8; R5 clipboard regression all 12 lines PASS including merged native copy/cut, all affected outputs, late fallback, own-text/stale warnings and strict CSP zero page errors/network requests.
- Package 01 mixed 8/8: 2/1→3/2, isolated text/layout/Undo/reset, independent triple eligibility, two guide flag and separate ostia, sequential re-entry, guide exchange, FFR/iFR pressure wire, RotaWire, graft/CTO/aspiration. Screenshots 100/110/125/150 dark/light.
- Representative prior single-basin exact clipboard + UI state against v4.39 regression goldens. No full release matrix rerun: package scoped; no anomaly code from 03, no K-diameter autofill from 05.
- Synthetic fixtures only, real Chromium, actual clickable quick-toggle and actual clipboard. Fixture creation uses application helpers/DOM preparation, not real patient data. Size field screenshot red with actual empty draft; diagram shows no completed implant mesh. Checked JavaScript syntax, git diff whitespace, reproducible artifact bytes.

Candidate SHA-256 `0497f0b470c60c574c8b4897a30f694da28f7ac027278dcebbf4cac98b2691c8`, 2,205,551 bytes; library `libfile_134996d94be48191a227deeb1281b164`. Production `KAG.html` SHA-256 unchanged `06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b`. This is not a production release.
