# Cycle I correction 05 — use committed Kissing sources

Scope: owner-authorized correction, exact accepted base `26b844ceeac39b1331f87e268c355705f725c994`; Astra 6.3 preliminary GO `1950ddef-2c30-5be3-b480-77bc42a249ad`. No Own Text, field width, anomaly, production, version, changelog, or release changes. Independent acceptance remains pending.

## Reproduced and corrected

Real Chromium on the exact accepted offline base: learned K ON, quick Provisional, blank main implant. During `3528`, `352` was interpreted as 3,0 and unlocked affected Copy; `3528` stuck at 3,0 with stale warning, including after Tab. See `repro.log` (base SHA-256 `268a5f3e3781bf8673131a11a3dfce86624f8a47b56c49023cea0e2596962305`).

- Remember a source's committed value on focus; keep actual user typing in the field but out of the clinical model, structured preparation, statistics and Undo snapshots until normal focusout. One normalized transaction on Tab or mouse exit; no debounce or timer. Valid already-committed programmatic initial/staged values still work. Both preparation fields in the saved card and wizard follow the same boundary.
- Live-model and serialized-model paths use the same value. Ordinary propagation and pressure preference sampling never capture an intermediate source. The draft guard prevents affected PCI Copy and learned Quick K confirmation, without blocking standalone KAG. No first-time warning: `3528` becomes `3,5 × 28`, suggestion `3,5`, when the user leaves the field.
- Previous committed source is retained during a re-edit; a real source change after leaving the field still warns. User value/intentional blank, independent intermediate/final pairs, fallback/ambiguity, adopted anatomy, K OFF, and 12/12 defaults remain existing behavior.

## Reproduction

`node dev/roadmap-2026-12-28/05-kissing/build-offline.cjs /absolute/candidate.html`. Set `KAG`, `QA_OUT`, `NODE_PATH` (Playwright), optionally `CHROMIUM`. Run `node dev/roadmap-2026-12-28/cycle1-repairs/kissing-commit.cjs`; on exact base run it with `REPRO=1`. Existing targeted regression scripts are in `../05-kissing`. The app and all tests use synthetic cases; the offline candidate forbids network connections/forms; receiver verifications use intercepted synthetic routes only.

Candidate `KAG_4.40_C1_05_kissing_commit_test.html`, 2,245,311 bytes, SHA-256 `d105184da4ff514de8312a157ddecc89c5a8d03f20e950a6f85fac3f46835cb9`, Library `libfile_cd8364fee6d481919e9c13f3900700c9`. Rebuild byte-identical; JavaScript syntax and diff whitespace pass. Production `KAG.html` SHA-256 remains `06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b`.

## Acceptance evidence at handoff

- **10/10** new real Chromium checks on the exact candidate (serial 3528/3028/27518, Tab/click, native formatted paste, re-edit/stale/Undo/clear/manual, learned OFF, both preparation fields in wizard and saved card). Each initial keystroke verifies the generated output, implant count and state/history have not changed, no learned vote, affected Copy disabled and independent KAG Copy enabled. After commit, the actual clipboard matches the generated text, and the first suggestion has no stale flag.
- **5/5** existing 05 lifecycle cases on exact candidate: inversion/Cancel/Undo, broken/blank/replacement identity, prior already implanted with unknown size, two independent groups/reordering.
- See `draft-3528.png` and `committed-3528.png`: before leaving field no main BK; after leaving field 3,5 with 12/12 and no amber.
- Full 116 golden and auxiliary learned/native-fallback/receiver reruns are not claimed complete in this report. They continue as a background verification; repeat or confirm results at the combined correction gate. Independent Astra review, integrated pending 02/09 changes, and actual Windows device acceptance remain separate gates.
