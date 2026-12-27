# Batch 7 candidate (16 → 17), not a release

Base: `4906e4256b3a18f675359bfb482c65675cc3faa1` (Astra Item 24 GO). Production `KAG.html`, version, journal, live receivers, credentials and dual bifurcations unchanged.

## Implementation

- 16: bounded per-source check/download requests, emit one `check_failed` only after raw→CDN→Yandex→Google all fail; emit one `download_failed` only after a click and all download fallbacks fail. Distinct `t:u` envelope, anonymous event ID, no protocol/patient data. The common endpoint is queried for explicit `{updateFailures:1}` capability before any `t:u` POST; old receiver `{snapshot:1}` cannot receive an unknown `t` that it would mistake for an opening. Admin off/personal mode suppress common update events. A no-cors POST has no server receipt confirmation; there is no offline retry queue and therefore failed delivery is not guaranteed counted.
- 17: same effective `#syn` numeric field as generated conclusion (auto/manual), valid 0 and decimal; null for off/blank/invalid; independent `#aksh` boolean. Both copy snapshot paths include metrics only after their own `{caseMetrics:1}` capability; otherwise legacy payload. Fingerprint includes metrics; stable case key/revision and first-copy time preserved. No send merely on changing a control.
- Historical common receiver (owner file `Code_KAG_4.32.txt`, 11 Dec) retained **as reference**. A separate `Code_batch7_candidate.gs` shows guarded `t:u` routing, dedup event sheet, fixed numeric/boolean session columns and revision upsert. Personal candidate is also separate. Neither was deployed or tested against a live spreadsheet. Their new aggregate views are isolated in new tabs pending verification of current `Итоги` layout, not written into unknown existing cells.

## Focused tests

`node dev/roadmap-2026-12-23/batch7/test.cjs`: Chromium 131, strict offline CSP preview launch/reload with zero fetches, synthetic fetch only for event flow; total check failure, successful CDN/raw fallback, successful download, total clicked download failure, admin opt-out, same-case score 12.5→0→absent, `#aksh` on→off, repeated copy dedup, revision; historical receiver capability never receives unknown update event. PASS.

`node dev/roadmap-2026-12-23/batch7/receiver-test.cjs`: personal numeric 12.5/0/null/invalid/legacy payload types; common candidate syntax and explicit `t:u` route/capability. PASS. No live sheet type check.

`node dev/roadmap-2026-12-23/batch7/parity-test.cjs`: synthetic KAG/PCI text byte-identical to exact base using real generator UI, telemetry disabled. PASS. No exhaustive clinical suite.

## Preflight hardening

- Added explicit `form-action 'none'` to isolated preview CSP.
- Capability probe bounds fetch *and* JSON parsing to 2 s, deduplicates in-flight probes, caches negative/transient results for only 5 s; legacy snapshots continue on timeout. Recheck exact captured personal credentials/route, common opt-out, and export state immediately before POST; capture case key at Copy to avoid reset race. Reject nonfinite score. Download UI says save was requested, not that the browser actually saved it.
- Chromium synthetic races: hung capability still sends legacy snapshot, later probe retries; opt-out while common capability pending suppresses POST; personal disabled while capability pending suppresses POST; nonfinite score is null. PASS.

## Astra P1 recheck candidate

- Full per-source deadline now includes both headers and JSON/text body (explicit promise race covers fetch implementations ignoring abort). 200 OK with an indefinitely pending body falls through; exhaustion produces one terminal event and clears download busy state. Browser mock verifies successful fallback and total body hangs without network.
- Common always includes `rev` (historical snapshot receiver ignores this unknown field; no new event type without capability). Both receiver drafts preserve numeric/boolean expanded cells on a legacy snapshot, advance/preserve revision floor, reject stale revisions, and upsert the same row. Current client remembers degraded snapshot completion so explicit identical Copy retries capability and sends expanded metrics once restored; repeated degraded Copy does not resend legacy. No background sends. Client route/password/opt-out checks are unchanged.
- Actual common and personal draft functions tested with in-memory spreadsheet: 12.5 rev1 → 13 rev2 → legacy rev3 → stale rev1 rejected → expanded 14 rev4 → 0 rev5 → null rev6; exactly one row. Historical no-rev common snapshot preserves metrics/revision. Real browser mock tests independent common and personal downgrade + explicit repeat Copy recovery without duplicate legacy request, and previous CSP/mode/opt-out regressions pass. Baseline text byte parity PASS.

## Gate / limitations

Before deployment, obtain *actual current* common and personal Apps Script source and sheet schema; merge drafts into that source, validate numeric cells, grouped views and `Итоги`/charts/Telegram against a **test copy**, then deploy receivers before enabling capability flags. Existing deployments are not assumed to be 4.32. No live telemetry, UI disclosure changes or production publication here. Independent Astra audit required before next batch. Windows file:// not tested.
