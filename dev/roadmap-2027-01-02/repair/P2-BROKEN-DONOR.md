# P2 — ordinary 4.40 failed-delivery donor localization

Separately authorized repair after isolated RPO-8; base `540e772565186861d1f91c392f99ee657859aba1`, isolated source `db370c3eb056c31683b74e94648ffdb78f2e2baa`. No RPO product changes, production edits or release.

## Exact clinical witness

Native UI: ordinary R-olimus 3,0 × 28 in proximal LAD, first BK 2,0/12. Menu «стент поломан». Replacement in middle LAD, BK empty. Acute middle LAD occlusion, BG negative. The old 540 generates `выполнена предилатация зоны окклюзии средней трети ПМЖВ` using the proximal failed donor's explicitly entered BK. The failure itself is then described in proximal LAD, and replacement in middle LAD. Corrected exact text:

> После бужирования артерии баллонным катетером антеградный кровоток не получен. Баллонным катетером (БК) 2,0 мм выполнена предилатация стеноза проксимальной трети ПМЖВ давлением 12 атм. Стент с лекарственным покрытием (СЛП) R-olimus 3,0 × 28 мм провести в область стеноза проксимальной трети ПМЖВ не удалось. При визуальном осмотре отмечается деформация ячеек стента, в связи с чем его повторное использование невозможно. СЛП R-olimus 3,0 × 28 мм имплантирован в средней трети ПМЖВ давлением 12 атм.

Existing failure attachment stays in `slX` to preserve its event identity and ordinary chronology. `preTarget`, chronic prep phase and actual balloon-coverage logic use the first failed donor's real recorded physical coordinate for displaced ordinary donors. `brkT` emits each actual failed attempt, independently classified by its own site, and respects each explicitly entered subsequent donor or replacement BK after the failure (even when diameter equals the old BK). No same-site ordinary, bifurcation-failure or global model/ribbon change. Scope is clinical localization, not a new predilation mode.

## Evidence

Actual Chromium 131.0.6778.0, synthetic offline, all six generated strings stored; old exact HTML SHA256 `410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005`. Isolated candidate hardened comparison SHA `505678b60bde84884ac1771d2d8ad24d1990b3c25656218b1b06e61bf7321c8a` (2,429,130 B). 9/9 focused actual cases: LAD, LCx, RCA reverse; distinct location with absent own BK, explicit same/different diameter, no donor BK + explicit replacement; three exact same-site controls. Entire other five fields (45/45) byte-identical; all six of same-site controls exact; raw model history identical. No new JS/HTTP/GENFB/ERRN. Native actual Copy exact in all nine.

4/4 additional: unbroken normal, failed-only unchanged (all six); two different failed donors and distal replacement preserves each actual proximal/middle predilatation and failure order, no distal BK; one native explicit BK edit/Undo restores all six. Native Copy/Cut exact all four. Old baseline suppresses same-diameter replacement, so initial test-only `notDeepEqual` assertion failed before candidate in Undo case; original raw retained and only named case retried with correct old baseline expectation and single real edit. No code change following source freeze.

Combined exact product `42b1802afa5dfe3370afb5899eb3d3fc5ddfe8fa` SHA `c95dda96fa199e21a3fa05425af1f9ead0e876d13bd9b50f105865e969fc5f5e` (2,431,648 B): 2/2 representative mismatch and same-site retest against frozen 540 actual raw. Native Copy/Cut exact both, same-site all six exact, mismatch other five exact, one edit/Undo restored all six. No JS/HTTP/hidden errors. These 15 executed groups are focused P2 checks; combined wider regression is coordinated separately.

| Verified Library package | bytes | SHA256 |
|---|---:|---|
| `libfile_e0aece33e22c8191bd8422fde80f0d49` focused9 |9351|`abb700b930fbdd2d2b408a33b2cadb0ad6271c8d84b57a9a62add272c8b05fbd`|
| `libfile_f8b3edc119e88191b918004ff744a23c` supplement4 + original fixture raw |15114|`7e9402d84021f0590524ac63987728850c2c52696a765eecd3629334c2e30e24`|
| `libfile_6ab64477c13c8191acc6bf5dc8f490fc` final combined2 |7923|`d5d5142ca1f7d67ce85edd15a9eeef69850755506f99efb4d79ca6d857d4c590`|

All individually CRC-checked and byte-identical fresh Library roundtrip. Harnesses `donor-qa.cjs`, `donor-history-qa.cjs`, `donor-final-qa.cjs`, `donor-fixture.cjs`. No Windows/EMIAS/live receiver certification, no release authorization.
