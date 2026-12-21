# 4.36 test-only: Astra Medina recheck fixes
Base candidate 60b0937988c46f441aa614a422b551a1f8e3a94c. Physician approved both review findings 21 Dec 17:40 MSK.
- P0: RCA ambiguous daughter involvement uses one documented ostial count across validation and conclusion. Incomplete asymmetric Medina preserves parent description and actual lesions, excludes global false normal, provides one Medina label and an unresolved-ostium note, does not select daughter vessels. Already-existing daughter-specific drafts retained, no duplicate; a real ostial occlusion satisfies a positive bit; hidden ostia are not presumed.
- P1: linear PMJV/DV and OV/VTK, 00X + ≥50% in the documented group which receives bifurcation wording: soft warning only, not a blocking missing field or automatic code change. Remote separate stenosis earlier than a mild final group does not trigger it. Threshold <50/≥50 kept.
- Added concise help guidance and standalone real UI regression (`dev/et/medina-ambiguity.cjs`). No production/version/journal changes. Offline test, external connections blocked, no real statistics.
SHA-256 8c21a6b4d482afd6beaea2a34bd32a89c8ebb403cf0ae56973e5c08ce0979b6f
