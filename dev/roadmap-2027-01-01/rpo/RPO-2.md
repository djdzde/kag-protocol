# RPO-2 · successful bougienage, percentages and wording

**Internal preview only; not accepted for clinical use or publication.** Independent Astra check pending. Parent `2074512d6e261f789ee492a5f46e93c088f704a5` (RPO-1 accepted); exact parent offline HTML 2,447,510 bytes, SHA-256 `8e6a00a37485a8e7298314a8a1f90ab3dfafd75dca5aecf17fdfa43d5108510b`. Exact wrapped current candidate HTML 2,452,847 bytes, SHA-256 `b1aabc62e8d1421b0f3307c911b1677652ef11a1d5a2ee2f0c876173106654e6`.

## Changes and invariants

- RPO percentages and confirmed connections are rendered only by the actual successful native BG stage through shared `bgTxt`. Physical artery/route validation and existing `BGM`, `claimImplicitPrimary`, `coveredACSKeys` and ordering stay in place. No additional event, guidewire, implant, TA, TIMI or presumed stenosis is generated.
- The pure formatter groups observations in anatomical order. One BG percentage is one measurement even if mirrored in two thirds; an independently measured distal percentage counts separately. E.g. «На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%.», «…с участками стеноза до 75-90%.» and «…в дистальной трети – до 60%.». Existing range punctuation and branch naming are preserved. An existing explicit BG range such as 85–93 is mirrored and rendered using the same single observation; the RPO segment input, dimensions and draft schema are unchanged.
- Under TTG 4, keep the existing thrombus sentence byte-identical and append the observed distal stenoses starting with the segment, without repeating «На ангиограмме». For example: «… (TTG 4). В средней трети ПКА стенозирована до 85%.» or «… (TTG 4). В средней и дистальной трети ПМЖВ на протяжении стенозирована с участками стеноза до 64-71%.» No hidden 90. A missing origin is not inferred when distal percentages are shown. A zero or unusable percentage is not interpreted as stenosis; if other data are rendered, the preview is marked partial. A draft attached to an obsolete site or unsupported route is not rendered.
- Negative BG, stenosis targeting/coverage, all morphologic and old-stent wording, diagnostic/KAG state, and non-BG sources are unchanged. No RPO-3+. Existing export protection is retained for Copy/Cut and combined preview; separate diagnostic export works if otherwise eligible. The visible notice identifies the limited preview without writing a warning into clinical text. No receiver, telemetry payload, public HTML, version, help, changelog, main, integration or backup edits.

## Reproduction

From the repository root, with Node and Playwright installed and a standalone Chromium executable:

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo2 /tmp/KAG-RPO-2.html
export CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-2.html
QA_OUT=/tmp/rpo2-bg node dev/roadmap-2027-01-01/rpo/bg-qa.cjs
node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs
RPO_STAGE=2 QA_OUT=/tmp/rpo2-ui node dev/roadmap-2027-01-01/rpo/draft-qa.cjs
QA_OUT=/tmp/rpo2-p1 node dev/roadmap-2027-01-01/rpo/p1-qa.cjs
```

Only the two original 16C P1D cases are targeted; use `MATCH='^Astra-'` with `16c-bif-post-chronology/primary-bg-qa.cjs` and its saved historical 11B/16A/16B artifacts. Full 116/480 and all 16C matrix combinations are deferred to integration. Test cases are synthetic files and actual Chromium UI; native Windows/iOS interactions were not exercised. The offline wrapper denies connect/form, and the fixture aborts any HTTP(S) request.

## Broad targeted verification before the final TTG 4 wording adjustment

- On `424f57e2e42b69faed5b16ef8748de2599006328`, SHA-256 `402fe4edfc5352f3c3f2fe56dfc5ba10d141237be166237223e6dcd277302f8e`: **29/29 new Chromium groups**: 13 grammar/source/guard cases plus 16 native artery/chronology cases. Covers actual marked stems and numbered branches, positive and TTG 4, explicit ranges, empty/zero/unusable values, unchanged negative BG, draft anomaly conflict/Undo, isolated and protected BG, TA ordering, and two different observations within one basin.
- **150/150 byte-for-byte unchanged values** (25 cases × all six outputs without a populated RPO); real native clipboard also checked.
- **20/20** previous RPO disclosure/geometry, copy and history groups, including the 200 ms open/close motion and native/manual comparison paths. **4/4** focused P1 groups (both original P1s, end-D/terminal, clearing/switching BG). **2/2** original 16C P1D actual wizard/native clipboard scenarios.
- Zero JavaScript errors or HTTP requests in these verified sessions. Repository rebuilt independently from the remote commit; published artifact was checked against a byte-identical Library roundtrip. Public release remains `v4.39`, all protection refs are unchanged.
- The standalone BG test fixture now keeps PCI active when it removes its temporary LAD implant. Earlier removal before creating the RCA implant closed the form, so the first driver could not fill it. Corrected real independent-route scenario passed on the same product SHA. The early priority range-click attempt exceeded the 7.5-second Playwright action budget; the Chromium Playwright run with the normal 45-second test budget and the main shard both passed with no product change.

## Final TTG 4 wording check

The final wording commit changes only the continuation of an already-rendered positive TTG 4 observation, not its first sentence, stage identity, guard or existing numeric model. The same renderer with continuation disabled keeps the previous positive BG wording. The named TTG 4 browser cases compare all six outputs against the same case before filling RPO, including the byte-exact old TTG 4 clause, the single PKA and linked LAD continuations, disappearance of the duplicate lead-in, and absence of a hidden 90%. The final QA archive separates the pre-adjustment broad regression evidence from the exact-hash targeted retests and full no-RPO text parity.
