# RPO-7 P1 — retained manual PCI must not outlive its actual RPO observation

> Historical checkpoint: this is not the final candidate. The final in-scope Sol QA after Astra's two later P1s is documented in `RPO-7-ASTRA-P1.md` and `RPO-7-FINAL-QA.md`; exact product 1884f75d / 7ee9, independent recheck still pending.

**Corrected internal candidate; exact 5/5 directed P1 checks complete. Remaining targeted and retained QA in progress. Not an Astra acceptance or public release.** Parent stage authorization remains RPO-7 only. First frozen product `14d836b492522cd8e122af7c76825a79531d8d6c`, documentation `0a2c0ab6a070d43f4ed6bf12999008231f4b0e01`, HTML `fa2063e29c651ffbcd7a2360e3830c62cc599c946f61ed954fb54322bb1a8403` (2,541,435 B) rejected by Sol’s additional native check for this P1; no Astra review or release of that candidate. Prior RPO-7 implementation details and initial directed smoke in `RPO-7.md`.

New immutable product `18d15f4d7621eab982a11302a95725a628ddf344`, tree `bf6b6f53561c644c1f5c6bc1eae2f5c9e2a86e8e`, exact offline test HTML SHA-256 `22e4d5dfdecccf580fe4b2e6381097f330b2a7c14f0f3aef6379eea39cc84d3e`, **2,544,646 B**. Exact GitHub product independently fetched, extracted, built with `build-offline.cjs rpo7`, and matched byte for byte. Product diff from prior docs checkpoint: only five existing JS files, 46 additions / 9 deletions. No clinical wording or clinical text algorithm change, no additional coverage/source eligibility, no UI layout change beyond existing addressable warning, no new ordinary manual-output restriction.

## Proof of the original defect on immutable fa2063

Synthetic LAD acute P, positive BG, actual RPO C75 with a valid subsequent physical intervention. Edit the already-generated actual PCI text in its native textarea. Open the RPO panel and use its full clear action. `PostOcclusion.pending()===false`, actual regenerated PCI no longer contains the 75% distal finding. Native comparison review blocks both columns and cross-selection while open. Click **«Оставить ручной текст»**: old manual PCI text still contains the former RPO 75% despite the now empty structured observation. Previous guard reasons become empty. Actual button and trusted native Ctrl+C export the old 75% value. True clinical issue: a valid observation can leave the actual intervention's evidence entirely, yet a plausible retained manual text escapes the RPO guard merely because the draft is empty.

Exact negative reproducer `manual-clear-repro.cjs`, SHA-256 `07fd8fb243db40aae2d2b23c8eb2938739792aea063ca136f73f54997a44a4e4`. Raw rejected result `qa/manual-clear-exact-repro/result.json`, SHA-256 `25b85680dec723559e679eb096d776c5a54d3127e931a0d296cd9a25c0566cfc` (37,480 B), 1/1 actual reproduced, zero JS/HTTP/GENFB/ERRN. Result explicitly records `exportEvidence.bypass: true`, actual copy values and all six field outputs, structured anchor, before/after keep reasons, and comparison range selections.

## Narrow correction

- Record actual emitted observation identities separately from export proof, using the existing source-bound RPO emission evidence and only actual displayed PCI observation status. This gives provenance to the `o2` generated→manual transition (including an actual emitted partial preview) but never grants export. Do not mark an ordinary manually authored independent field merely because a later generated preview contains RPO or because that prior manual text is edited again. Exact generated-text match or normal reassembly updates/removes provenance explicitly; an already retained marker cannot be silently overwritten by a similar-looking replacement observation.
- If a manual PCI field was authored from actual displayed RPO and its own actual source identity is no longer represented by a complete currently verified observation, fail closed even after all RPO fields clear and `pending=false`. Current active RPO and all previous clinical guards still apply. Explicit «Оставить ручной текст» does not remove source provenance; normal rebuild or restoration of the actual same confirmed source (including Undo) resolves it. Conservative marker is attached to the actual generated-to-manual lineage, not a heuristic search of Russian clinical prose. Genuinely independent pre-RPO manual text and clean automatically generated outputs remain in their normal mode.
- Native guard covers button, clipboard and comparison selections; existing warning:

> Ручной текст ЧКВ сохранён для прежнего наблюдения РПО. Восстановите РПО или соберите текст заново.

  Clicking focuses the existing «↻ собрать заново» button, not an automatic overwrite or new confirmation dialog. Undo signature retains exact marker and actual source identity. No change in RPO diagnosis percentages, original KAG, LES, event order, clinical text construction or live integrations.

Initial fixed smoke `1b5350c7eca08ec50d8fe048573ec8def5d31e1e0f9555e306e9c63ab40863c6` (2,544,360 B) reproduced the identical negative-path scenario as blocked, `exportEvidence.bypass: false`; actual button, native Copy/Cut and previous comparison guards remained blocked even after «Оставить ручной текст». Exact raw result `qa/manual-clear-p1-smoke/result.json` SHA-256 `b522e27e0c00701300a6feedadbdfe141dc1b45c3ede6946f458604b0cfbf7d1` (34,628 B), no JS/HTTP/GENFB/ERRN. The final candidate `22e4...` restricts the marker to the actual generated→manual transition and exact regenerated match instead of tagging an existing independently authored manual field on every later edit. Initial fixed smoke not counted as final exact result.

## Exact targeted P1 result — completed on 22e4

**5/5 unique native groups PASS** on SHA `22e4d5df...`, zero uncaught JS/HTTP and zero hidden GENFB/ERRN/ERRS in each successful group. Actual native UI and clipboard:

1. Fully cleared structured RPO, actual manual PCI retained with «Оставить ручной текст»: all relevant clipboard paths fail closed, both comparison columns and cross-selection remain blocked, warning focuses native «↻ собрать заново»; ordinary reassembly restores exact clean output and actual copy.
2. Manual PCI authored before any RPO, including an actual later re-edit while a valid RPO preview exists, remains independent after full clear and Keep. No false source marker, actual button and native clipboard copy exact independent value.
3. Native Undo, including actual Ctrl+Z focused within the existing comparison dialog, restores precisely the original confirmed RPO source and exact manual text, then actual copy is again allowed; same-source valid editing retains established explicit manual review behavior.
4. Delete/recreate a physically new BAP with identical values and reselect it as source; all six generated clinical values, including the PCI string, are identical to the former source render, but the retained old manual observation remains blocked. Only normal native reassembly permits the newly confirmed actual source. Comparison and native clipboard paths checked.
5. Actual emitted partial preview, retained manual text, full RPO clear and full native RESET; old partial observation cannot be exported after clear, and clean reset removes retained provenance in the ordinary mode.

Exact merged raw `RPO-7-P1-RESULT.json` SHA-256 `241048c0e46fa59925a7c52bbbde5084a0fafade7f9123d17ae2ce2dccdaa434`, 118,153 B. It keeps five unique completed results with source raw hashes: original 3 successful cases `qa/export-p1b-smoke/result.json` SHA `5ec67347b827d7949c0e7bee9d992a99447905f1858554050c5d2ae52329c96f`, harness `0720abc7fab81d7ff5c9e19128f1669451c3848595cd9972b0ad83e416a8f883`; exact 2 corrected fixtures retry `qa/export-p1b-retry-native/result.json` SHA `5fee5e2c90c7ded989f5a3b8df94363e78ed87b7654936dcb6b1a286b9d461b2`, final harness `fb13e5b1b1d25fd301f84d0cac7d15b88616bce718a832f4533130b84861175c`. The two original fixture interruptions are preserved, not reclassified or counted: repeated Keep recreated its own Undo snapshot, and a legitimate intermediate comparison dialog intercepted an attempted BAP edit. First retry used an inaccessible background Undo button while dialog was open and was canceled; corrected native Ctrl+Z and actual intermediate Keep workflow reran both on **unchanged exact candidate**. No product modifications during these retries. Three already successful P1 scenarios were unchanged in the later test-only harness fixes.

Historical fa2063 rejected candidate: 27 PASS +1 test-oracle failure =28 actual directed groups (earlier planning estimate 29 was off by one; no group omitted). The inherited inverse TAP/post-BK case used default generated diagnostic PCI-reference preferences, so RPO-7 correctly blocked those dependent KAG/conclusion fields. Corrected independent-oracle version explicitly toggles both actual preferences off and on, checks independent eligible and dependent blocked fields; retains full clinical text and inherited hidden counters, no product relaxation. Entire original rejected raw and baseline25/morphology27 results preserved separately. Exact corrected 28 original directed groups +5 completed P1 =33 unique groups in final scope. Retained 187 and 150/24/78 still running; no old-pin successes counted as new-pin completion. Full integration RPO-8 and owner checks are not part of this stage.

## Reproduction

```sh
node dev/roadmap-2027-01-01/rpo/build-offline.cjs rpo7 /absolute/path/rpo7-p1.html
sha256sum /absolute/path/rpo7-p1.html
KAG=/absolute/path/rejected-fa2063.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules QA_TIMEOUT_MS=45000 \
QA_OUT=/absolute/path/rejected-probe node dev/roadmap-2027-01-01/rpo/manual-clear-repro.cjs
KAG=/absolute/path/rpo7-p1.html CHROMIUM=/absolute/path/chromium \
NODE_PATH=/absolute/path/node_modules QA_TIMEOUT_MS=45000 MATCH='^P1-' \
QA_OUT=/absolute/path/export-p1 node dev/roadmap-2027-01-01/rpo/export-qa.cjs
```

No new public feature, no live receiver, no RPO-8/integration/main/release/backups. Preserve all known earlier debts documented in `RPO-7.md` and accepted RPO-6 P1B. Full exact QA pending; no previous-pin results credited to final bytes.
