# Batch 5a candidate: 13 → 20 → 21

Base: main `33d4186` (accepted source `719471a`). Production `KAG.html` is unchanged (SHA-256 `aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f`). Candidate is the separate offline `test-builds/KAG_v4.38_batch5a_offline.html` (SHA-256 `f5101ab89e74d485063dc3997520257d2c32956e6a5b45af55ce3a30c71e7ebc`). No version, changelog, live receiver, dual-bifurcation or release changes.

## Implementation
- **13:** Culotte explicit overlap wording derives from the shared parent segment, not the ostial origin flag. Implantation-origin wording and other techniques stay untouched. True LM uses «в стволе ЛКА».
- **20:** dedicated pre-IVUS/OCT eligibility for ordinary provisional, excluding an initially unaffected side branch only. Existing post-study targets remain unchanged; true LM, initial lesion/occlusion and independent targets are preserved. Pre-study ribbon, popup and placement use the eligible set.
- **21:** removed obsolete second-post-BK dimming. Collective ordinary-stent formatter now reads both entered BKs per stent, preserving their region, NC flag and pressure, grouping only equivalent uses. No-second legacy formatter remains unchanged.

## Offline artifact safety
Rebuild with `node dev/roadmap-2026-12-23/batch5a/build-offline.cjs` (same CSP and test title pattern as Batch 4a). No production source changed. `node dev/roadmap-2026-12-23/batch5a/offline-smoke.cjs`: real Chromium file launch and reload each observed 5 CSP-blocked connect requests including update and receiver, zero external HTTP routes, no page errors. CSP remains active independently of interception; interception was a test backstop.

## Focused evidence
`node dev/roadmap-2026-12-23/batch5a/qa.cjs` against the committed offline HTML and the preceding committed 4b HTML: PASS. Synthetic cases; external HTTP disabled; no live data sent.
- Clean launch: LM anatomy hidden; Details opens and closes it. No default empty anatomy panel.
- Inverted Culotte ОВ–ВТК ostial: overlap «в проксимальной трети ОВ»; nonostial text byte-identical to baseline.
- Exact owner report: inverted Culotte ПМЖВ–ДВ, first transition stent marked ostial, second ПМЖВ stent in middle third not marked ostial, overlap on both. Copied text retains «имплантирован из устья ПМЖВ» and says «с образованием зоны перекрытия в проксимальной трети ПМЖВ».
- Provisional PMJV–DV: no initial DV lesion → IVUS and OCT pre-study PMJV only; pre-study ribbon/popup PMJV only; post-study still both. Initial DV stenosis restores both; true LM retains all. Lesion edit and Undo switch pre-study targets correctly. IVUS screenshot evidence: `screenshots/provisional-pre-{ribbon,popup}.png`.
- Two overlapping PКА stents reproduce approved NC 3,5 Д + NC 3,75 and 4,5 С, 19–21 атм, with both sizes in the copied phrase. Three overlapping stents include all six BKs by third. Mixed pressure stays with its own BK. Real edit/Undo of second BK changes/reverts text. No-second candidate text equals baseline. At 100/120/150% all entered second-BK inputs are visible and within their cards; screenshots in `screenshots/ordinary-*-*.png`. No page errors.

Not a full regression or clinical sign-off. Independent Astra audit should cover additional anatomy families, pre-study placement after predilation, occlusion/independent study targets, mixed balloon types/pressures and boundaries, baseline parity outside these cases, before starting 5b. This report does not authorize release.
