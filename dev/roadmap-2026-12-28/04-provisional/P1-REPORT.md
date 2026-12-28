# Package 04 — Astra P1 statistics parity

Base `4012359512b8fb26f1c9d9bdd3cf531e26df8013`, scope only Astra's P1. No changes to the common/personal receiver code, clipboard enablement, learned preference, release, version, changelog, package 01 or integration.

## Reproduced before source edits
Rebuilt original candidate byte-for-byte, SHA-256 `0497f0b470c60c574c8b4897a30f694da28f7ac027278dcebbf4cac98b2691c8`. Real Chromium 131, synthetic local receiver: valid RCA stent, actual KAG conclusion Copy (rev 1), quick LCx→OM3 with empty size and learned K ON, Own Text in standalone KAG description then actual Copy (rev 2). Old payload incorrectly included `бифуркация`, location/technique, and `киссинг`. Complete stent and K, then hide selected OM3 and remove copied Own Text, actual KAG description Copy produces another revision with false second stent and invalid group. PCI button and native clipboard stayed blocked. Both reproduced in `repro.log`.

## Correction
Only production source change is `src/js/stent/move.js`. STCOUNT excludes linked pending quick implants using the same existing `quickPendingMember` predicate as document generation. STATC and STATF both use `statBifs`: existing nonquick groups unchanged; quick group requires an actual counted physical member, valid size and available route. Omit unfinished Quick K (including learned ON with blank diameters) from performed K statistics. Do not count implant-attached Guidezilla or post-stent physiology on pending quick members; independently recorded actions/events remain unchanged. Actual complete groups and ordinary valid stents are retained. The independent KAG Copy path is not blocked; both payload routes use the shared same statistics functions.

## Reproduce and test
`node dev/roadmap-2026-12-28/04-provisional/build-offline.cjs /absolute/path/candidate.html`.
Set KAG to candidate path, CHROMIUM to Chromium executable, NODE_PATH to Playwright dependencies. Run `node dev/roadmap-2026-12-28/04-provisional/stats-p1.cjs`. For original candidate only, `REPRO=1` asserts/reproduces the before state. Test modifies *temporary* HTML copies to use synthetic receiver and credentials, intercepts every HTTP route (non-QA aborted before transmission); no patient data, no actual receiver, no real authentication. The delivered HTML retains strict offline CSP.
- Common and personal receiver routes, each learned ON/OFF: exact second KAG revision excludes only unfinished group/member, independent KAG Own Text copy allowed, no note content in payload; native blocked PCI export leaves sentinel intact; completed group and original RCA counted; hidden selected branch excluded; restored route and complete group returned; actual PCI clipboard restored. Valid independent second bifurcation + ordinary RCA survive exclusion of affected LCx group. Pending implant-associated Guidezilla/post-stent physiology tags absent, complete ones retained.
- Source-only P1 fix; prior quick 8 exact golden snapshots and R5 learned + native/merged/fallback clipboard regression, representative 01 mixed 2/1→3/2. Full release regression unnecessary for this targeted P1.
- Candidate SHA-256 `0ffdcccb829e742b6fcc826ae2c40afb1e4da23d743fac0aeb0603c08de6fbef`, 2,206,095 bytes; Library `libfile_fa001c1e177881919eb3c5261cb04654`. Production KAG.html unchanged SHA-256 `06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b`.

Await independent Astra P1 recheck. No merge or publication.
