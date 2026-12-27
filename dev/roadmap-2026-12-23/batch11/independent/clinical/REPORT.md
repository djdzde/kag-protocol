# Independent clinical integrated regression

Scope: synthetic cases only, independent representative clinical regression for Batch 11. No source/production edits. The actual Chromium/Playwright session loaded byte-identical copied HTML with strict offline CSP, and each check verifies real user Copy-button feedback and Control+V into a temporary text field (not a clipboard mock). Each passing case requires zero page errors and zero attempted HTTP(S) requests. Form setup combines direct synthetic fixture entry through existing fields with real UI interaction as indicated by harness. It is not a clinical trial or formal independent Astra gate.

## Candidates

* R1 exact SHA256 `656dbe6d2291261a3d5541ac1d084f09daa97c07d6fc4630579cf980d95603a7`, source `cdc8c2d4345b21e427410b161020ed1193e73485`: 14/15 harness initial assertions passed; case 08 false-negative test assertion expected literal «попытка реканализации» in PCI, while generated PCI accurately says «Попытки провести проводники различной жёсткости и гидрофильности за область окклюзии в средней трети ПКА безуспешны», no implant; KAG/conclusion explicitly say «Попытка реканализации ПКА». Replaced regression assertion to verify actual approved wording and copy both relevant fields. R1 case 05 verified previously implanted plural text only; R2 strengthened singular switch assertion. See `qa.cjs`, `results.json`, `log.txt`.
* R2 exact SHA256 `1e892b12226a44a3f44dec7821d174f76ee8f1d137e5440f766287615f3ce46e`, source `c82fe7b82d93bb37e3846e28b170613a995e1bb7`. Both SHA hashes independently verified via `sha256sum` on isolated HTML copies.

## Representative checks

1. Uncomplicated diagnostic KAG, default heparin, conclusion and actual clipboard.
2. Blank and zero KAG heparin omitted; positive retained; separate PCI heparin unchanged; actual clipboard.
3. Native stenosis change after copy, stale-copy warning, undo restoring text, reset, actual recopy.
4. Graft stenosis and occlusion, KAG and conclusion actual clipboard.
5. Previously implanted stents with two segments; plural, then actual single-stent switch yields singular, copied KAG.
6. Unlocated CTO prohibits KAG copy, then middle-third localization correct, KAG and conclusion copy.
7. Acute occlusion primary thrombaspiration real ribbon and popup, actual generated aspiration text and clipboard.
8. Failed CTO recanalization no implant, precise PCI failed wire crossing and KAG conclusion, actual clipboard.
9. Provisional LAD/DV unaffected side excluded in pre-IVUS, correct generated text and clipboard.
10. Provisional LAD/DV diseased side retained in pre-OCT, generated text and clipboard.
11. True left-main bifurcation exception, unaffected LCx retained in pre-IVUS, generated text and clipboard.
12. Secondary KAG access actual form, left radial artery and occlusion reason, last introducer for PCI without snuffbox phrase, actual clipboard.
13. Broken bifurcation TAP side stent; repeat cell dilation exactly once, correct chronology before replacement with Guidezilla, actual clipboard.
14. Localized FFR significance, MRK pullback; separate values in PCI and epicrisis, actual clipboard.
15. Three overlapping RCA stents, both postdilatation balloons included with correct sites and pressure, actual clipboard.
16. Dissection chronology on subsequent implant, actual clipboard (R2 only).

## R2 result

**16/16 PASS**, actual Chromium, zero attempted HTTP(S) and page errors, actual copy equality. Confirmed R2 case 05 singular switch and case 08 failed-recanalization approved wording. Added case 16 actual separate dissection before subsequent implant. Exact artifacts: `qa-v2.cjs`, `results-r2.json`, `log-r2.txt`.

R3 exact SHA256 `6c6a623de29f3c93544e75e16b7d6782c311b387c03e571c617a6656355e1f47`, source `d68b3dfccf6f55dbd40e137046417d9214b54989`. R2→R3 narrowly changes canceled draft copy-record preservation. Independent targeted rerun underway on nine selected representative scenarios (01,03,07,09,12–16).

## Final R3 targeted result

**9/9 PASS** (01,03,07,09,12–16), actual Chromium, real Copy and paste equality, zero attempted HTTP(S) or page errors. Verified copied-state warning/Undo/RESET and representative clinical text branches after narrow canceled-draft change. No clinical regression found in tested scenarios. Full technique and exact delayed-copy cancellation race remain integrator and independent Astra responsibilities; no publication decision made. `qa-v2.cjs`, `results-r3.json`, `log-r3.txt`.

## Targeted LUCAS R3 independent retest (owner requested)

Exact R3 SHA256 again independently checked: `6c6a623de29f3c93544e75e16b7d6782c311b387c03e571c617a6656355e1f47`. Actual Chromium popup and label clicks: cardiac arrest event added via ribbon, LUCAS default OFF between mechanism and outcome. **8/8** actual mechanism × LUCAS × recovery combinations passed exact approved generated phrases and real Copy-button→Control+V equality. Exact LUCAS phrase: «Далее вмешательство продолжено на фоне работы аппарата для автоматического непрямого массажа сердца LUCAS.» Reanimation precedes phrase, recovery is appended only when selected. Both mechanisms preserve exact prior wording when OFF. Two separate events with independent ON/OFF flag and event chronology (separate arterial stents), toggle undo, deletion/undo restoration, removal without phantom LUCAS, reset, real recopy all passed. Zero page errors or attempted HTTP(S). Tests: `lucas-r3.cjs`, `lucas-r3.log`. No source changes and no production publication.
