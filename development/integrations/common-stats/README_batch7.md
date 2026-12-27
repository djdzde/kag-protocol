# Batch 7 common-receiver drafts — do not deploy as-is

`Code_4.32_historical_reference.gs` is the latest **located**, owner-provided 11 Dec source, not a verified current deployment. It routes unknown POST `t` to openings. `Code_batch7_candidate.gs` is an isolated proposed merge. Before any live use, retrieve the deployed current script and spreadsheet schema, merge only relevant branches and test in a copy. Preserve current formulas, charts, Telegram triggers, versions and permissions. Do not copy over the production script wholesale.

Generator sends `t:u` only when GET `?a=cap` explicitly returns `updateFailures:1`; it sends numeric metrics only with `caseMetrics:1`. Without those flags, legacy behavior remains and new data is intentionally not collected. The candidate event counters are on the new `Обновления` tab and case-metric counters on new `Метрики Batch 7` tab until the current `Итоги` layout can be verified. No personal data or protocol text should be added.
