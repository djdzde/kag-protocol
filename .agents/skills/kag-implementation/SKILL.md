---
name: kag-implementation
description: Implement an approved KAG/PCI generator roadmap item or targeted fix in djdzde/kag-protocol, including test-build delivery and handoff. Not for independent audit or production publication.
---

# Implement KAG changes

Use the repository root as the working directory. Read [AGENTS.md](../../../AGENTS.md) and only the assigned item(s) and relevant acceptance criteria in [ASTRA_ROADMAP.md](../../../dev/roadmap-2026-12-23/ASTRA_ROADMAP.md) and [ASTRA_IMPLEMENTATION_PLAN.md](../../../dev/roadmap-2026-12-23/ASTRA_IMPLEMENTATION_PLAN.md). If an addendum or newer approved sketch exists, use the newer requirement; do not rewrite settled medical wording. Ask the owner only for unresolved clinical or visual decisions. Do not treat a roadmap entry as authorization to implement or publish it.

1. Pin the assigned base commit and inspect the relevant source, actual UI entry point, existing targeted fixtures and prior audit failures. Avoid rereading generated KAG.html and the entire history when split source suffices.
2. Keep changes scoped to the approved requirement. Trace input → model → text/rendering → copy, and test actual state ownership, Undo/reset/delete/edit and mode transitions when touched. Preserve chronology, implant identity, numbering, case-local values and unchanged clinical output. Do not infer new procedures from incomplete data.
3. Build an isolated offline candidate; use synthetic cases and intercept or disable real network/statistics transmission during tests. Verify focused cases through the real UI when possible; distinguish source-only checks from browser checks. Run wider regression tests at the integrated gate, not after every narrow fix.
4. Work on the agreed mainline for approved tasks; protect production KAG.html, version, user-facing journal, live receivers, previous accepted batches, and separate dual-bifurcation artifacts. No production publication without separate explicit owner approval.
5. Handoff: exact base and candidate commit, item IDs, changed files, focused reproducible results, artifacts and remaining blockers. Keep the report concise; report failures honestly and do not mark a candidate accepted before independent review.
