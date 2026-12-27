# Item 24 — canonical quick Provisional (isolated test)

Base: `5f3725917ceb31c770772fb6f5d70e3d621379a7`. Production `KAG.html` unchanged, SHA-256 `aa830fe1eddc53a38e6993eab7e67a471671f589e79efb5d14a9a419b671591f`.
Candidate `test-builds/KAG_v4.38_item24_offline.html`, SHA-256 `c1d65b77307cb58dba2af1d184e06ed6c71c86f917aa2c313cf93cc70a8fe43d`, build with `node dev/roadmap-2026-12-23/item24/build-offline.cjs`.

## Implementation
- Quick switch uses the current physical implant and shared canonical wizard validation/apply. One uniquely valid anatomical junction creates immediately, multiple actual branches offer a compact explicit chooser; no route is invented. Invalid size shows `Сначала укажите размер стента`; unsupported localization/occupied junction is disabled with explanatory title, noneligible standalone branch hides shortcut. Cancel/Escape maintains SEQ, history and copy.
- Canonical card starts with kissing OFF (`kk=false`, `data-m=1`, no auto physiology). Explicit K ON still possible. No legacy implicit attachment. Active switch retained for Provisional alone; Edit opens original wizard; nonprov hides switch, keeps internal physical membership. Explicit OFF dissolves current group without deleting/moving its stent; independent groups unchanged. Undo/reset close chooser. Existing failure/replacement card uses accepted canonical selector and blue add button unchanged.
- Help paragraph and live guided tour use the new shortcut, show K OFF, then explicitly enable K in the example, then protocol. Release-wide documentation and journal excluded.

## Actual Chromium (file:// offline, synthetic data only)
- `qa.cjs`: 9 quick vs manual wizard K OFF pairs passed (PM/D1, D2, inverse D3, OV/OM1, inverse OM2, LM→LAD and LM→LCx, RCA→PDA and RCA→PL). Exact generated text, actual clipboard, counters, physical identity/role/route, saved group state, one history snapshot.
- `state.cjs`: invalid size/unrouted RCA/standalone DV; occupied junction no neighbor attach; ambiguous cancel via Escape/button exact state; two separate groups, OFF/Undo; significant side physiology leaves K OFF, explicit manual K toggle works; Edit cancel; Provisional→TAP/Culotte→Undo hides/restores UI without deleting membership; failure, blue + replacement blank size then valid text; clearPCI/Undo and RESET. Real copy checked. No page errors.
- `visual.cjs`: CSS zoom 100/110/125/150% light/dark, actual off/on/chooser/nonprov screenshots; actual guided tour in iframe, all four steps/reopen, real help. Screenshots in `screenshots/` (actual render, no mockup). Spot visually inspected 150% active/chooser, no clipping. No native Windows/EMIAS test.
- `prep.cjs`: prior Batch6 P1 exact same/differing prep BK pair, repeat off/on, replacement, repeated failure, Undo and count; both failed roles standalone original pairs once; actual clipboard. All passed.
- `identity.cjs`: previous RCA P1 reproduction adapted to real quick Provisional→Edit T→Edit Culotte; existing independent same-route implant added after/before group remains explicit-only, manual drag before group, correct blank replacement and manual new replacement, repeated failure, actual copy, Undo/RESET preserved. All 3 targeted cases passed.
- `offline-smoke.cjs`: exact final candidate title and CSP; launch and reload each blocked 5 connection attempts, zero routed network calls, zero page errors. No live receiver request reached network.

Parity and state ran on same implementation before final title-only relabel (and popup placement final visual QA). Supported geometry, production, version 4.38, journal, receiver and dual code unchanged. No full-suite or actual clinical data. Independent Astra audit still required before next item.
