---
name: kag-audit
description: Independently audit KAG/PCI generator clinical text, bifurcation geometry, regression defects and batch GO/NO-GO decisions against approved requirements. Use for review or recheck, not implementation.
---

# Independent KAG audit

Review the exact candidate and base SHA. Read [AGENTS.md](../../../AGENTS.md), the relevant sections of [ASTRA_ROADMAP.md](../../../dev/roadmap-2026-12-23/ASTRA_ROADMAP.md), [ASTRA_IMPLEMENTATION_PLAN.md](../../../dev/roadmap-2026-12-23/ASTRA_IMPLEMENTATION_PLAN.md), newer approved addendum/sketches if present, and the relevant prior repros. The latest owner correction supersedes older sketches or code. Do not change code, publish, or call live statistics during an audit.

- Clinical text: enter synthetic cases through the actual UI; check the copied protocol, KAG description/conclusion and epicrisis where applicable. Verify anatomy, artery/third, selected technique, actual implant and balloon ownership/sequence, no invented events, no omitted selected events, correct Russian grammar and parity outside the assigned change.
- Visual geometry: compare actual rendered screenshots against the approved sketches and the selected procedural data. For covered changes inspect normal/inverted techniques, ostial vs non-ostial, real branch identity/direction, continuous contour, side-ostium coverage, short protrusion/overlap, role colors versus chronological numbering, and uniform pale out-of-focus context. Test selection, saved card and editing plus relevant scaling (100/120/150%). Never give visual GO based on code assertions or screenshot counts alone. Reuse matching screenshots, generate only missing or changed cases.
- State and integration: check the relevant Undo/reset/delete/mode/transition/clipboard regression and synthetic intercepted statistics where affected. Preserve prior accepted behaviors and separate double-bifurcation artifacts. Do not re-run the entire suite for a narrow recheck; perform broader integrated QA at the final gate.
- Findings: give exact SHA, expected vs actual, reproducible steps and severity. A missing required actual-UI/visual verification is not a pass. GO only if assigned gates are actually satisfied; otherwise NO-GO with concise blockers and the smallest necessary recheck scope. Distinguish tested facts from source hypotheses and leave implementation to the executor.
