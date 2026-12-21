# v4.36 — clinical follow-up + statistical categories (test only)

Clinical and UI baseline: KAG_v4.36_ROADMAP_astra_fix_offline.html (SHA-256 47bb3583b5c1e3569763fb61b819fb5094040df0392135ab514ae8afd2916aee). See KAG_v4.36_ROADMAP_astra_fix.md for the seven approved clinical/UX revisions. 367 reference scenarios: 365 unchanged, 2 expected safety corrections A04/A10; 2,202 grammar samples, no findings; 29 targeted clinical tests; both protected bifurcation scenarios #253/#255, pullback 35/35, extra graft 2/2.

The new HTML is byte-identical to that candidate outside the STATC category collector. No production file, release, version, changelog, clinical wording, counter endpoints or routing changed.

New structured categories: fistula, cutting balloon (also aggregate BAP), recanalization attempt / subintimal (neither stent nor ordinary BAP), graft degeneration, string effect, diffuse distal bed, collateral source graft, graft type and canonical target, left/right mammary graft, pullback MRK/FFR including grafts, focal/diffuse/mixed pattern using existing pullback semantics, multiple measurements, diameter by segment, multiple stenoses. Existing aneurysm/ectasia and other tags retained. Values, dimensions, free text and protocol text not sent by STATC.

Extended dev/et/stats-routing-mock.cjs exercises the real copy actions in all 3 modes using only fake intercepted endpoints. Confirms identical category payload for common/personal, exclusive routing, no duplicates, reset/deselection, empty pullback exclusion, no stent/BAP from recan alone, password/admin controls, no raw values or free text. The personal receiver's stored schema accepts a dynamic array of tags; the common sheet contains automatically expanded historical tag headings and matching totals. No test cases were sent to either real receiver. Personal summary/dashboard work is independent of the HTML.

Test build deliberately disables network: preview=true, connect-src 'none'. SHA-256 e9d75f4f78c4b1b8acbbfeb5f9c0ad7adcdeba144330c0205d0f1908d29d6396.
