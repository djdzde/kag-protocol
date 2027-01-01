# RPO-6 P1B — preserve the already assessed native older implant identity

**RPO-6 internal preview stage complete; independent Astra scoped GO, completed exact retained QA. Not a clinical release.** Astra report `0c1f0c96-cad9-5d42-a582-781ea7e2f762` independently rechecked exact interim report `351fc83d1d2b93a18ed9ef903730f594ba438373` / product `6f5193787e1051d6651a04670180c4dc746f4f12`, 6/6 PASS, no P0/P1 in scoped recheck. No product edits followed that verdict. Astra NO-GO `4986b88f-e36d-5c72-b921-8f2340ad9ec3` found one remaining P1 at report `0c791597bfe5f97c8f3da75039351002bb23e8c2`, product `ca2a3d7eb6e5d43340c01c31a467596901d82005`, exact SHA-256 `85bfd898e2be319cc97398a3452a9990ea2bb79df06644038528ccdad21e7e0a`, 2,518,453 B. Neither that artifact nor the earlier rejected first RPO-6 product is accepted for clinical use. Prior accepted RPO-5 P1 remains `f07eafb0cfb8c2b6b9bda8a008d623360d76de7b`.

New immutable product `6f5193787e1051d6651a04670180c4dc746f4f12`, tree `9f10f88ee6acff068cfefe005be5f5b4e1b8b28a`, exact offline SHA-256 `c98053db8b068ff64e23f1be5efc760c3dee4c42c68e672737e8a8b4a80eb4a9`, **2,519,204 B**. Fetched exact GitHub branch, extracted that commit to a separate checkout, independently built with build-offline.cjs rpo6, SHA-256 and cmp verified byte-identical to native test input. The product diff is **only gen.js**, 12 insertions / 3 deletions inside preTarget's existing restenosis target formatting. No change to source-stage eligibility, continuous ostial physical coverage correction P1-2, original KAG, diagnostic RPO fields, LES/global data, physical cards or implant dimensions.

## Actual rejected case and narrow correction

LCx acute P, positive BG; initial KAG explicitly establishes a previous old stent in C with restenosis 75%. After the actual BG, RPO establishes **only** a newly discovered old stent in D with restenosis 95%; C75 is deliberately not re-entered into RPO. Physical new ordinary C–D stent with prep. Previous exact product combined the distinct actually assessed targets into false singular:

> Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней и дистальной трети ОВ давлением 12 атм.

Entering C75 again in RPO made the earlier product split the targets correctly, despite the unchanged actual physical implant and original documented C finding. This exact defect and LAD 75/75 mirror reproduced on rejected SHA85bfd898… (**2/2**, zero uncaught JS/HTTP/GENFB/ERRN).

When at least one actual subsequently covered RPO restenosis is explicitly identified, classify the other native, already assessed covered restenosis by its existing initial documented old implant identity if present. Use the same known-one versus known-per-third owner rule already used by the local RPO old-stent view; never require re-entry of an actual already documented C finding merely to distinguish it from a new D owner, never copy its measured grade into RPO diagnostic observations, never merge unknown native target into a discovered implant. No guessed owner when undocumented. Split the clinical prep target by independent identities, not equal adjacent measured grades. True contiguous one explicitly established initial old implant remains one target; only actual physical covered targets are used. No new plural implant template or false new diagnostic clause. Without any actual covered RPO restenosis, the exact previous native target phrase is returned unchanged.

Actual corrected LCx result:

> Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней трети ОВ и рестеноза в стенте дистальной трети ОВ давлением 12 атм. Стент с лекарственным покрытием (СЛП) R-olimus 3,0 × 28 мм имплантирован в средней-дистальной трети ОВ давлением 12 атм.

Mirror LAD 75/75:

> Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней трети ПМЖВ и рестеноза в стенте дистальной трети ПМЖВ давлением 12 атм.

True known single continuous older C+D implant with only C newly measured remains native singular:

> Баллонным катетером (БК) 2,0 мм выполнена предилатация рестеноза в стенте средней и дистальной трети ПМЖВ давлением 12 атм.

## Exact native Chromium targeted recheck (completed)

**6/6 PASS** on SHA c98053db…, zero uncaught JS, HTTP, GENFB/ERRN/ERRS in each. Synthetic scenarios, native UI and authentic clipboard. Two exact failed-parent mirrors, LCx known-C-only actual prep coverage, LAD disjoint newly discovered D-only actual coverage, two true single-contiguous known C+D controls on LAD/LCx. Both mirror comparisons reject-to-new:
* all six no-RPO outputs and authentic native clipboard values/reasons byte-identical;
* all six after C75 explicitly re-entered in RPO byte-identical;
* with RPO only new D, all five other active fields, actual physical coordinates, draft/source identity, implant phrase and native Copy state identical; **only the intended single prep sentence differs**;
* one diagnostic observation per actual measured site, no extra finding, neutral ordinary entire new implant localization; clearing, Undo, RESET, native Copy/Cut/manual and comparison guards verified.

Harness `coverage-p1b-qa.cjs` SHA-256 `49017021ecb0f0e359623c0ab4d5e800155f3979be105b5a6563a6925aae61ed`. Merged raw verified result `qa/coverage-p1b-final-complete/result.json`, SHA-256 `17a77c447ce26433061b284598bfa200260472f96109343b07a0f142b9aa147b`, 502,596 B (includes exact two rejected raw reproductions, six corrected, and full six-field comparisons). Chromium 131.0.6778.0, offline hardened wrapper.

## Reproduction

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo6 /absolute/path/c980-final.html
sha256sum /absolute/path/c980-final.html
KAG=/absolute/path/rejected-85bfd.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules COVERAGE_REJECTED=1 MATCH='^P1B-native' \
QA_TIMEOUT_MS=20000 QA_OUT=/absolute/path/qa-p1b-rejected \
node dev/roadmap-2027-01-01/rpo/coverage-p1b-qa.cjs
KAG=/absolute/path/c980-final.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules \
COVERAGE_BASE_RESULTS=/absolute/path/qa-p1b-rejected/result.json \
QA_TIMEOUT_MS=20000 QA_OUT=/absolute/path/qa-p1b-final \
node dev/roadmap-2027-01-01/rpo/coverage-p1b-qa.cjs
```

## Final exact retained verification — all complete on c980

| Native scenario group | Completed |
|---|---:|
| P1B current directed correction | 6/6 |
| Previously corrected RPO-6 P1 (old identity + actual physical ostial path) | 14/14 |
| Original RPO-6 directed clinical coverage | 23/23 |
| Additional independent clinical mirrors | 3/3 |
| Previous source/early/dilation scopes | 90/90 |
| Retained RPO-5 morphology, morphology P1 and neutral controls | 51/51 |
| Total targeted and retained | 46 + 141 = 187/187 |

The **150/150 no-RPO frozen whole fields** are 148 exact frozen originals +2 prior authorized neutral old-stent corrections, with no new no-RPO output delta. **24/24 grouping fields** and **78/78 neutral fields** exact (68+10 prior separately approved neutral corrections against older baseline). For all retained morphology27+P1-11 and neutral13, **750/750 full captured fields** exactly match both earlier rejected RPO-6 products; against accepted RPO-5, 723 byte-identical and exactly 27 previously authorized one-sentence *later actual preparation* replacements in PCI, each with source before the covered treatment. The new P1B patch introduces no change in these retained outputs.

All **109 captured six-field snapshots (654 values)** from the previous 14 P1, original 23 (both rejected comparison products) and 3 independent scenarios are byte-identical: 216 +378 +60 whole fields; the matched OwnText anchor tokens are also exact. Native clipboard state/value comparisons retained. In the 46 targeted groups, **45 have zero hidden generator counters and one has exact inherited inversion counters**, not falsely counted as zero. Uncaught page JS/HTTP errors are zero throughout. The one known inverse T/TAP actual post-BK model fallback (`exb vh bfoff` lacks `options`) reproduces on accepted RPO-5 and both earlier RPO-6 products, and the final c980 counters remain the same sequence 0,0,0,8,10,10,12,12 for GENFB and ERRN. No-RPO complete texts and native COPY eligibility remain identical; the pre-existing PCI copy block for incomplete/invalid postdilatation persists unchanged. This **is a separate pre-release debt**, not fixed by RPO-6. The D-only ostial source-choice restriction also already proved identical on accepted RPO-5 (actual explicit source P+D eligible, D-only remains pending); no source widening or backwards lesion treatment in this correction.

Exact whole-field QA verification manifest `VERIFIED-RPO-6-P1B.json` SHA-256 `b8a8cef947529327b4972ba0d00530f3ad350e48f45f23408e313995b2ec52be`, exact retained manifest SHA-256 `b0be4703bb43f4593e48e995305b8f2affde9a2176fb9fac9c8f459fc9e44f56`. Directed aggregate manifest SHA-256 `8fbdc724b178b6319f4cdb1c47d1d255381903f7554bf598aa90544e5d35c932`, including all four completed exact raw output SHA values, harness checksums and inherited counter proof. Full raw evidence, retained manifests, test-only RPO-6-specific oracle for two actual BG+ P90 subsequent-BK scenarios, source/geometry/clipboard records and verifiers retained in the final QA archive. No blanket golden text rewrite; only explicitly approved exact clinical deltas. Exact immutable reviewed HTML Library `libfile_a6be1d84750c81918dec5e85facf7a81` independently materialized, SHA-256 and cmp byte-identical.

### Historical rejected evidence (not clinical files)

First rejected 7f82 product: complete forensic QA archive `libfile_3a290a03e6ec81918c2d0d6ef4bb06ea`, SHA-256 `1f5b3a41ba0ad3ae0577d8ec16b5f0480d41706643834f5a3a5399663af1572c`, 4,442,497 B / 142 CRC OK. Second rejected 85bfd product: partial forensic QA archive `libfile_eef1c3233bec81919813dd0ce5a14bac`, SHA-256 `462fffcdc744111b22cfe84fc8fe807d5d6666dc0e99acee9ddce10fc3c8e54b`, 1,485,981 B / 47 CRC OK; 14 prior targeted, 23 original, 81/141 retained and 150 frozen fields completed plus 2 exact remaining-P1 negative reproductions. Its interrupted/not-started 60 retained, grouping24 and independent3 are explicitly excluded from its counts. Both archived via verified exact Library roundtrip. Neither counts as a final accepted clinical product.

All 60 pre-existing heads and tags verified unchanged, only isolated RPO-6 branch added. This report is QA/documentation only after immutable product commit; no new product diff following Astra scoped GO.

RPO remains preview-only: no export/copy or dependency guard bypass, no RPO-7, RPO-8, main/integration/release/backups. Existing anomaly normal-artery omission and old slX donor ordinary text remain explicitly separate owner-deferred work. No Windows/EMIAS/iOS certification or clinical release claimed.
