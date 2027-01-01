# RPO-3 — narrowly scoped P1 recheck

Internal preview; independent acceptance pending. Rejected parent
`493faa3ddb0ce407a1bdd0a177c3387e7b4af76e`, accepted previous stage
`f833d58846601e9f6c8081685d42008920e69f7a`.
Fixed product commit `5c753d040f6edb4e8ae0ddceed18b7a7f459b549`.
Offline HTML SHA-256 `745267ad5fad7be9f9ea9c48c40530fb925ef4ef7332929cc7fac99c91686b60`
(2,465,270 bytes). Rebuilt independently from the exact GitHub product commit
and compared byte for byte. It does not replace the production HTML.

## Fixes and actual evidence

1. **Effective site of primary TA in a previously implanted stent.**
   The hidden "от устья" selector stays set in the rejected reproduction;
   it must not report proximal aspiration when the previously implanted stent
   covers the middle third. Use the same physical site for the primary TA
   source reference, chooser, and its active failed-BG preview sentence.
   No RPO finding means legacy generated text is unchanged. Before entering
   findings, an explicitly chosen TIMI I source is already bound to the
   actual site, not to the hidden native selector.
   - ПМЖВ, failed BG, primary TA TIMI II, observed 83% in Д:
     «Выполнена мануальная тромбаспирация из средней трети ПМЖВ, получено
     большое количество тромботических масс. На ангиограмме антеградный
     кровоток TIMI II. ПМЖВ в дистальной трети стенозирована до 83%.»
   - The ОВ mirror at TIMI II and manual selection at TIMI I both use С.
2. **Measured grade belongs to the actual site of that TA.**
   Track the effective primary TA site from initial aspiration selection,
   even before an RPO draft exists. Changing the site replaces the
   occurrence identity and leaves the old grade ineligible for RPO. Clicking
   the actual grade control again explicitly confirms it; clearing it leaves
   RPO pending. The already-recorded legacy control text is otherwise
   unchanged. A change of amount at the same site preserves provenance.
   - ПКА/ОВ, P→C, still carrying TIMI II, new draft Д 81%: the finding is not
     rendered and the preview asks to reconfirm TIMI for the current site.
     On clicking II, the same actual TA gets the observation exactly once.
   - Undo restores the previous site's source and its grade state. An
     identical grade reconfirmation can itself be undone, even with no
     RPO draft yet. P→C→P without Undo does not silently rebind an old
     observation: reconfirm TIMI and reselect the actual new occurrence.
   - Clinical native Copy/Cut stay blocked while meaningful RPO is present,
     pending or applied. КАГ can be copied independently; clearing the
     observation restores the exact former output.

## Verification

The exact rejected HTML reproduced all five selected counterexamples;
the addressed candidate passed all seven tests through Chromium with real
primary TA, grade, occlusion selector, RPO chooser and Undo controls.
Expected assertions on the rejected build are evidence, not candidate
failures. Synthetic fixture preparation uses the normal application and
network requests are intercepted. Browser: Chromium 131.0.6778.0.

Chromium regressions: **23/23 prior RPO-3** and **30/30 earlier groups**
(12 RPO-2 P1, 9 applicable BG, 4 earlier P1, 3 editor/clipboard/Undo, 2
16C chronology). **150/150 exact no-RPO outputs** across 25 cases and six
fields. Zero JS errors and zero HTTP requests in these counted suites.
Source/UI controls were exercised on the built HTML, not on source-only
mocks. Superseded RPO-2 expectations that TA and microcatheter would not
render are not part of the RPO-3 matrix; their active replacements were
tested in source-qa.cjs.

The cloud process restarted during an earlier, superseded run. Only
completed reruns on the exact candidate bytes count. No Windows/iOS owner
run or full integration matrix. No RPO-4, BAP, broader old-stent КАГ rewrite,
integration, production, version or release changes.

    node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo3 /tmp/KAG-RPO-3-P1.html
    KAG=/tmp/KAG-RPO-3-P1.html CHROMIUM=/path/to/chromium QA_OUT=/tmp/rpo3-p1-qa \
      QA_TIMEOUT_MS=45000 node dev/roadmap-2027-01-01/rpo/source-p1-qa.cjs

Run the rejected reproduction with its exact HTML and
`MATCH='^P1-1-in-stent|^P1-2-primary-grade-after'`; it is expected to fail all
five named assertions. Other regression commands are described in RPO-3.md.
