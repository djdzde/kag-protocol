# Cycle I correction 09 — readable pressure ranges

Exact parent: `1ffa8f688eb2ed1098ee3ad3e0123f3c1c6d3604` (02 and 05). Roadmap: main `5e566766baaed380b36ef254929120ac1ca5f968`. Owner authorized via `=выполнить=`; Astra 6.3 pre-implementation GO `1950ddef-2c30-5be3-b480-77bc42a249ad`. Approved actual runtime comparison: `libfile_6a32dd1463488191b204b6a64a8a9ebc` and `libfile_81190747aadc8191a2573b5fb4307d8c`.

## Reproduction and correction

On synthetic real Chromium cards from the exact parent, `16–18` and `18–20` did not fit beside `атм` in 62 px predilatation and implantation fields; the narrow saved-bifurcation breakpoint reduced some of them to 53 px. At 1366×768 / 150%, e.g. ordinary predilatation had 36 rendered px available for 57 px of text; narrow saved predilatation had 24 px available for 55.5 px. POT also exceeded the right edge in the parent narrow comparison.

- CSS only: 86 CSS px minimum for inset pressure capsules, preserving existing 88–90 px fields and widths unrelated to pressure. Ordinary group padding is slightly reduced (10→7 px), with established wrapping and gutters remaining. Font, field height, diagram, labels, focus, defaults, pressure parser and history, templates, clinical output and stats are unchanged.
- Saved bifurcation keeps the three-column stage grid when it fits. On narrower cards, POT moves as one group, not as individual controls. Query the outer card for placement to avoid intrinsic sizing against a temporarily unresolved inner grid width (which added blank phantom rows in exploratory drafts). Final geometry has no extra space after the last stage across the matrix.
- Wizard step 3 and BAP kissing with external units already have enough text width; earlier wizard implantation explicitly retains its visible «Давление, атм» label. They were not enlarged.

## Reproduction/verification

```sh
node dev/roadmap-2026-12-28/02-templates/build-offline.cjs /absolute/candidate.html
# Build the exact parent in a separate checkout with the same builder, to /absolute/base.html.
BASE=/absolute/base.html KAG=/absolute/candidate.html QA_OUT=/absolute/evidence \
  node dev/roadmap-2026-12-28/cycle1-repairs/pressure-layout.cjs
# Use ONLY=implant for separate wizard implantation pressure check.
```

Set `NODE_PATH` for Playwright and optionally `CHROMIUM`. Matrix: 1920×1080/1366×768 × 100/110/125/150% app zoom × light/dark. Measure exact glyph fit/pressure unit adjacency, same font and size, field/group boundaries and preserved SVG/diameter controls. Actual before/after Chromium crops and machine-readable geometry provided. Ordinary includes two pre and two post balloons and implantation; bifurcation includes actual Save, second predilatation, intermediate/final K, POT and broken stent repeat; standalone BAP and kissing are included. User-entry widgets are actual app controls with synthetic fixture setup. No real subjects or receivers. Offline CSP `connect-src 'none'; form-action 'none'`, no HTTP requests.

Candidate `KAG_4.40_C1_09_pressure_test_final.html`; 2,252,184 bytes; SHA-256 `d782459d91cc1d9bc2a0865498fa5cff177ffcc670b6dfc705805eff929f64b2`; Library `libfile_c01cef171eac8191994f6eabad8953b1`. Rebuild byte-identical; production HTML SHA-256 remains `06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b`. Branch-only; no main/integration/version/changelog/release or anomaly changes.

## Results

- Final candidate: **96/96** ordinary/extra, wizard-step-3, saved-bifurcation, repeat, BAP and BAP-kissing configurations (368 field instances); **16/16** additional simple RCA comparisons and **16/16** unchanged wizard implantation layouts. Both ranges and units fit, with the original fonts/heights, nonpressure widths and SVG dimensions. No new horizontal overflow or overlapping groups. At 1366/150, the available rendered width grows from 36 to 72 px (ordinary) and from 24 to 73.5 px (saved bifurcation); the required text widths are 57 and 55.5 px respectively. At 1366/125, simple RCA keeps the first-row predilatation/implantation and second-row postdilatation from the approved example. At 1920/125, the wide bifurcation card has exactly the baseline height.
- All six generated outputs byte-identical to parent in four synthetic cases (simple RCA, complex ordinary with extra balloons, saved Culotte with two kissing phases and POT, standalone kissing/BAP); actual native PCI clipboard equals the generated text and matches parent. Range entry normalizes exactly as before. No page errors or external HTTP.
- Exact candidate 05: serial `3528` retains draft guard until Tab and copies exact final text; wizard's second preparation source updates only on commit. Exact candidate 02: actual placement/drag, punctuation, six plain-text output copies, regeneration, cancel, Cut/Undo/reset remain intact. Exact candidate 07: 12 access snapshots match parent in all six texts, actual clipboard and both statistics functions. Exact candidate 08: real modal lifecycle passes, and at 1366/125 dark with reduced motion all three eligible modals show the original 1.5 px blur. Unsupported-filter safe dim passes. The unmodified lifecycle runner assumed blur at all times and encountered the existing slow-frame fallback on this cloud host. The evidence-only harness adapter asserts plain dim only when the actual fallback class is set. Modal product code and original tests were not changed.
- Evidence pack (before/after Chromium crops, JSON geometry, logs, test and CSS diff): Library `libfile_205abf8d0e1881918e88f263cbe4774a` (3,948,470 bytes, SHA-256 `cb69546387d2f24f6028b5fad98d5f6b7a485bf4bf8b3c1d318bb97c0e20dd92`).

## Limits

Independent Astra acceptance is pending. This is Chromium on cloud Linux with app zoom, not physical Windows DPI acceptance. Nonpressure field widths were intentionally unchanged; the pre-existing display truncation of second-predilatation **diameter** `2,25` at 1366/150 is visible in both the before/after saved crop and is separate from this pressure correction.
