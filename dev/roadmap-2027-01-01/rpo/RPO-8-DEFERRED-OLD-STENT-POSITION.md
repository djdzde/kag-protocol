# Deferred old diagnostic position defect — independent of RPO

Status: inherited reproducible defect, **not fixed in RPO-8**; owner asked to complete isolated RPO and then discuss/fix older 4.40 defects separately. This establishes actual behavior only, not a medical wording or UI decision.

Owner's previously recorded concern: «Стент Д “перед стенозом” П–С–Д создаёт противоречивое описание дистального поражения».

## Exact native reproduction

- Exact original accepted 4.40 before RPO: `540e772565186861d1f91c392f99ee657859aba1`, hardened test HTML SHA-256 `410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005`, 2,427,980 B.
- Exact current internal RPO-8 audit (unchanged approved RPO-7 product): `1884f75d45ee083dba2bffaa2d5846952c0a10f7`, HTML SHA-256 `7ee9dd14c9281e44a30e5df2b68d05254218361f93ae91090881ac777f73c676`, 2,549,626 B.

Synthetic ordinary KAG, no PCI/RPO, right dominance. PKA: D value 75%; actual P–C and C–D connections selected; old stent only D, no explicit restenosis; select the existing UI qualifier «перед стенозом» (`sop=d`). The full native row on both exact offline HTMLs is **identical**:

> ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): в дистальной трети визуализируется установленный ранее стент без признаков рестеноза, дистальнее, в проксимальной, средней и дистальной трети артерия на протяжении стенозирована с участком стеноза до 75%.

This is internally contradictory: the full linked proximal–middle–distal segment cannot be described as distal to an already distal stent. Both before and after the actual qualifier click, **12/12 full output field values** (six at each state) are byte-identical between 540 and the 7ee9 candidate. Actual native Ctrl+C equals the displayed KAG in both; zero JS/HTTP/GENFB/ERRN. Source `integration-deferred-old-stent-position.cjs`; full raw before/after, model and actual native KAG copies preserved in `deferred-old-position/result.json`. Separate verified Library `libfile_45b9067a19f48191b037f10196e09209`, `KAG_RPO8_DEFERRED_old_stent_position_QA.zip`, SHA-256 `411229ba3e1b003036fe31ddc7801452cb12058f218f0cbbf1a5ffee23e05a3b`, 4,446 B, CRC and byte-for-byte rematerialization verified. This is a **known pre-existing diagnostic defect**, not a new RPO regression and not a release approval. No fix or invented new grammar in this audit.
