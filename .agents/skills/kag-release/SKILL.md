---
name: kag-release
description: Prepare or verify an explicitly authorized release of the KAG/PCI offline generator, checking journal, artifacts, privacy, version and publication parity. Not for test-only builds or ordinary fixes.
---

# KAG release gate

Read [AGENTS.md](../../../AGENTS.md) first. Use the latest explicitly owner-approved candidate SHA and version, and check its actual change set and independent audit results. No release without separate explicit publication approval; a roadmap, test-build approval or audit GO alone is insufficient.

1. Confirm all required integrated checks and unresolved blockers. Compare the candidate clinical texts, visual acceptance and key existing workflows with the previous stable release. Use synthetic cases only and do not send real statistics in tests.
2. Follow the journal checkpoint in AGENTS.md (including any still-open release issue). Ensure the public journal, help, tour and ordinary UI notices comply with the owner's user-facing rules while preserving required privacy disclosures and deliberate personal/admin controls. Do not hide actual transmission or include patient/protocol content in diagnostics.
3. Build the exact offline HTML release artifact, verify embedded version/journal and offline behavior. Preserve a clear distinction between test and production files. Calculate and record the actual SHA-256.
4. Only when specifically authorized, publish via the established GitHub release/update paths and authorized Yandex Disk mirror. Verify every served artifact against the same SHA-256, version metadata and update behavior; do not claim a mirror succeeded if inaccessible. Do not modify live receivers unless separately in scope.
5. Report version, exact commit and hash, actual verification, publication destinations and any blockers. Close tracked release issues only after their approved publication is verified.
