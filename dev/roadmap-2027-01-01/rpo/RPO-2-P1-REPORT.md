# RPO-2 · targeted correction of Astra P1, no RPO-3

**Internal preview only; independent Astra recheck pending.** Rejected exact parent: `18589eaf925ac775844b3fd6ce403fa5911f6041`, offline SHA-256 `b1aabc62e8d1421b0f3307c911b1677652ef11a1d5a2ee2f0c876173106654e6`, 2,452,847 bytes. Corrected offline SHA-256 `0e36a3e88505cf78a36867bdcd7b12c53d03b049b9eab9331dc0cd7a37c4fed7`, 2,454,247 bytes.

## Exact rejected reproductions

1. Acute proximal LAD, successful BG, clear measured origin, distal C 74% and D 0%, then clear C: retained D0 incorrectly restored legacy 90% in the proximal third. Undo restored the actual 74%.
2. Acute occluded prior stent in C with old native ostium/P controls: TTG4 / positive BG 88%, D67 → D0 incorrectly restored the legacy proximal site. The RPO anchor remained [false, true, false]. Both TTG4 and the positive BG branch reproduced in Chromium.

## Correction

The actual meaningful-draft predicate is shared by the existing snapshot/export guard and BG renderer. The absence of renderable distal percentages or links **is not equivalent to an empty RPO**. Explicit zero, retained connection, morphology or another pending finding still preserves the draft and keeps clinical copying blocked.

- Real positive BG with no usable measured percent and no usable distal data retains the confirmed flow sentence only. It adds neither 90%, a zero-percent stenosis, nor a clinical claim of normality.
- The effective existing acute location is shared with the RPO mirror: actual marked prior stent segments override stale hidden native ostium/terminal controls. TTG4 keeps its previous first sentence and precise actual site; an observed distal continuation is appended only when present. Valid measured origin/ranges retain their actual value/site, with one measurement even if mirrored in multiple thirds.
- A retained conflicting or unverified-route draft adds no distal fact. Its prior anchor is never reused; if a real positive BG is rendered, only its current actual measured observation can be described, without legacy default 90. Negative BG remains untouched. Empty RPO still takes the byte-exact historical BG path.
- The UI labels only actual added RPO stenoses/links as rendered. An origin-only safe description does not count as a rendered RPO finding; the existing unrendered-draft status remains. Other unrendered findings retain partial status and Copy/Cut/combined protection.
- No changes to TA/micro/BAP rendering or source binding, downstream coverage, KAG/diagnostic clinical grammar, RPO-5 old-stent wording, geometry, receiver, version, or release.

## Reproduce

From repository root, Node/Playwright and Chromium available:

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo2 /tmp/KAG-RPO-2-P1.html
export CHROMIUM=/path/to/chromium KAG=/tmp/KAG-RPO-2-P1.html QA_TIMEOUT_MS=45000
QA_OUT=/tmp/rpo2-p1 node dev/roadmap-2027-01-01/rpo/bg-p1-qa.cjs
# For rejecting-parent reproduction only:
# EXPECT_P1=1 KAG=/path/to/18589eaf-offline.html QA_OUT=/tmp/rpo2-p1-repro node dev/roadmap-2027-01-01/rpo/bg-p1-qa.cjs
node dev/roadmap-2027-01-01/rpo/baseline-qa.cjs
QA_OUT=/tmp/rpo2-prior-bg MATCH='^owner-|^TTG4|^existing-BG|^actual-Provisional|^independent-BG|^changed-anomalous-ostium|^unrendered-mixed' node dev/roadmap-2027-01-01/rpo/bg-qa.cjs
QA_OUT=/tmp/rpo2-prior-ostial MATCH='^ostial-' node dev/roadmap-2027-01-01/rpo/bg-qa.cjs
QA_OUT=/tmp/rpo2-prior-p1 MATCH='^P1-[12]-astra|^mask-end-D|^positive-clear' node dev/roadmap-2027-01-01/rpo/p1-qa.cjs
RPO_STAGE=2 QA_OUT=/tmp/rpo2-prior-ui MATCH='^manual-comparison|^history-guard' node dev/roadmap-2027-01-01/rpo/draft-qa.cjs
```

All fixtures synthetic, actual Chromium; HTTP(S) denied in fixture and connect/form disabled by the offline wrapper. The previous full planned 116/480 and comprehensive 16C matrices remain reserved for integration. Real Windows/iOS owner testing remains unverified. 

## Verified results

- Exact rejected parent: **3/3** reproductions (A, B-TTG4, B-positive).
- Corrected exact hash: **12/12** groups (all three Astra reproductions corrected, P/C and numbered/native controls, zero/range/invalid/clear, morphology, empty links, actual location conflict, Undo and real native Copy/Cut).
- **9/9** previous RPO-2 targeted groups including both concise TTG4 etalons, actual ostial/in-stent origin, positive/linked grammar and original range, protected Provisional, independent BG, two observed mechanisms and native copy guard. **4/4** RPO-1 P1 groups, **2/2** previous UI history/manual comparison, **2/2** original 16C P1D cases.
- **150/150** byte-exact old output values in 25 empty-RPO cases; shards checked all 25 unique scenario names. No JS errors or HTTP requests in these verified sessions.
- The first loaded prior-P1 runner encountered a 7.5-second Playwright input-action timeout on a resolved control while several independent Chromium shards were running; the same final HTML passed with the existing 45-second test-action budget. The driver now accepts optional QA_TIMEOUT_MS, and product bytes are unaffected.
