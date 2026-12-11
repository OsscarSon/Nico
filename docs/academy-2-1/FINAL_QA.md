# Nico Academy 2.1 Final QA

PR #26 remains open for independent review. This report records review evidence and the release gaps.

| Phase | Verified scope | Release work remaining |
| --- | --- | --- |
| E0 | English course catalogue, original path catalogue and maps, study and backup controls, module headings, knowledge graph and prerequisite descriptions. | Remaining old tool copy, model-supplied labels, and stored historical text. |
| E1 | All 4,519 stored entries checked structurally, yielding 4,515 searchable senses. 1,222 senses reviewed for meaning and usage, 42 revised. Dictionary cache moved to version 4. | 3,293 senses require semantic review. Some citation responses could not be verified. |
| E2 | Offline source-aligned translation and formula identity, scoped term lookup, sentence breakdown, and separated language and technical feedback are exercised by browser and unit tests. Localized the Tutor and Prompt Lab shells. | Live-provider behavior and native mobile selection or accessibility testing. |
| E3 | One core or linked passage was compared for all 604 stable topics. Advanced workbench and algorithm models use localized view fields. Added copy for the 29 independent mathematics and statistics experiments, and English UI for selected legacy simulators. | Complete field-level review of all lessons, including proofs, examples, answers and code. Some equipment, training, and legacy simulations still have mixed-language model output and report values. |
| E4 | Protected source and art fingerprints retained. Reviewed UI revisions use newly pinned exact hashes. | Complete remaining browser failures, rerun the consolidated suite, and repeat independent QA before release. |

## Academic review

- 249 quantitative topics received a source-paired core definition or conditions check. Selected examples and calculations were verified with independent computations. [Quantitative review](QA_QUANTITATIVE.md)
- 355 computing topics received a source-paired review of a core definition or linked passage. Three narrower linked passages are labeled as such. [Computing review](QA_COMPUTING.md) · [Computing excerpt hashes](QA_COMPUTING_TOPICS.csv)
- One documented passage for each topic does not account for every definition, derivation, example, reference or assessment. Complete field-level review remains open. [604-topic review ledger](FINAL_TOPIC_REVIEW.csv)
- Full structure and partial lexical semantics have separate statuses. The four consolidated senses retain older links and bookmarks. [Dictionary report](FINAL_VOCAB_REVIEW.md) · [4,515-sense review ledger](FINAL_VOCAB_REVIEW.csv)

## Verification

- The original failing `check` job on cb57f0b was reproduced. It reported outdated hashes for the localized simulator implementations. Exact hashes were updated for the reviewed display revisions, retaining the artwork, protected behavior checks and all prior assertions. The subsequent dc300d8 GitHub run passed both jobs. Follow-up UI revisions have their own pinned hashes.
- `npm run build` passed on the new QA code. The focused P2, P2 Final and P3-A protection suites passed all 17 tests after the last pins were recorded. An earlier local full suite passed 906 of 908 tests with only two outdated UI hash assertions failing. Full current-head results are tracked on GitHub.
- Browser smoke uses the production preview for the app and a separately intercepted endpoint for the AI service. Native hardware and a real AI provider have not been verified.

[Surface coverage](SURFACE_COVERAGE.csv) · [Previous E0–E4 checkpoint](CONTINUATION.md) · [GitHub checks](https://github.com/OsscarSon/Nico/pull/26/checks)
