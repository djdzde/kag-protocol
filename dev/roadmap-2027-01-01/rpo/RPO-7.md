# RPO-7 — export only a proven actual observation; addressable warnings

> Historical checkpoint: this is not the final candidate. The final in-scope Sol QA after Astra's two later P1s is documented in `RPO-7-ASTRA-P1.md` and `RPO-7-FINAL-QA.md`; exact product 1884f75d / 7ee9, independent recheck still pending.

**First internal candidate rejected in Sol’s own additional directed review; not accepted. No publication or integration.** See `RPO-7-P1.md` for the confirmed stale-manual bypass and corrected isolated candidate. Isolated `dev/4.40/rpo-7` based exactly on accepted RPO-6 P1B documentation HEAD `f513247ee8821535cb85391a10cc99e59b9ee01c`, immutable RPO-6 product `6f5193787e1051d6651a04670180c4dc746f4f12` / HTML SHA-256 `c98053db8b068ff64e23f1be5efc760c3dee4c42c68e672737e8a8b4a80eb4a9` (2,519,204 B). Owner `=го=` authorized RPO-7 only. Previous Astra scoped GO `0c1f0c96-cad9-5d42-a582-781ea7e2f762` accepted the exact predecessor with retained 187/187 native groups.

Immutable RPO-7 product checkpoint `14d836b492522cd8e122af7c76825a79531d8d6c`, tree `7234edba5ec69c13ed667610310488bdd16f6977`. Exact hardened offline HTML SHA-256 `fa2063e29c651ffbcd7a2360e3830c62cc599c946f61ed954fb54322bb1a8403`, **2,541,435 B**; fetched the exact GitHub branch, extracted that commit to a separate checkout, independently built with `build-offline.cjs rpo7`, and matched byte for byte. The wrapper changes only the internal test title and uses the existing connect-src/form-action none CSP. This is not a public release or Windows/EMIAS certification.

## Product boundary and proof

- Retain the meaningful draft guard on resolved as well as pending RPO. Only an observation actually emitted by the successful model generator pass, with current actual artery, matching physical anchor and real BG/TA/BK/micro source identity and all meaningful observations complete, grants RPO-dependent export. Preview text alone, a source choice, a legacy fallback or an unconfirmed/partial observation is never export proof. For grouped predilation, actual addressed physical BK application must have emitted its observation at its existing chronological boundary.
- Recheck against current proof and actual source/treatment scope immediately before button/native clipboard use. RPO cannot grant permission if an existing anatomy, GP TIMI, postdilatation (16C), Provisional/kissing/route/field/review or other applicable guard disallows it. No new blanket ordinary-PCI mandatory validation. Preserve independent automatically generated KAG/conclusion where prior rules permit. Combined/PCI-only and genuinely PCI-dependent diagnostic references are not independent. A retained manual KAG/conclusion historically including a PCI reference cannot be made independent by switching off the corresponding preference and keeping old text. Undo restores the actual provenance and source binding, not merely a visible copied phrase.
- Both comparison columns/cross-selection, main/native copy and cut, deferred or fallback clipboard, and «Свой текст» must use the current guard. Native numeric cell handling commits the pending edit before assessment in the active RPO path. The observation's own fragment uses actual source identity; an identical-looking replacement event does not silently inherit an insertion previously bound to the old source. No source identity added to unaffected legacy fragments.
- Specific copy warning is a keyboard-accessible link under the existing button and in the existing warning list. Navigate to the actual artery/acute card, expand RPO and the necessary subsection, and focus/scroll to the actual missing source/field. Incompatible, stale, deleted or incomplete observations remain pending, without auto-changing the data. True empty/untouched RPO and source-only no-observation cases do not add a clinical output or a new warning. No invented normality, collateral, TIMI or other clinical statement. Existing neutral-old-stent correction and all RPO-1–6 text/source/coverage rules retained.
- Direct contradiction guard is separate and deliberately narrow: when the initial KAG actually asserts no restenosis over the explicit coverage of a known prior implant, and an actual complete later RPO emits a measured restenosis inside that same documented implant's coverage, identify the contradictory artery/third, block the dependent exports and the actual contradictory diagnostic fields, and navigate to the native old-stent assessment. Do not silently rewrite KAG or any percentages. A neutral unassessed distal implant, an explicit initial positive assessment, or a separately newly discovered old implant is not this contradiction. Preserve independent eligible diagnostic outputs without actual contradiction.
- Help `Русло за окклюзией (РПО)` in «Как это работает», indexed synonyms/aliases, actual UI usage and warning behavior. No public reference to internal collection, no new statistics feature, no live receiver changes; existing already-permitted copy path remains the existing path. No RPO-8 full integration, CTO/fistula/motion, addSt, release, version or backups.

## Actual targeted smoke before exact final run

Initial v1 directed smoke (old wrapper title) `d114efb6e816a8ee1a7c17144b1aea56c9c02c52ada98832a51d0f64481ff73c`: 7/7 actual Chromium groups, four actual sources, six outputs/native Copy/Cut, partial exact focus, asynchronous clipboard and source-attached «Свой текст». Separate old retained ready Cut/Undo focused scenario restored all six fields. V2 same source product as `14d836b...`, old wrapper title SHA `df7ffc7263808fabd33e04b89e68e5254f297b16159bd8e8e5b554afd8dce3dc`: 6/6 changed-specific checks (initial 4 passed; two true mirrors interrupted *before guard assertion* by capitalization-only test regex, corrected test and rerun both 2/2). No uncaught JS/HTTP/GENFB/ERRN on these successful smoke groups. The final fa2063e... independently rebuilt wrapper differs from v2 old wrapper only by the internal test title (`РПО-6` → `РПО-7`); smoke results are not counted as final exact QA.

Actual LAD old contiguous P+C implant, acute P, positive BG, RPO C75:

> В установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%.

No change to the original KAG text. The new warning is:

> Проверьте описание ранее установленного стента: ПМЖВ, средняя треть. В КАГ указано отсутствие рестеноза, в ЧКВ выявлен рестеноз до 75%.

Native warning focus is `pm .rs` (visible). All six conflicting/dependent fields fail closed. Explicit physician entry of the native assessed restenosis resolves the contradictory claim and permits the otherwise valid fields. Independent LCx mirror uses exactly the corresponding artery and actual native `ov .rs` focus. Three independent controls (wholly distal neutral prior implant, explicit positive known prior implant, different new old D implant) preserve original KAG and conclusion and allow genuinely valid export.

## Reproduction

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo7 /absolute/path/rpo7.html
sha256sum /absolute/path/rpo7.html
KAG=/absolute/path/rpo7.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules QA_TIMEOUT_MS=45000 \
QA_OUT=/absolute/path/export-qa node dev/roadmap-2027-01-01/rpo/export-qa.cjs
```

The first frozen candidate’s 25/25 baseline cases (148 unchanged +2 previously authorized neutral whole-field differences, 150/150) completed; other directed/retained checks were being run when the additional actual manual-clear bypass was reproduced. The rejected exact-directed run subsequently completed 27 PASS +1 inherited-inverse preference-oracle mismatch (28 actual groups, not the initial estimate of 29); morphology27 completed 27/27. None of these old bytes is claimed as final verification. Its evidence is retained separately; do not treat it as the corrected candidate’s final evidence. Full integration matrices and owner tests belong to RPO-8, not this stage.

## Explicit inherited pre-release debts (unchanged scope)

- Anomaly KAG omission of unaffected normal arteries and ordinary `slX` broken donor wrong-site text: owner deferred both to a separate fix package after RPO. Not repaired or hidden.
- Inverse TAP PM→DV with two post-BK native model fallback (`exb vh bfoff`, missing `options`), proved identically on accepted RPO-5 and all RPO-6 products with previous exact hidden GENFB/ERRN sequence; independent valid KAG/conclusion follow previous dependency guards, PCI remains blocked by existing invalid postdilatation guard. Such counters are not reported as zero.
- Prior D-only ostial source-choice restriction, with actual explicit P+D physical route valid: not widened to hide the inherited issue.

No other clinical logic, live receiver, integration/main/release or backup edits.
