# RPO-4 — two narrow source-eligibility P1 corrections

Internal preview; independent Astra acceptance is pending. Rejected RPO-4
`1079069a901e1151302e9bdb1a9390393ccf3408` (product
`471d7bf7159ebf7e2e703581c3fdcc39c7be3696`), accepted RPO-3
`1be34cf17548fe70ddc36610954db7839665dcb7`. Fixed product
`58015d74d39a53b97bdbf7582e4a49086fef9f95`.
Offline HTML SHA-256 `79ab0b3ba8e9d72982e4a208e1d27795eab59082d82baae4c8d5a457c58756c4`
(2,477,381 bytes); independently rebuilt from the exact product commit and
compared byte-for-byte.

## The two corrections

**P1-1 — no inferred proximal localization.** The legacy `sl0()` model maintains
an unmarked-card fallback `[0]`. This fallback is not a recorded balloon site.
For RPO dilation only, require at least one actual checked third or boundary,
and, if a transition is active, its actual branch and selected end. Check both
the current physical card and the earlier frozen/ordinary donor if applicable.
An ostial default alone does not establish a selected end. Applied wizard
defaults that actually mark locations remain eligible. The physical reference
still uses the existing real owner/route/site and never visual rank. The
existing stale-selection/Undo path stays intact. No change to ordinary
`sl0()` or legacy clinical text.

**P1-2 — do not consume a later negative BG.** At the emission of a structured
dilation packet, register a candidate for an artery only if that very artery's
negative bougienage has already been actually emitted. The same actual wire,
native route, site, and before-implant safeguards remain. A future BG or BG
in another artery cannot establish an earlier application as an observation
source. A shared physical BK can be relevant to each artery independently:
only arteries with an actual preceding negative BG are eligible. No legacy
procedure is reordered, no additional BG, wire, flow, or TIMI is generated.
The independently accepted RPO-3 standalone TA-before-later-BG rule is
unchanged; the earlier-BG gate is specific to the RPO-4 dilation source.
The pending message now specifies both actual chronology constraints.

## Actual reproductions and mirrors

- Exact rejected P1-1 OВ cutting БАП and ПКА two-BK mirrors: the last actual middle-third selection is removed, all segment flags are clear and `sl()` still reports the historical `[0]`. The rejected preview falsely added «На ангиограмме ОВ в дистальной трети стенозирована до 83%.» (and its RCA equivalent). The fixed preview remains identical to the empty-RPO legacy output, no 83% and no eligible source. Explicit П remains eligible; clearing returns pending state, Undo restores the previous exact source and text, explicit reselection is required after a clear/restore without Undo.
- Exact rejected P1-2 TAP ПМЖВ–ДВ and ОВ–ВТК mirrors: an actual independent distal side stent precedes the later bifurcation. Existing text places preparation before the main artery's negative BG. The rejected preview added «На ангиограмме ПМЖВ в дистальной трети стенозирована до 77%.» (and its LCx equivalent) immediately after the earlier preparation, before the independent side implant and main BG. Fixed all six outputs exactly equal to those before selecting the unresolved source (including the old real procedural order), no 77%, no eligible source.
- One shared preparation with earlier negative BG in the side only: the side artery's actual observed finding «На ангиограмме ДВ в средней трети стенозирована до 71%.» is included after its BK; the main artery's RPO stays pending, not rendered before its later negative BG. In the actual both-BG-before-preparation control, both independent findings render once, and clearing/Undo of either observation retains the other. Clinical Copy/Cut is protected throughout.
- The actual saved bifurcation member also rejects an all-unselected location while the legacy model retains its fallback; a real selected proximal location remains eligible.

## Verification

Exact Chromium 131.0.6778.0: **4/4 expected rejected reproductions**, **7/7 targeted corrected cases**, **23/23 retained RPO-4 targeted groups**, 7/7 RPO-3 P1 mirrors, 23/23 previous RPO-3 groups, 30/30 earlier groups. All candidate suites completed on the same 2,477,381-byte HTML. **150/150 exact historical fields without RPO** and **24/24 whole-field grouping controls** matched their original independent baselines. Directly comparing the four old rejected reproductions to the corrected original/pending state confirms **36/36 additional original full-field values** identical (including both pre-removal controls). All counted browser suites had zero JS errors and zero HTTP requests. Native clipboard / Cut and independent KAG/conclusion were tested, including previously accepted comparison-window safeguards. The old source-qa stage-specific test retains the independent zero guard; the two prior 16C tests use unchanged functional assertions with irrelevant earlier artifact SHA checks skipped in the copied loader chain. The new tests, retained matrices, rejected evidence, and exact loader changes are included in the QA archive. All 58 non-RPO-4 refs remain unchanged.

From repository root, actual offline Chromium:

    node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo4 /tmp/KAG-RPO-4-P1.html
    export KAG=/tmp/KAG-RPO-4-P1.html CHROMIUM=/path/to/chromium QA_TIMEOUT_MS=45000
    QA_OUT=/tmp/rpo4-p1 node dev/roadmap-2027-01-01/rpo/dilation-p1-qa.cjs
    QA_OUT=/tmp/rpo4-retained node dev/roadmap-2027-01-01/rpo/dilation-qa.cjs
    RPO_STAGE=4 QA_OUT=/tmp/rpo4-source node dev/roadmap-2027-01-01/rpo/source-qa.cjs

The RPO-4 P1 recheck is strictly limited to these source predicates. The
prior ordinary broken-donor wording defect in RPO-4-DEFERRED-BROKEN-DONOR.md
and owner-reported anomaly completeness defect remain separately deferred.
No broader `sl0()` correction, morphology, coverage, RPO-5+, help,
integration, production artifact, backups, or release changes. Owner
Windows/iOS and full integration matrices remain outside this stage.
