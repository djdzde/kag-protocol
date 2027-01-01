# RPO-0 · frozen baseline, no product changes
- Repository source: 540e772565186861d1f91c392f99ee657859aba1. This stage adds only development artifacts.
- Independently built the offline baseline. SHA-256: 410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005 (2 427 980 bytes).
- Real file:// Chromium 131: 25 synthetic configurations of the existing generator; 150 six-field string snapshots; one native Copy roundtrip; no JavaScript errors or HTTP requests. All HTTP(S) blocked in the fixture and connect/form blocked in the offline HTML.
- baseline-golden.json: actual outputs o1–o6 in their current default mode. futureOnly is a proposed Stage 2+ design expectation, NOT output of the baseline. For indistinguishable future choices (e.g. which of two balloons anchors RPO), the two current outputs are deliberately identical: no browser-only invented label.
- Included true two-balloon predilation, BAP, acute/CTO comparison, stent crossover, TA 0/I/II/III, BG positive, negative, TTG4, no BG, and attempts without implant. In particular, do not infer flow from a string describing only legacy treatment defaults.
- Known baseline diagnostic defect reproduced: for acute proximal LAD occlusion and a known previous middle LAD stent not actually evaluated, KAG currently inserts “установленный ранее стент без признаков рестеноза и тромбоза”; CTO control is neutral; explicit acute stenosis/restenosis remains factual. Later authorised RPO-5 should make only the unevaluated presentation neutral (keeping explicit positives); deliberate future exception to byte parity. Not fixed in RPO-0 or RPO-1.

From this directory's repository root:
  node dev/roadmap-2027-01-01/rpo/build-offline.cjs baseline /tmp/KAG-RPO-0.html
  CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-0.html node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs

Playwright must be resolvable by Node. FREEZE=1 is only for re-generating the synthetic baseline against the verified exact hash. With no FREEZE the harness compares to the existing fixture strings.
