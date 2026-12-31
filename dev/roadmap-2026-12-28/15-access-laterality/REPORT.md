# 4.40 item 15 — access laterality (internal, no deployment)
Base: e7126b3f32ea629a81ddb0fa56d6819870d08dcb. Isolated candidate only.

## Contract
One shared snapshot fact per actually used puncture type/side in an individual
case. The five types are conventional radial, anatomical snuffbox, ulnar,
brachial and femoral; each receives an explicitly right/left label:
`доступ: лучевой (обычный), правый`, `доступ: лучевой (табакерка), левый`,
etc. Existing unsided aggregate and radial-subtype tags, count, event reasons,
session/anonymous identity/revision, all clinical output and copy semantics are
unchanged. Both sides can appear in the same case; these are not mutually
exclusive patient categories. The generic old totals must not be reconstructed
by summing side rows. Unknown historical side remains unknown.
`ACL()` obtains the actual primary/additional KAG sites and actual PCI access
plan, including exchanges of existing introducers; an exchange isn't a new
puncture. Tags are deduplicated by exact site, independent of custom catalog
display order. Unknown/invalid site yields no new side fact. No protocol text,
patient identity, free user text or template contents are added.

## Receiver compatibility (proposal, NOT deployment)
The historical common source already creates a column and exact SUM total for
each additive category, but caps at the first 60 categories, so new tags are
appended after the complete old payload (including template/own-text flags).
Only the isolated `Code_batch7_candidate.gs` draft is adjusted: 60 legacy
categories still retain their order/cap and ten finite side categories have a
separate allowlist. Earlier unsided rows are not migrated.
The personal historical receiver rejects arrays >160. The sender therefore
reserves this legacy cap when the receiver has not explicitly advertised
`accessLateralityOverflow:1`; new side tags fill only remaining capacity, never
displace old categories or cause a previously valid snapshot to exceed the cap.
The isolated personal Batch7 candidate advertises the capability and validates
up to 160 old + 10 finite side categories, with existing size/type/security limits.
With a historical receiver, unusually dense common or personal payloads may not
record all new side tags; the compatible old aggregate remains intact.
The deployed receivers, current formulas, sheets, Telegram triggers, schema
and dashboards were deliberately **not accessed or changed**. Before any
separate production deployment verify the actual script and schema, merge only
this small cap/allowlist change in a copy, and verify exact old totals and
side rows; do not overwrite current code with stale Batch7 drafts. Original
historical reference and personal Code.gs were untouched.

## Validated exact candidate
SHA256 ead955a059b0b76c4e44543a62ae00a6b6fa0fd4a226255720e76cb51abbbdfe
(2,425,562 bytes). Parent base HTML SHA256
4cc67103b5c9a1298726b835ea6c172202b836c11d255a2c7473e8ff410f51b2
(2,423,327 bytes). Receiver VM and client capacity assembly passed. Browser
workflows use synthetic data, network fetch stub and intercepted HTTP,
actual controls and copy; common loads exact bytes, personal browser fixture
uses only a synthetic authentication hash substitution. No live telemetry.
50/50 paired synthetic browser states passed: common/current 20, personal/current
20, common/legacy-capabilities 5, personal/legacy-capabilities 5. All ten actual
primary catalog access sites, bilateral femoral/snuffbox and conventional radial,
additional KAG create/edit/delete/Undo, PCI actual additional access, replacement
(same puncture; only old replacement category changes), repeated copy dedup,
case RESET, same-case left/right correction, stable historical tags/order,
all six generated fields byte-for-byte vs base, actual copy with clipboard parity
on selected representative states. Both exact common and synthetic-password
personal routes pass zero page exceptions/HTTP traffic. Each browser completed
with its previous baseline; legacy modes use compact mirror after full
current-mode workflow. Baseline fixture initial trial expected a new unsided
revision for right→left ulnar (same old category); corrected the test contract
to preserve deduplication and require a new candidate revision. Existing
receiver retries may skip revision numbers; they remain strictly monotone.
VM suite additionally verifies old/new receiver snapshot rows, exact common
SUM columns, old unknown unchanged, stale replay/dedup, 60+10/160+10 limits and
explicit client overflow capability. No failed clinical or payload cases.

Reproduction from the repository root:
```
node dev/roadmap-2026-12-28/15-access-laterality/receiver-test.cjs
BASE=/path/to/accepted-parent.html KAG=/path/to/frozen-candidate.html \
QA_OUT=/path/to/results CHROMIUM=/path/to/chrome-shell ONLY=current \
node dev/roadmap-2026-12-28/15-access-laterality/browser-qa.cjs
BASE=/path/to/accepted-parent.html KAG=/path/to/frozen-candidate.html \
QA_OUT=/path/to/results CHROMIUM=/path/to/chrome-shell ONLY=legacy LEGACY_SHORT=1 \
node dev/roadmap-2026-12-28/15-access-laterality/browser-qa.cjs
```
Playwright is required. The fixture never contacts any real endpoint.

No changes to user-facing help, journal, tour, clinical text, settings UI or
production HTML/version.

Sequential chain: applying the exact tested source delta after item14 `395c059336090e134023601724fe930befddcf41` yields product SHA-256 `6c2a4e1a50dfd5a9e146a23067558b0d25eae8ba375082b9540e801b33179f5b`, 2,427,179 bytes. Item14 tour-only source and item15 fact/receiver source do not overlap; combined final representative tests are recorded in the overall QA archive. No live receiver is modified by this commit.
