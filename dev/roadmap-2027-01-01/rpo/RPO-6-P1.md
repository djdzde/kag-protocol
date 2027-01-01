# RPO-6 P1 — distinct older implant identities and full actual ostial route

**HISTORICAL REJECTED CANDIDATE — NO-GO, NOT FOR CLINICAL USE.** Astra report `4986b88f-e36d-5c72-b921-8f2340ad9ec3` rejected exact report commit `0c791597bfe5f97c8f3da75039351002bb23e8c2` for one additional P1; see [RPO-6-P1B.md](./RPO-6-P1B.md). All subsequent text is the historical report of that now rejected product; its earlier successful tests are not acceptance. Astra report `48a2beb5-9610-5173-886f-9a9aeca03646` independently rejected the first exact stage at `dev/4.40/rpo-6 @46a9f6a2051927784115f4b19ceb43e6188c27d1` (product `bfc2a598cb474fabd2a507bf63bc59cd83accb12`, SHA-256 `7f82fa20871444cb3a2effcd7914f3772cdf4c94cac11613031f556cb8010f09`, 2,515,969 B). The independently accepted parent RPO-5 P1 remains `f07eafb0cfb8c2b6b9bda8a008d623360d76de7b`.

New exact product `ca2a3d7eb6e5d43340c01c31a467596901d82005`, tree `61257fe6094988d7816b850400b5b0b1f32d4e3d`, independently fetched and rebuilt to SHA-256 `85bfd898e2be319cc97398a3452a9990ea2bb79df06644038528ccdad21e7e0a`, 2,518,453 B. Test wrapper again denies all network connections/form actions. The product change from the rejected 46a9 commit is only `src/js/text/gen.js` and `src/js/text/post-occlusion.js`.

## Rejected product is explicitly preserved, not released

All original completed verification of the **rejected** product was preserved before the new regression runs: 23/23 targeted, 3 independent, 141/141 retained, 150 exact no-RPO (148 exact original +2 previously authorized neutral old-stent KAG/conclusion), 24 grouping fields, 78 neutral fields (68+10 prior authorized changes). 438+234 retained morphology full fields, 645 identical +27 exact single actual later-preparation sentence replacements after the actual source. The targeted inherited inverse 16C fallback was separately proved identical to accepted RPO-5, not a new RPO-6 defect; it remains a separate pre-release debt. These successes do **not** invalidate the two new reproducible P1s. Full exact rejected verifier SHA `eec21ebcb2831d57be66ac864523ec248019154d96851d0d6278916072643629`; archive `KAG_v4.40_RPO-6_REJECTED_QA.zip`, Library ID `libfile_3a290a03e6ec81918c2d0d6ef4bb06ea`, SHA-256 `1f5b3a41ba0ad3ae0577d8ec16b5f0480d41706643834f5a3a5399663af1572c`, 4,442,497 B (142 CRC OK, byte-identical Library roundtrip). Explicit NO-GO / NOT FOR CLINICAL USE marker inside. `qa/coverage-p1-rejected/result.json` newly demonstrates both actual defects and their mirrors, **4/4 exact true rejection reproductions**, zero JS/HTTP/hidden errors. The archive is for forensic QA, not an accepted or public version.

## Two authorized corrections only

### P1-1 — separate older implants do not merge on equal percentages or adjacent positions

Repro: actual acute LCx P, BG+, two new observed older implants C and D, measured restenoses 75/75 (or 75/95), «Один стент» OFF; actual new ordinary implant C+D. The rejected product conflated separately confirmed implants into a whole singular «в ранее установленный стент» and conflated their preparation target. Actual LAD mirror reproduced. The diagnostic observations themselves remain exactly the adopted RPO-5 grammar and measurements.

The local observed PCI view now carries explicit verified old implant identity in addition to the measured grade. Initial documented old implants and separately discovered older implants are never merged. Multiple selected adjacent older implants remain distinct even if equal measured grades; only the explicit valid continuous «Один стент» control can establish the same multi-third older implant identity, independent of diagnostic grade grouping. A singular new ordinary implant qualifier requires its entire explicitly selected actual coverage in that one observed older identity. If the original KAG already explicitly established one continuous older implant across C+D, its recorded actual physical extent can independently prove a whole new implant in it when only C is newly remeasured; the explicit prior mask/identity must agree, and the D restenosis is not inferred. Do not combine a distinct newly discovered implant, multiple initially documented implants or a partially overlapping/unconfirmed actual route. No new plural implant template; use the standard neutral actual whole localization when one prior implant does not cover it.

For actual later predilation which intersects two different explicitly assessed older implant identities, retain each actual target in the native singular-per-target grammar (e.g. «рестеноза в стенте средней трети ОВ и рестеноза в стенте дистальной трети ОВ»), not one false shared old stent. Explicitly one continuous older implant still uses its single existing phrase; unmeasured/ambiguous targets are not inferred. This is treatment-only; original RPO-5 diagnostic wording, KAG, LES, old-latch/source identities, actual implant membership and dimensions are unchanged.

### P1-2 — actual explicit ostial-to-D path includes intervening C for downstream treatment only

Repro: acute LAD P, positive BG with measured P75, RPO C95 + D70 and links P–C–D, actual ordinary explicitly «от устья в дистальную треть» (D endpoint selected, C checkbox not separately selected), later BK and IVUS. Rejected product considered P+D, failed to name C and placed IVUS before this BK. Explicitly checking C changed the text/order despite identical actual physical route. Actual RCA/OCT mirror reproduced. This is not a request to change any initial lesion assignment or existing source-stage selection.

After an actual valid RPO source, an explicitly checked ostial start with a genuinely selected endpoint now supplies every physical third from P through the selected endpoint to this local treatment intersection (including C for endpoint D). It does not expand non-ostial disconnected selections, shorter actual paths, other arteries or unobserved grades. Only actual covered observed sites can change later preparation text or the established native IVUS/OCT threshold, and the initial model's `cvr`, `LES`, RPO-4 source identities, stage timing, saved kissing provenance and manual selection remain unchanged. No backward classification of the source-stage BK or earlier IVUS/OCT. Neither `addSt` nor wizard nor any unrelated source logic is modified.

## Scope and known old debts

RPO-6 still preview-only and clinical dependent Copy/Cut/manual/compare remain blocked. No RPO-7 export/help/statistics or RPO-8 full integration, no main/integration/release/backup edits. Preserve the exact inherited inverse T/TAP 16C hidden `options` fallback and identical pre-existing PCI copy block as a separate pre-release debt (see RPO-6.md and rejected archive). Also explicitly deferred: anomaly KAG normal-artery omission and old `slX` broken-donor ordinary prose. These are not fixed here.

## QA status

Exact rejected P1 replays complete (4/4). **Final targeted P1 matrix 14/14 PASS** on SHA85bfd898…, all 14 zero uncaught JS, HTTP, GENFB/ERRN/ERRS. All four exact rejected/corrected comparisons have six no-RPO outputs and authentic native clipboard values/reasons byte-identical; all five other active fields equal; PCI difference only the intended stale singular implant/target or missing actually covered C/IVUS/OCT order. Explicit one ON and explicit C-toggle controls have all six active outputs byte-identical between versions. Final native test harness SHA-256 `adc858c3f964a34856702522db73f03dcac351b7143f346a83d337d6c49b3e99`. The completed 14-group evidence is preserved; merged 14/14 evidence SHA `4001608beb7be2124fa349bde769a8fa6ad277fde92b675a388717cd26cbe664` (1,154,823 B), including the exact accepted-parent source-control comparison. Final original 23 + independent 3 and retained 141 reruns are **still running**. No acceptance or next-stage authorization until their completed exact final evidence and independent Astra recheck. Final neutral controls already 13/13, 78/78 fields exactly match accepted and rejected corrected outputs; zero JS/HTTP/hidden counters. Final frozen no-RPO 150 fields complete and exact, see below.

### Literal actual-browser examples on corrected SHA85bfd898…

**Two distinct older LCx implants, equal 75/75, actual ordinary C+D:**

> В средней и дистальной трети ОВ визуализируются установленные ранее стенты с рестенозом до 75%. Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней трети ОВ и рестеноза в стенте дистальной трети ОВ давлением 12 атм. Стент с лекарственным покрытием (СЛП) R-olimus 3,0 × 28 мм имплантирован в средней-дистальной трети ОВ давлением 12 атм.

Different measurements 75/95 retain the two diagnostic clauses for their own thirds; the clinical preparation still separately names both targets and actual ordinary whole implant localization remains neutral. Explicit one continuous prior implant ON for the same adjacent C+D yields:

> В средней и дистальной трети ОВ визуализируется установленный ранее стент с рестенозом до 75%. Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней и дистальной трети ОВ давлением 12 атм. Стент с лекарственным покрытием (СЛП) R-olimus 3,0 × 28 мм имплантирован в ранее установленный стент средней-дистальной трети ОВ давлением 12 атм.

**Actual explicit ostial to D, P75/C95/D70, C not separately selected, LAD/IVUS:**

> На ангиограмме ПМЖВ в проксимальной, средней и дистальной трети на протяжении стенозирована с участками стеноза до 70-95%. Баллонным катетером (БК) 2,0 мм выполнена предилатация стеноза проксимальной, средней и дистальной трети ПМЖВ давлением 12 атм. Выполнено внутрисосудистое ультразвуковое исследование (ВСУЗИ) ПМЖВ, определена морфология поражения, референсные диаметры артерии. Стент с лекарственным покрытием (СЛП) R-olimus 3,0 × 28 мм имплантирован от устья в дистальную треть ПМЖВ давлением 12 атм.

RCA/OCT mirror names the same actually traversed three thirds and puts OCT after the actually covered severe C95 BK. Toggling C without changing the existing explicit ostial and D endpoint selections does not change the clinical preparation wording or imaging order; Undo restores the exact state. P-only, explicitly disconnected P+D without an ostial start, and shorter ostium→C with D95 outside actual coverage do not infer C/D or move the study from an outside severe measurement. Existing retained no-RPO frozen baseline completed on corrected exact product: 25×6 = 150 exact fields (148 byte-identical frozen originals +2 prior approved neutral corrections), 0 uncaught JS/HTTP.

### Explicit inherited source-stage boundary control

Actual failed BG, ordinary card with explicitly checked ostial start and only D selected, two real prep BKs: existing source selection remains pending on rejected exact 7f82… and corrected exact 85bfd… (no candidate refs, exact same six raw before/pending outputs and native block). The earlier accepted source identity selects actual explicitly localized applications, not automatically inferred route interiors; this P1 must not change that established guard. Selecting explicit P+D leaves the same physical ostium→D path, C unchecked; now the existing actual source is valid and its ref, pre-source fields and order are identical. In corrected product:

> После бужирования артерии баллонным катетером антеградный кровоток не получен. Выполнено внутрисосудистое ультразвуковое исследование (ВСУЗИ) ПМЖВ, определена морфология поражения, референсные диаметры артерии. Баллонным катетером (БК) 2,0 мм выполнена предилатация зоны окклюзии проксимальной трети ПМЖВ давлением 12 атм. На ангиограмме ПМЖВ в проксимальной, средней и дистальной трети на протяжении стенозирована с участками стеноза до 70-95%. БК 2,0 мм выполнена предилатация стеноза проксимальной, средней и дистальной трети ПМЖВ давлением 14 атм.

Old rejected product's actual subsequent BK instead omitted C; the first real BК and earlier IVUS are unchanged. Only the subsequent actually covered clinical text is corrected. The additional accepted-parent identical actual control completed: accepted `3a683b292b70f1b8086066982f8902d5ac83a8778566ed6b420db6da0f6ef597`, raw result SHA `c8df098bd8c44ae71f9eed8694212c8c79a959cc7efd7bf1e645e1fea6570a1f`, 1/1 PASS, zero JS/HTTP/GENFB/ERRN. All three builds have **byte-identical six D-only before and pending fields, same pending source with null ref, same explicit P+D valid source ref, and byte-identical six valid-source before fields**; zero hidden errors across these matched source controls. Thus the original D-only ostial source-eligibility restriction is inherited (despite the physical route, it requires explicit chosen source location in P). Preserve it here and record as a separate review/debt for future source work, not a P1 regression introduced by RPO-6. Raw failed fixture expectation (two sources for D-only), exact accepted/rejected/new pending replays and corrected final successful case retained, no product edit to make a source candidate appear.

### Exact targeted P1 replay commands

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo6 /absolute/path/KAG_v4.40_RPO-6_P1_internal.html
sha256sum /absolute/path/KAG_v4.40_RPO-6_P1_internal.html
KAG=/absolute/path/KAG_v4.40_RPO-6_P1_internal.html \
CHROMIUM=/absolute/path/chromium NODE_PATH=/absolute/path/node_modules \
QA_TIMEOUT_MS=20000 QA_OUT=/absolute/path/qa-p1 \
node dev/roadmap-2027-01-01/rpo/coverage-p1-qa.cjs
# Same real four rejected reproductions: use exact 7f82... HTML and the
# rejected mode/MATCH for the two named P1 mirrors in each family.
KAG=/absolute/path/rejected-7f82.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules QA_TIMEOUT_MS=20000 \
COVERAGE_REJECTED=1 MATCH='^P1-1-distinct-old|^P1-2-ostium-D-C95' \
QA_OUT=/absolute/path/qa-p1-rejected \
node dev/roadmap-2027-01-01/rpo/coverage-p1-qa.cjs
```

The attached raw results are from actual offline Chromium 131.0.6778.0, native UI and clipboard, synthetic patient scenarios only. The accepted-parent source replay is complete above; all additional retained exact results will be listed in the final report version. Windows/ЕМИАС/iOS deployment and full RPO-8 matrices are not certified by these tests.
