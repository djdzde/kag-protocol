# KAG · ordinary refinements roadmap — Astra
**Draft for further user decisions.** First two requirements and reference sketches approved by Eldar on 2026-12-23. Do not execute, merge production code or publish until separately authorized. Double-bifurcation Stage B–E is a separate workstream; do not modify it here.

Baseline: stable v4.38, `2290077e60b08303419014fd3b59e15e3f2d3e06` (recheck exact latest production before implementing). Reuse accepted Stage 1/2 scene engine and current typography/card style. Preserve all clinical texts, existing mechanics and numbering.

## 01 — fixed anatomical orientation (approved)
Orientation is by named arterial identity relative to its parent, never by the main/side role or index in a sorted child list:
- Ствол ЛКА: ПМЖВ ↑; ОВ ↓.
- ПМЖВ: ДВ, ДВ1/ДВ2/ДВ3 ↑ from ПМЖВ.
- ОВ: ВТК, ВТК1/ВТК2/ВТК3 ↓ from ОВ.
- ПКА: ЗБВ ↑; ЗМЖВ ↓.
- Reversing the selected bifurcation changes the implant routes/roles, not arterial axes, junction locations or directions for the same anatomy. Keep existing dominance/availability/route guards. Reserve vertical space for repeated branches, lone/hidden sibling cases, and visible labels. Do not mirror the vessel anatomy to make the main branch straight.

## 02 — role-based color and approved visual conventions (approved)
- Main implant blue (`#145a98`, mesh/fill as current); side implant amber (`#a64b00`). Apply consistently to mesh, contour, number badge/leader and TAP/crush marker. Pale external stents are unchanged.
- Number remains actual prospective global implantation sequence. Reverse T/TAP, crush and DK-crush: the side implant can be №1 amber and the main implant №2 blue. Do not reorder protocol, ribbon, identity or change techniques to make the colors match the numbers.
- Clearly closed, uninterrupted full-width primary contour. Culotte shared proximal segment: full-width blue primary contour; secondary amber dashed lines along the shared walls, amber continuous mesh on its own branch. No splitting the lumen into colored halves. Short TAP ostial protrusion; crushed segment marked as such. Keep existing technique geometry and route/length semantics.
- Style matches the Sol Stage B approved sketch conventions (gray-blue arterial axes, mesh, number badges, shared-wall dashes). Not a literal physical scale. Do not change external overlap styling.
- Standard ПМЖВ–ДВ has all 8 current techniques. Inverted ПМЖВ→ДВ / ПМЖВ has 6 available; Crush and DK-crush remain unavailable in the current logic. Do not enable them.

### Approved selection-card sketches (2026-12-23)
Ordinary:
![ПМЖВ–ДВ обычная бифуркация](PM_DV_normal.png)

Inverted:
![ПМЖВ–ДВ инвертированная бифуркация](PM_DV_inverted.png)

### Review and acceptance
1. Inspect Stage 1 `geometry.js` layout logic and Stage 2 `bifurcation.js` plus adapter: old renderer selects amber by protocol order; change role, not chronology. [Existing reverse-T fixture](https://github.com/djdzde/kag-protocol/blob/77de7724d04a33368ad02f72c71740125d909787/dev/geometry-redesign/stage2/tests/stage2-ui.cjs#L493-L524) explicitly asserts side-first/blue and main-second/amber; change only color assertions, keep numbering, IDs and saved protocol ordering assertions.
2. Review normal/inverted pairs for all four anatomical families; verify identical vessel axes, role colors, mesh/badge clicks, and readable labels at 100/120/150%. Include lone/hidden sibling, repeated ДВ/ВТК and prospective global numbering with preceding external stents. Check all 14 available ПМЖВ–ДВ choices, with inverse Crush/DK-crush remaining unavailable.
3. Check selector/wizard/saved/edit scheme parity; preserve existing clinical text output, native Undo, ribbon, counts/statistics and external pale stent context. Targeted tests first; no redundant full suite until final integrated QA. Report exact pinned SHA and focused reproducible P0/P1 findings.
4. Dual shared implant with mixed roles will need separate color/continuity agreement; explicitly out of scope here.

## 03 — Expand ЛВГА/ПВГА only at first mention per document (approved)
User confirmed that the KAG header, description and conclusion constitute one medical document in ЕМИАС, even though the generator builds separate fields.
- With LVGA naming personalization, expand each of ЛВГА and ПВГА exactly once at its first actual mention in the combined document (normally the KAG header). After that use the abbreviated, grammatically correct form in the body and conclusion, including pathological findings. Do not remove the first expansion when a document starts with a different section (e.g. ЧКВ-only).
- Example conclusion after both definitions: «Состояние после шунтирования ПМЖВ ЛВГА и ОВ ПВГА».
- Existing v4.38: `gNm` expands single ЛВГА unconditionally, header calls `gNm(..., full)`, conclusion calls `graftOperationName` independently. Review those call sites and per-document first-mention tracking; no patient-data or clinical decision changes. Do not alter МКШ/АКШ naming, anatomy, targets, sequential graft logic, or personalization behavior outside this requirement.
- Targeted text checks: only ЛВГА, bilateral ЛВГА/ПВГА (each defined exactly once), sequential graft, patent/stenosed/occluded graft, combined and ЧКВ-only modes. Preserve protocol content, grammar, existing graft naming preferences and statistics; do not rewrite manually edited fields.

## 04 — Boundary stent vs stenosis warning (reported, acceptance agreed)
Reported by Eldar: one ordinary implant, no bifurcation/transition, stenosis in the middle third, implant selected at С–Д boundary; «Проверьте» incorrectly reports that the stent does not cover the lesion.
- Reproduce by actual clicks in the stable 4.38 UI (not only synthetic model). Cover both boundary inputs and all relevant arteries; record the exact message and stent/lesion selections. Source review alone shows `sl0()` maps С–Д to indices [1,2], П–С to [0,1], so the trivial pure-index check passes; full UI cause not yet established. Inspect auto-selection/reset, state transformations, both coverage checks and any stale warnings. Do not blanket-disable alerts.
- Expected consistency rule (documentation, not a medical assertion of exact coverage): С–Д is compatible with a lesion entered in С or Д; П–С is compatible with П or С. Boundary alone must not trigger «не перекрывает/не покрыто» for either adjacent third. Unrelated third must still warn (С–Д with П, П–С with Д), including another severe lesion in the unrelated third when the boundary covers an adjacent one.
- In the 4.38 canonical HTML inspect `sl0`/ `slX`, `LES` and both checks around lines 5036–5046: per-implant intersection and cumulative uncovered significant lesion. Preserve thresholds and existing overlap/ostial/transition/dissection exclusions; use one consistent notion of boundary coverage wherever appropriate without changing actual chosen implant position or protocol phrasing.
- Targeted regressions: both boundaries × each isolated third, adjacent multi-lesion vs unrelated significant stenosis/occlusion, ordinary single stent, multiple nonboundary stents and explicit overlaps, change a boundary selection then Undo. Test rendered warning and copied text/actual geometry; no clinical text changes except removal of incorrect alert.

### 04a — Exact additional context from the user (same case)
- There is ALSO a previously implanted, patent stent in П + С, no restenosis, with a stenosis in С distal to the old stent (the old stent is explicitly selected «перед стенозом»/«до стеноза», `R(r).sop === "d"`). New ordinary stent at С–Д. This supersedes the incomplete single-stent repro above; test both.
- Verified related source defect independently: the old/new overlap check around canonical HTML line 5059 is `o.stn && e.ix.some(i=>o.ss[i]) && !o.rs && ...` and ignores `o.sop`. With old [П,С], new [С,Д], and `sop:"d"`, it returns true even though the lesion is explicitly distal to the prior stent. Exact message: «новый стент в ранее установленный стент без рестеноза, окклюзии или тромбоза». The user described “not covering stenosis”; reproduce UI and capture which warning(s) actually appear, not assume they are the same.
- Do not treat same-third overlap alone as proof of in-stent treatment when an explicit relative position places the targeted lesion at the outside edge and the new implant is on that lesion side (old П–С / lesion С distal / new С–Д; mirror old С–Д / lesion С proximal / new П–С). Account for `sop` and preserve warnings for actual inconsistent choices (e.g. new implant inside unrelated old segment with no documented in-stent lesion), absent relative-position information, and genuinely separate uncovered lesions. Preserve the existing KAG wording/order of prior stent and lesion, mandatory restenosis/occlusion/thrombus validation and Undo. This is a consistency check, not an angiographic coverage determination.

## 05 — Additional access: diagnostic KAG and PCI guide selector (approved 2026-12-23)
### A. PCI additional access / introducer exchange
- Replace the free-text-only guide field in current access-event popup (`EVPOP`, `adc`) by the same editable guide selector and personalized list as main PCI (`cat`, `catl`, `lst("cat")`). Choose coronary basin first; use existing default logic `defCat` / `catL` / `catR` and graft-specific defaults. Respect manual choices and list editing; do not silently overwrite a manual guide on refresh. Same guide selector for introducer exchange.
- Preserve PCI goals: support, bilateral contrast, spasm where currently applicable. **No occlusion option in PCI.** Bilateral contrast is PCI-only. Keep existing event placement/ribbon order, basin, access size and collateral description.

### B. KAG additional access even without PCI
- Final approved inactive/active states: a tiny geometric **plus directly next to label «Доступ»**, not a separate button beside the input. Inactive: no frame/background, same muted color as label, no count. Active: only plus and its light-blue highlight, vertically aligned with and the same visible height as capital «Д» (including descender); keep an invisible larger focusable click area, same dimensions/position regardless of state. Hover tooltip «Добавить доступ». No layout reflow. A compact anchored popup, as in existing access event cards, remains available in the KAG stage when PCI is enabled. Access selector, introducer size, cause, conditional AngioSeal for femoral; never show guide in KAG. Document actually placed introducers only, no failed puncture attempts.
- Final approved sketch: ![Плюс у подписи «Доступ» — не выбран / выбран](access_KAG_label_plus_aligned.png)
- KAG reasons only: спазм, окклюзия, анатомические особенности. No bilateral contrast in KAG. Examples of approved text (comma before «под местной анестезией» for readability; source actual vessel/side, size and existing local-anesthesia convention):
  - «В связи с выраженным спазмом правой лучевой артерии, под местной анестезией Sol. Lidocaini 2% выполнена пункция левой лучевой артерии, установлен интродьюсер 6F».
  - «В связи с выявленной окклюзией правой лучевой артерии, под местной анестезией Sol. Lidocaini 2% выполнена пункция левой лучевой артерии, установлен интродьюсер 6F».
  - «В связи с анатомическими особенностями сосудистого русла, под местной анестезией Sol. Novocaini 0,25% – 10,0 мл выполнена пункция правой общей бедренной артерии, установлен интродьюсер 5F».
- Append the additional-access sentence after first puncture in KAG header, before selective catheterization; do not duplicate heparin. The reported case had an introducer actually installed in the first radial artery before detecting occlusion.
- In the same procedure with subsequent PCI, start PCI through the **last access established during KAG**, using its introducer size and the actual PCI basin. E.g. «Через ранее установленный интродьюсер в левой лучевой артерии проводниковый катетер 6F EBU 4,0 установлен в устье ЛКА». Do not write another puncture in PCI; initial/additional access remain in KAG. If no extra KAG access, preserve current behavior.
- KAG-only closure of all actual access sites, e.g. two radial: «Интродьюсеры удалены. Гемостаз. Наложены асептические давящие повязки». Mixed radial/femoral distinguish site-specific methods, with/without AngioSeal per selected input. For combined KAG+PCI, no false assertion of introducer removal before PCI; final hemostasis and recommendations account for all actual accesses, consistent with existing personalization/grouped radial vs mixed wording. Do not generate PCI/epicrisis for KAG-only.
- Maintain access records and stage ownership through Undo, delete, reset, change mode, KAG → PCI and PCI clear; avoid accidental loss of KAG access records or duplication in PCI ribbon. Public/personal statistics use the same actual-access tags (including ordinary radial vs «табакерка»); no double counting and no attempts. Preserve background sending and public journal constraints.
- UI and code findings: existing KAG header/closure only use primary access; PCI additional event popup has free-text `adc` and `ado` target, default `defCat`, with no KAG entry point. Integrate with existing access/hemostasis/recommendation logic rather than duplicate it.
- Focused tests: KAG-only radial → radial due occlusion/spasm, radial → femoral for anatomical reason (AngioSeal on/off), subsequent PCI using last KAG access/F size, combined/separate text modes, no-extra baseline parity, PCI additional L/R/graft/manual guide and exchange, Undo/removal/PCI clear and no duplicate counts. Verify copied texts and real UI 100/120/150%; preserve all untouched clinical behavior. The final plus sketch supersedes prior full-size button and counters; earlier illustrative PCI occlusion chip is not approved.
