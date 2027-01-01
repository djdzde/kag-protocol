# RPO-5 P1 — four targeted corrections

Internal preview only; independent Astra acceptance pending. Not a clinical or public release.

- Rejected branch head: `264524b57bcdb708c18114cfb0694501220e3650`, product `0d155a9f5a140a665bdfa9dcc1f02cc044d706b8`, offline SHA-256 `b375a97c1f0d53063d7b69dd43b14d4f83679e8d6ac937a74155018afcfb0821` (2,502,857 bytes).
- Corrected product: `a124c8d941fc042bac0a07382ad7b895977dc536`, tree `f2eeafdad2e8a901baf271000e1604f598dcfa2b`, directly based on rejected head. Offline SHA-256 `3a683b292b70f1b8086066982f8902d5ac83a8778566ed6b420db6da0f6ef597` (2,504,373 bytes). Independent checked-out remote product rebuild matches byte for byte.
- Product diff is confined to `src/js/kag/post-occlusion.js` and `src/js/text/post-occlusion.js`; no ordinary KAG/anomaly-generation code, source-stage events, later treatment coverage, RPO-6+, live receivers, public release, main, integration, or backups changed. The separately approved neutral initial-KAG old-stent wording from RPO-5 is unchanged.

## Four defects and exact correction

1. **Medina lost on same-site rest deduplication.** A generic measured stenosis identical to the explicitly evaluated rest at exactly the same visible site is one observation. Deduplication retains the actual old-stent assessment as the carrier of the valid selected bifurcation annotation, with the original native branch/Medina wording. It does not create a second percentage, nor make a nonvisualized branch or incompatible code valid. Known and newly discovered old implants are distinct.
2. **Synthetic terminal daughter pair after unrelated anomaly.** The actual visible mapped same-parent/same-ostium daughter snapshot is captured before either native or anomaly-driven occlusion hide. An explicit empty snapshot remains authoritative even if a later anomaly projection claims a legacy fallback hide. Current physical route/ostium, dominance and branch compatibility are still checked. Native nonterminal eligibility remains unchanged. No general anomaly/KAG completeness defect was repaired.
3. **Invalid D0 connector bypassed deduplication.** Compute eligible factual connected links against the actual parsed percentages before deduplicating. Zero or malformed recorded values cannot bridge a group. An ineffective checked connector remains pending and does not create another copy of the exact same measured restenosis. Genuinely linked/distinct actual lesions remain separate.
4. **Deleted known implant assessment resurrected after recreating the same signature.** The invalidation is latched in the serialized draft as soon as the known old implant signature differs. Recreating the same location is not Undo. The stale rest is withheld, old-stent fields disabled and specific conflict visible. Only an explicit old-only clear permits a fresh assessment; it preserves independent findings/source. Undo restores the original serialized case and exact clinical assessment; RESET clears the case. No stale assessment is silently reassigned.

For RPO-5 approved scope, neutral old-stent KAG delta and inherited source-stage details see [RPO-5.md](RPO-5.md). All meaningful RPO remains preview-only and subject to existing clinical export guards; no later treatment coverage is implemented.

## Exact verified clinical examples

- P1-1 PKA: «В дистальной трети ПКА визуализируется установленный ранее стент с рестенозом до 50% с вовлечением бифуркации ПКА (ЗБВ и ЗМЖВ) (1,1,1 по классификации Medina).»
- P1-1 LM mirror: «В установленном ранее стенте в дистальном сегменте ствола ЛКА выявлен рестеноз до 50% с вовлечением устьев ПМЖВ и ОВ (1,1,1 по классификации Medina).»
- P1-3 LAD, C75/restenosis75 with invalid D0 connector: «На ангиограмме в установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%.»
- P1-2: no terminal fork rendered or offered when both daughter rows were deliberately absent before RCA occlusion and an unrelated LCx anomaly followed. When both real daughters were present before occlusion, the explicit code 011 remained available and rendered, without a fabricated stenosis.
- P1-4: before deletion: «На ангиограмме в установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%.» After deletion and same-site recreation: «На ангиограмме ПМЖВ в средней трети стенозирована до 75%.» The independent measurement/contour and selected dilation source remain; old-only clear permits a fresh assessment and Undo restores only the actual previous state.

## Exact verification

**11/11** new targeted groups on the corrected product, after **9 defect reproductions and 2 positive controls** on the exact rejected HTML. The first rejected-run positive control used one click on the native RESET button (which intentionally requires confirming a second click); that raw fixture failure is retained, and the same exact rejected bytes passed with the corrected fixture. The initial corrected-candidate known-stent mirror fixtures also attempted to enter a value after Undo restored the previous disclosure (rather than the old-stent section). The fixture was corrected to reopen the actual old-stent disclosure; their raw attempts are retained and only rechecked passing groups on the same immutable HTML are counted. The completed final controls include real native clipboard Copy/Cut, all six fields, actual Undo/RESET and the stale-rest clear control at normal and 150% dark UI. **130/130** retained prior groups: 27 morphology, 13 independent neutral controls, 90 RPO-1–4. All 150 complete no-RPO field values compared exactly to the frozen oracle: 148 byte-identical plus the same 2 separately approved neutral KAG/conclusion changes. 24/24 whole-field grouped controls byte-identical to their accepted original captures. Independent neutral controls compare all 78 values: 68 unchanged and the same 10 approved exact deletions in the five correction scenarios. Zero JS errors and zero HTTP requests in all counted suites. No real patient records were used. The existing actual comparison-window and manual-text native protections remain covered by retained groups; RPO-5 is still preview-only.

Run from repository root with Playwright and a standalone Chromium executable, using the exact rejected HTML and the final candidate:

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo5 /tmp/KAG-RPO-5-P1.html
export CHROMIUM=/path/to/chromium QA_TIMEOUT_MS=45000
REJECTED=1 KAG=/path/to/KAG_v4.40_RPO-5_internal.html QA_OUT=/tmp/rpo5-rejected node dev/roadmap-2027-01-01/rpo/morphology-p1-qa.cjs
KAG=/tmp/KAG-RPO-5-P1.html QA_OUT=/tmp/rpo5-p1 node dev/roadmap-2027-01-01/rpo/morphology-p1-qa.cjs
# Retained morphology oracle is included in the QA archive.
KAG=/tmp/KAG-RPO-5-P1.html MORPH_BASE_RESULTS=/path/to/morphology-accepted-baseline-complete.json QA_OUT=/tmp/rpo5-morph node dev/roadmap-2027-01-01/rpo/morphology-qa.cjs
node dev/roadmap-2027-01-01/rpo/neutral-stent-qa.cjs /path/to/accepted-RPO-4-P1.html /tmp/KAG-RPO-5-P1.html /tmp/rpo5-neutral.json
mkdir -p /tmp/rpo5-baseline
KAG=/tmp/KAG-RPO-5-P1.html QA_OUT=/tmp/rpo5-baseline node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs
```

The QA archive contains raw and merged results, the prior regression harness adjustments (unchanged from RPO-5), exact fixture evidence and verification manifest. Actual Chromium 131.0.6778.0. Owner Windows/iOS, complete integration matrices, RPO-6/7/8 and independent Astra verdict are not yet verified.
