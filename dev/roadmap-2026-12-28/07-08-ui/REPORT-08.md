# 08 — soft backdrop on three large modal shells

Candidate derived from exact 07 tree, against accepted 4.40 integration base c33a7511992a43732007bb30b74bcfbdf211a25e. Clinical source untouched in 08. Isolated 07 first commit object aef4430cf2757409c48e216681ff488a485afa56.

## Implementation
- Shared non-interactive, aria-hidden decorative layer; 1.5px backdrop blur with rgba(0,0,0,.30). 200ms ease-out opacity from current painted value. Closing original modal is immediate; independent fade never intercepts input. Rapid reopen cancels/reverses existing layer. Original modal/card and data/focus lifecycle unchanged.
- Only actual wizard #bfch, visible personalization #pzmod, and #clw in How mode (#clb.how); ordinary changelog unchanged, no new blur on small popovers, template/manual dialogs, event/IVUS/OCT windows, catalog picker or guide-tour demo.
- Single layer placed below lowest active shell; nested stent catalog editor keeps original event handling without adding a second blur/dim. Journal mode transition restores original background immediately.
- Reduced motion immediate; CSS support fallback plain dim; slow performance sampler limited to three opening frames, disables blur for that page after two late frames, no perpetual work. Existing Disclosure.settle also clears pending fade on Undo/reset.
- HTML built offline with connect-src none / form-action none, test title; production version/journal/release unchanged.

## Tested actual Chromium
- 51 modal visual checks: three shells × 17 viewport/scale/theme combinations. 1920×1080 and 1366×768 × 100/110/125/150% × light/dark, plus 1000×768 dark 150%. Exact persisted scale loaded and checked against both window.ZM and visible scale label. Computed blur, alpha, modal and backdrop geometry, pointer inertness and single-layer ownership tested; screenshots reviewed.
- Actual X/Escape/backdrop/Save/Apply, Undo/RESET, focus/input native, rapid reopen reuse, journal→How and reverse, small KAG/template menus; nested wizard model editor; no residual layer. Instrumented Web Animations records 200ms fade-in/fade-out.
- 60 synthetic long model names in real picker at 1366×768/150%; all 60 present in scrollable list, bounds contained, real catalog edit opens nested model editor with single backdrop. Guide-tour opening and closure no additional dim. 6× CPU throttle close/reopen remained responsive; static blur still supported and no artificial fallback triggered; explicit unsupported CSS simulation verified simple dim. Reduced-motion close immediate.
- 07: 12 exact baseline snapshots (all six generated outputs, native copy/clipboard, STATC/STATF and access state); 17 exact persisted scale visual checks with validation, duplicates, edit/remove Undo/reset.
- 02: all six result-field template placement/native copy, management, independent instances, keyboard/drag, reload, reset PASS.
- 05: direct real preTarget max, independent K stages and Tab; Provisional fallback and OFF; source stale/manual clear/Undo; learned K two pulses and guarded clear; Crush/DK requirements; ambiguity and physical identity PASS.
- 04: all common/personal learned ON/OFF draft/complete/unavailable/restored cases; independent valid stent/group retained, independent KAG copy, actual PCI native clipboard and structured payload PASS. Only routed synthetic receiver (no live endpoints).
- 06: 85% chronology exact parity, both common/personal native clipboard diameter-only and no copied/request content; manual lock preserved on base/candidate with existing manual-review Keep action (original 06 fixture omitted this interaction and timed out; adapted test uses the same user-visible button on both).
- 01: L→R→L separate ostia, guide change, pressure wire and RotaWire; R→L→R actual physical guidewire reset/native copy PASS.

## Reproduction
Set NODE_PATH, CHROMIUM, BASE, KAG, QA_OUT as in REPORT-07.md. Run modal.cjs (lifecycle), modal.cjs with ONLY=visual, ONLY=fallback, modal-extra.cjs, regression-imaging-privacy.cjs (both BASE and KAG as KAG). Existing prior suites retain their own paths. No full 116 matrix; no receiver deployment/live patient data. Windows application visual confirmation is left to the owner's requested review/Astra.

Production KAG.html unchanged SHA-256 06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b. Offline test SHA-256 268a5f3e3781bf8673131a11a3dfce86624f8a47b56c49023cea0e2596962305 (2,243,695 bytes).
