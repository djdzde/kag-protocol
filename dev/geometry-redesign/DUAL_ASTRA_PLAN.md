# Double bifurcation — Astra → Sol (22 Dec 2026)

Stable `v4.38` (`6e6dd6885e628769dc03908510f500933d403177`). Read `ASTRA_PLAN.md` and `test-builds/04-double-bifurcation/KAG_v4.33_test_между_этапами.html` + accompanying .md. Old wizard actually saved LM→LAD/D1 provisional + LM→LCx culotte with 2 and 3 wires, two physical implants. Astra review was static only.

**GO for Stage A only.** Isolated offline test build. Do not enable in production, alter stable HTML/version/changelog/release or distribution. Do not transplant legacy parallel `dualWizard`, `diagram14`, `compose`, `projectRibbon`.

## Gates
A. Model: one physical implant identified by `sq`, two bifurcation memberships with independent roles/techniques; native snapshot stores group, stage order and refs. Extend membership resolver (currently `BIFREC()` and `genT().inB()` assume one) while preserving single-bif behavior. Physical route independent of membership. Gate: apply/edit/delete/Undo preserve identity; shared implant counted once. No user-visible unfinished behavior.
B. Geometry: extend `STENT_MINI.sceneEngine` to two junctions and continuous shared route; use `BIF_SCENE` for chooser/wizard/saved/editor. One mesh, identity, correct routes/selection/colors across views.
C. Protocol: native `genT()` linked stages; one shared deployment; native balloons, imaging, guidewire narration and technique. Exact approved text, global prospective numbers.
D. Ribbon: derive two stage tiles/gap from ordered event list. Conservative eligibility — independent events only, reject linked/system-changing/unsupported/direct stage drops. Revalidate after edits; ribbon equals copied protocol.
E. Validation: `BIFCHK()`, copy guards, Undo, `STATC`; targeted tests before independent review and physician acceptance.

## P0 invariants
- One physical card, route, deployment, global number and aggregate count. Use detached `plannedNumbers()` protocol pass; global chronology includes preceding/intervening implants; never local role index.
- 2 guidewires: transfer before second stage, defer applicable preparation/imaging. 3: initial placement, no transfer. Preserve actual distal inversion.
- Reuse `BF_SIDE_FIRST()` for reverse T/TAP, crush, DK-crush order; reject incompatible pairs or reversals. No invented clinical sequence.
- Real physical routes/global IDs for inversion, overlap, dissection. No duplicated or silently omitted balloon, recrossing, kissing, POT, preparation, imaging or wire event.
- Incomplete/invalid chronology blocks copying with actionable explanation. Undo restores identity, memberships, events, wires and text atomically. Both aggregate destinations use identical approved tags, physical counts and incomplete-implant exclusions; mock/intercept all network.

## Small phased acceptance matrix
1. LM→LAD–D1 provisional + LM–LCx culotte, 2/3 guidewires; two implants, transfer only for 2.
2. LM→LCx–OM1 mirrored arrangement with distal inversion: correct continuous route/roles/narration.
3. LAD–D1–D2: two distinct junctions on one artery.
4. Reverse TAP or DK-crush first with preceding external implant: correct side-first and global numbering.
5. Independent stent inserted between stages: all later numbers and references update.
6. IVUS/balloon reorder; invalid linked event, RCA insertion, direct stage drop: reject safely without mutation.
7. Missing kissing, edit, delete, Undo: visible validation, guarded copy, exact restoration.
8. Valid cases in all three modes; copied text, ribbon and both aggregate payloads (mock only); ordinary single-bif regression. Full suite once after integration, not now.

**First delivery A only:** isolate adapter/model, focused fixture proving physical identity with dual memberships, ordinary single behavior and native snapshot/Undo round-trip. Keep UI/protocol unexposed while incomplete. Report changed files, exact SHA, focused test results, unresolved dependencies. Do not begin B–E without review. If a necessary dependency would change approved clinical text, flag it.

Legacy note explicitly leaves linked events, complex chronology and coronary-system changes unresolved. 
