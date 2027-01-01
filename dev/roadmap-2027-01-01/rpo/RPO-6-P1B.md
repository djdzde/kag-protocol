# RPO-6 P1B — preserve the already assessed native older implant identity

**Internal preview only; independent Astra recheck and retained regressions pending.** Astra NO-GO `4986b88f-e36d-5c72-b921-8f2340ad9ec3` found one remaining P1 at report `0c791597bfe5f97c8f3da75039351002bb23e8c2`, product `ca2a3d7eb6e5d43340c01c31a467596901d82005`, exact SHA-256 `85bfd898e2be319cc97398a3452a9990ea2bb79df06644038528ccdad21e7e0a`, 2,518,453 B. Neither that artifact nor the earlier rejected first RPO-6 product is accepted for clinical use. Prior accepted RPO-5 P1 remains `f07eafb0cfb8c2b6b9bda8a008d623360d76de7b`.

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

## Retained verification and scope

Re-run original 14 P1 checks, 23 targeted RPO-6 and 3 independent, 141 retained earlier groups, 150 frozen no-RPO fields (148 identical +2 exact previously approved neutral changes), grouping24, neutral78 on these exact unchanged bytes. **These retained reruns are still in progress at this interim report.** Prior completed rejected-product evidence is preserved separately and cannot be counted against new product. Inherited 16C inversion generator fallback on actual post-BK exists byte-identically on the RPO-5 accepted baseline and earlier products (see RPO-6 report, separate pre-release debt), not falsely counted as zero. Inherited D-only ostial source-choice constraint also already proved on accepted RPO-5; no widening in this correction.

RPO remains preview-only: no export/copy or dependency guard bypass, no RPO-7, RPO-8, main/integration/release/backups. Existing anomaly normal-artery omission and old slX donor ordinary text remain explicitly separate owner-deferred work. No Windows/EMIAS/iOS certification or clinical release claimed.
