# Ordinary 4.40 repair P3: inverse TAP populated postdilation proof

Pre-RPO baseline: 540e772565186861d1f91c392f99ee657859aba1; offline SHA256 410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005.
Isolated product: a912fdf3951d0275a713ff988ea9bf9f3b0d3724.
Combined test product: 42b1802afa5dfe3370afb5899eb3d3fc5ddfe8fa; offline SHA256 c95dda96fa199e21a3fa05425af1f9ead0e876d13bd9b50f105865e969fc5f5e (2,431,648 bytes).

## Root and scope

The exact-only route queries in postBImplantValid and bifPostRoute called bfPickInfo, which eagerly derived UI option feasibility via branch.options. The pure model lacks that property, yielding fallback. bfPickInfo now retains its default UI behavior but exact-only callers disable the unnecessary option calculation. Actual route exactness, side confirmation, clinical chronology, native invalid parameter guards, and model serialization remain unchanged.

Fresh baseline actual inverse PM/DV wizard with two populated post-BK cards reproduced GENFB=ERRN=2, with both errors referring to unavailable options on exb vh bfoff. Earlier exact 540-vs-7ee9 RPO8 comparator documented equivalent inherited preview and unverified copy behavior. Fresh baseline complete lifecycle not claimed: early clipboard fixture attempted Cut too soon (cleared the editable display), and later attempt was interrupted. The raw traces are retained, not counted as successful tests.

## Final exact combined proof

Four real offline Chromium 131 cases passed: PM/DV inverse and normal TAP, OV/VTK inverse and normal TAP. In each, both post-BK cards actually populated: 3.5 NC 18 atm and 2.75 NC 20–22 atm. Final displayed PCI is complete and ordered implant→optimization→kissing→POT, with the correct actual target localizations and both parameters. Five other generated clinical output values byte-identical to blank post-BK state. All four GENFB/ERRN/ERRS zero/zero/empty, zero uncaught JS/HTTP.

Actual Copy button, native Ctrl+C, and Ctrl+X copy complete valid generated PCI byte-identically. Invalid existing main implant size/route keeps the original parameter/localization guard and all three paths preserve the clipboard sentinel. Actual Undo restores all six complete outputs; all three copy paths work exactly afterward. Separate gate also independently verifies actual two post-BK inverse PM/DV copy and Cut on the same combined hash.

Exact suite artifacts:
- P3_inverse_TAP_combined_gate_QA.zip: libfile_30e48ef2b01081919fc4f3b449cfad27, SHA256 a5e6dad35aa3d1e8ef46c6076e9a8336bd5374050ae0e20f9bf50de30b21bdf2, 16,360 bytes, verified roundtrip.
- P3_inverse_TAP_combined_FULL_QA.zip: libfile_e7943a4d42dc8191836e82cf050a20ed, SHA256 c9b44e05aa1659a1994284641c2206b395e8a86f7214d126e39c58005e7b6a97, 25,980 bytes, verified byte/CRC roundtrip. Raw four actual cases, setup and test code, traces and isolated source patch.

No product RPO, release, main or backup changes. Only final combined artifact runtime result is counted here; isolated product HTML build was not separately completed through full UI.
