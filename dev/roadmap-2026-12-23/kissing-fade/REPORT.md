# Saved ordinary bifurcation Kissing motion (owner-approved preview)

Base: `97a0aae1bf171bd51473b8b7200bfb1848f3a115`. Scope only `src/js/ui/disclosure.js`. Main and separate intermediate Kissing reveal/collapse in saved cards, 300ms shared WAAPI clock; row/label opacity and a soft bottom mask, with simultaneous geometry and neutral "не выполнялся" crossfade. Existing DOM/model/validation are updated synchronously; departing rows use an inert, aria-hidden closed shadow visual overlay outside main, never serialized into HISTORY, inaccessible to generator selectors and not editable. Overlay positions follow card while scrolling/header geometry moves, removed when motion finishes or is settled. No new controls or clinical wording. Other disclosure durations unchanged.

## Chromium 131 actual UI
`qa.cjs` uses real saved card pointer controls on the candidate and compares all six generated strings, all field values and warnings to previous offline candidate at the same state. Baseline toggle is deterministic DOM click; candidate is trusted pointer. Browser WAAPI midpoint is paused only for evidence screenshot (not mock/composited); accompanying JSON includes actual frame heights, ghost opacity/mask sizes, live opacity, card/header/POT coordinates. Actual clipboard equals generated PCI output after re-opening.

| Case | Zoom | Actual card height px | Result |
|---|---:|---|---|
| LM DK-crush intermediate add | 125% | 313.75 → 463.58 | PASS |
| LM DK-crush intermediate remove | 125% | 463.58 → 313.75 | PASS |
| LM DK-crush main off/on | 125% | 313.75 ↔ 286.25 | PASS |
| LM TAP main off/on | 150% | 375.50 ↔ 342.50 | PASS |

All six traces contain real intermediate opacity and height samples; e.g. intermediate collapse ghosts 1 → 0.619 → 0.192 → 0.014; opening live opacity 0.148 → 0.427 → 0.636. No card top jump during fading, no residual ghosts, HISTORY contains no visual overlay. Rapid immediate off/on ends checked, no stale overlay; reduced-motion has no 300ms animation; Undo restores K and RESET removes the case; actual clipboard verified for both techniques. No JS errors. The evidence includes six actual midpoint PNGs and JSON traces in `evidence/`.

`offline-smoke.cjs`: strict offline CSP `connect-src 'none'; form-action 'none'` launch/reload, each 6 expected blocked connections, zero HTTP requests, zero JS errors.

Artifact: `test-builds/KAG_v4.38_kissing_fade_offline.html`, SHA256 `0914aa8a6f14cb9a7fd18a52bf62e846957a81a891199701201d4ffe622399d6`. Production `KAG.html` SHA256 unchanged: `aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f`. No release, receiver, journal, dual-bifurcation or 9A changes. Scope is focused, not integrated/full suite; independent Astra audit pending. Rapid reversal validated for settled state/cleanup; frame-by-frame exact matching of reversed intermediate ghost shapes is not claimed. No physical Windows browser or medical data used.
