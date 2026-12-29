# 07 — extra KAG access UI

Base c33a7511992a43732007bb30b74bcfbdf211a25e. Offline reference SHA-256 26a555eac8f050eabd639c819215346f5a09e4710d4b6ccc51f9eefb00ac251bd. No access model, clinical generation, telemetry or PCI event changes.

- Chromium: exact six generated outputs, native copy/clipboard, STATC/STATF and access state in all 12 reference snapshots (base-golden.json).
- Visual/interaction: 17 combinations (1920/1366 px, 100/110/125/150%, both themes, plus 1000 px at 150%). Required size/reason, exact duplicate blocked, distinct radial/snuffbox, 3 reasons, femoral AngioSeal, last access/size, edit/cancel/remove/Undo/reset and linked exchange deletion tested.
- Primary selected site and sheath remain editable, pale only while saved additional access exists; plus unchanged; form reuses event-card visual classes, not handlers.
- Run NODE_PATH=<node-modules> CHROMIUM=<path> BASE=<offline-base.html> KAG=<offline-candidate.html> QA_OUT=<output-directory> node dev/roadmap-2026-12-28/07-08-ui/access.cjs.

No release, main, version or receiver changes.
