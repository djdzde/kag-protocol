# Item 12 — subdued implant card tint (isolated QA)

- Exact base: `e7126b3f32ea629a81ddb0fa56d6819870d08dcb`; built SHA-256 `4cc67103b5c9a1298726b835ea6c172202b836c11d255a2c7473e8ff410f51b2`, 2,423,327 bytes.
- Isolated candidate: SHA-256 `8b8141ea17f9d327f6ab0dd348a16d4c917f5bb9112e3809d45252678ec5d78d`, 2,424,055 bytes. No remote commit or publication; only `src/css/main.css` (13 added lines).
- Approved swatch #2: body 3.5%, header 13% `color-mix` with existing individual `--sc` or actual bifurcation `--focus-ink` palette; existing BAP/recanalization/failed and separate dual styles excluded. No new layout, animation, palette, diagram, number, or clinical logic. The ordinary inherited color has alpha .85, so its effective tint is slightly less intense.

## Exact browser evidence

All **9/9 individual groups passed**, no JavaScript errors. Eight complex simultaneous scenarios at 100/110/125/150% light and dark rendered 64 cards: 4 distinct bifurcation role/group colors, 2 individually colored ordinary implants, 1 BAP and 1 failed. Body/header computed mixes matched; existing sizes, geometric boxes, border/number colors, all visible input/label/button styling, SVG markup/overlap graph and six generated text outputs matched the baseline. Genuine wizard TAP, external implant addition, actual Copy button, invalid empty size red field and Undo were compared directly to baseline. The empty size field retained `ez req`, red border and pale red background. No change to existing dark-mode label contrast.

The first run's inherited final `http=[]` assertion incorrectly treated 54 intercepted startup attempts as outbound requests, so its process exited 1 despite all 9 groups passing. The helper registers `page.route(/^https?:/, x => x.abort())` before navigation; all attempts were intercepted and aborted. The test runner now reports the blocked attempts separately rather than failing on them. Original `result.json`/log and nine per-group JSONs preserve the exact observed result. Twelve actual card screenshots (light/dark 100%) were captured; four main/side images were visually inspected.

Reproduce: `BASE=<before.html> KAG=<candidate.html> QA_OUT=<directory> CHROMIUM=<Chromium executable> NODE_PATH=<Playwright node_modules> node dev/roadmap-2026-12-28/12-card-tint/tint-qa.cjs`. Use `MATCH='^(light-100|dark-150|actual-wizard-plus-copy-error-undo)$'` for the focused final-chain recheck.

## Sequential final candidate

Same CSS applied on verified item15 `4225a4f0a1d027d5597b7484341c1898c85d242b` (HTML SHA-256 `6c2a4e1a50dfd5a9e146a23067558b0d25eae8ba375082b9540e801b33179f5b`, 2,427,179 bytes). Combined product SHA-256 `410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005`, 2,427,980 bytes. On these exact final bytes, **3/3 additional focused groups passed**, complex light100/dark150 (16 cards), actual wizard TAP + overlapping ordinary implant + Copy + validation error + Undo all matched the exact post15 baseline for six clinical outputs, all geometry, diagrams, role colors and existing validation state. JS errors/HTTP attempts 0. No user-facing journal/help/clinical changes; no public release.
