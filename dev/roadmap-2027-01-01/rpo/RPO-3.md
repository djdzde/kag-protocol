# RPO-3 · thrombaspiration and microcatheter observation sources

Internal preview, independent Astra acceptance pending. Exact accepted parent
f833d58846601e9f6c8081685d42008920e69f7a, offline SHA-256
0e36a3e88505cf78a36867bdcd7b12c53d03b049b9eab9331dc0cd7a37c4fed7.
Candidate offline SHA-256
5320684c644ce901f4e82b3d6c1de619c5172f57eb5387366875510ca2b65f35
(2,463,043 bytes). The wrapped offline build does not replace KAG.html.

## Scope and guard

- The existing renderer supplies factual wire, BG and TA slots. RPO attaches a measured text clause to that slot, not to an arbitrary ribbon ordinal, a search of the finished protocol, a fabricated procedure or the final TIMI. No treatment order is rewritten. Covered actual stages retain their existing primary-event ownership, including protected bifurcation branches and genuinely repeated TA.
- After selecting «После ТА», an actual unique compatible aspiration with stated TIMI II or III is automatically resolved. Multiple source candidates require explicit choice. TIMI I requires explicit selection of that actual TA and confirmation through that choice; blank and TIMI 0 cannot establish visualized results by themselves. Flow or amount described outside that event are not borrowed. Entered origin percentages are separate from the historical hidden BG default.
- Selection IDs combine the actual TA occurrence with its physical artery and site. A primary-TA occurrence has a separate case-local epoch. Deletion or an incompatible site/order leaves observations pending; creating a similar TA does not reassign the draft. An inherited TIMI field of a recreated or retargeted TA is not consumed by RPO before the clinician reconfirms it. Existing TA/TIMI wording otherwise stays unchanged. Undo preserves the exact draft, binding and confirmation history.
- The compact «Микрокатетер» mode attaches only to an actual wire pass, the actual failed BG (default), or a specific actual TA. Its position after TA does not assert that procedure restored flow; actual TIMI 0 can precede this independent observation. No new control angiogram, wire, event, spontaneous successful recanalization, collateral statement, or TIMI is generated. Only distal segment data can enter its text; occluded segments and the boundary remain disabled.
- A legacy standalone TA deliberately placed before the implant can actually be described before the implicit BG of that implant. When selected, the observed RPO text follows that TA, before the later BG, without saying TA followed failed BG or attributing its observed TIMI to BG. A primary TA's sequence remains BG → TA → RPO. If failed BG was not actually emitted, or TA was after implantation in that artery, no RPO stenosis is rendered. The candidate must belong to the same actual native route, not merely the same coronary basin.
- RPO clinical Copy/Cut/combined remain blocked when meaningful findings exist, including under an unresolved source or stale grade. Source selection alone does not block. KAG and its copy guard do not absorb any RPO finding. «После дилатации» stays pending; no BAP/balloon bindings, morphology, lesion coverage, old-stent KAG tweak, new help/release notes, production or other-stage changes.

## Reproduce

From repository root, Node, Playwright and actual Chromium:

    node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo3 /tmp/KAG-RPO-3.html
    export KAG=/tmp/KAG-RPO-3.html CHROMIUM=/path/to/chromium QA_TIMEOUT_MS=45000
    QA_OUT=/tmp/rpo3-new node dev/roadmap-2027-01-01/rpo/source-qa.cjs
    node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs
    QA_OUT=/tmp/rpo3-previous-p1 node dev/roadmap-2027-01-01/rpo/bg-p1-qa.cjs
    QA_OUT=/tmp/rpo3-previous-ui RPO_STAGE=3 node dev/roadmap-2027-01-01/rpo/draft-qa.cjs

The QA runner accepts MATCH to shard by test name. The sample cases and screenshots
are synthetic. The wrapper denies connect/form, and the fixture aborts HTTP(S).
Native copy and cut use Chromium's actual keyboard clipboard. Actual Windows/iOS
owner use and full integration (116/480 and all 16C matrices) remain unverified
at this stage.
