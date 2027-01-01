# RPO-1 · disclosure and isolated case draft only

**Pre-audit test build. Not a clinical candidate or release.** Parent: RPO-0, frozen against exact accepted 540e772565186861d1f91c392f99ee657859aba1. Original public 4.39, integration and backup refs are untouched. Do not merge RPO-1 until reviewed.

## Behaviour and storage
- Native mapped acute eligible sites only. No button or capsule for no established location, chronic, terminal or any occlusion including the distal third. No diagnostic fields are cloned. The actual existing acute BG fields and texts remain unchanged.
- Single existing positive BG percentage is mirrored read-only in affected thirds; editable values are only downstream, and the post-occlusion boundary requires an explicit origin percentage. TTG4 does not read the hidden 90. One read-only ostium indicator records where known; the location/route masks remain in the draft.
- Failed BG displays an initially blank separate draft origin field and the three agreed observation types: «После ТА», «После дилатации», «Микрокатетер». Distal findings may be entered before choosing a source; warning says which source is missing. Micro defaults to after BG, shows after TA only when actual TA is present, and never enables the original zone or the boundary into it.
- Optional distal findings use separate names/classes. No standalone calcinosis, “normal”, new occlusion, fistula, confirmation, device or ribbon event. source.ref stays null on this stage; a future stage must validate stable real IDs, actual ordering and both predilation balloons/BAP rather than displayed ribbons/ranks. No source binding, auto-TA, clinical text or lesion ownership from RPO is implemented here.
- State is in the active case, independent of KAG LES and persisted preferences: PostOcclusion.snapshot() / SEM.rpoDraft. Initial view is closed, no extra layout space. Closing retains findings. Changed physical artery path, origin/site or BG observation mode cannot silently inherit a draft. Retained conflict can be cleared or undone. A new case and PCI reset clear draft.
- Existing clinical export gateway handles preview button and native clipboard, including manual comparison. Actual pending findings (even without source selection) block PCI/combined exports; source choice alone is not a clinical finding. Independent separate KAG views are left unchanged.

## Reproduction
    node dev/roadmap-2027-01-01/rpo/build-offline.cjs draft /tmp/KAG-RPO-1.html
    CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-1.html QA_OUT=/tmp/RPO-QA node dev/roadmap-2027-01-01/rpo/draft-qa.cjs
    CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-1.html node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs

The exact test-build artifact is tagged only by its wrapper title; the source does not change KAG.html, production version or history. Use normal production baseline/backup for clinical work or rollback; do not apply this isolated diff to other builds. All fixtures synthetic, HTTP(S) denied and no test receiver/statistics transport.
