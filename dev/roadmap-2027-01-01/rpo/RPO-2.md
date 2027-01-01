# RPO-2 · successful bougienage, percentages and wording

**Internal preview only; not accepted for clinical use or publication.** Independent Astra check pending. Parent `2074512d6e261f789ee492a5f46e93c088f704a5` (RPO-1 accepted); exact parent offline HTML 2,447,510 bytes, SHA-256 `8e6a00a37485a8e7298314a8a1f90ab3dfafd75dca5aecf17fdfa43d5108510b`. Exact wrapped candidate HTML 2,452,739 bytes, SHA-256 `402fe4edfc5352f3c3f2fe56dfc5ba10d141237be166237223e6dcd277302f8e`.

## Changes and invariants

- RPO percentages and confirmed connections are rendered only by the actual successful native BG stage through shared `bgTxt`. Physical artery/route validation and existing `BGM`, `claimImplicitPrimary`, `coveredACSKeys` and ordering stay in place. No additional event, guidewire, implant, TA, TIMI or presumed stenosis is generated.
- The pure formatter groups observations in anatomical order. One BG percentage is one measurement even if mirrored in two thirds; an independently measured distal percentage counts separately. E.g. «На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%.», «…с участками стеноза до 75-90%.» and «…в дистальной трети – до 60%.». Existing range punctuation and branch naming are preserved. An existing explicit BG range such as 85–93 is mirrored and rendered using the same single observation; the RPO segment input, dimensions and draft schema are unchanged.
- Under TTG 4, keep the current thrombus clause followed by observed distal segments; no hidden 90. A missing origin is not inferred when distal percentages are shown. A zero or unusable percentage is not interpreted as stenosis; if other data are rendered, the preview is marked partial. A draft attached to an obsolete site or unsupported route is not rendered.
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
