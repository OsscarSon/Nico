# Nico Academy 2.1 Final QA

PR #26 remains open for independent review. This report records review evidence and the release gaps.

| Phase | Verified scope | Release work remaining |
| --- | --- | --- |
| E0 | English course catalogue, original path catalogue and maps, study and backup controls, module headings, knowledge graph and prerequisite descriptions. | Remaining old tool copy, model-supplied labels, and stored historical text. |
| E1 | All 4,519 stored entries checked structurally, yielding 4,515 searchable senses. 2,431 senses reviewed for meaning and usage, 129 revised. Dictionary cache moved to version 4. | 2,084 senses require semantic review. Some citation responses could not be verified. |
| E2 | Offline source-aligned translation and formula identity, scoped term lookup, sentence breakdown, and separated language and technical feedback are exercised by browser and unit tests. Localized the Tutor and Prompt Lab shells. | Live-provider behavior and native mobile selection or accessibility testing. |
| E3 | One core or linked passage was compared for all 604 stable topics. Advanced workbench and algorithm models use localized view fields. Added copy for the 29 independent mathematics and statistics experiments, and English UI for selected legacy simulators. | Complete field-level review of all lessons, including proofs, examples, answers and code. Some equipment and training simulations still have mixed-language model output and report values. The A15–A17 interaction internals retain original strings. |
| E4 | Protected source and art fingerprints retained. Reviewed UI revisions use newly pinned exact hashes. | Independent content sign-off, native devices, and live-service verification. |

## Academic review

- 249 quantitative topics received a source-paired core definition or conditions check. Selected examples and calculations were verified with independent computations. [Quantitative review](QA_QUANTITATIVE.md)
- 355 computing topics received a source-paired review of a core definition or linked passage. Three narrower linked passages are labeled as such. [Computing review](QA_COMPUTING.md) · [Computing excerpt hashes](QA_COMPUTING_TOPICS.csv)
- One documented passage for each topic does not account for every definition, derivation, example, reference or assessment. Complete field-level review remains open. [604-topic review ledger](FINAL_TOPIC_REVIEW.csv)
- Full structure and partial lexical semantics have separate statuses. The four consolidated senses retain older links and bookmarks. [Dictionary report](FINAL_VOCAB_REVIEW.md) · [4,515-sense review ledger](FINAL_VOCAB_REVIEW.csv)

## Verification

- The original failing `check` job on cb57f0b was reproduced. It reported outdated hashes for the localized simulator implementations. Exact hashes were updated for the reviewed display revisions, retaining the artwork, protected behavior checks and all prior assertions. The subsequent dc300d8 GitHub run passed both jobs. Follow-up UI revisions have their own pinned hashes.
- `npm run build` passed on the new QA code. The focused P2, P2 Final and P3-A protection suites passed all 17 tests after the last pins were recorded. An earlier local full suite passed 906 of 908 tests with only two outdated UI hash assertions failing. Both GitHub jobs subsequently passed on 4bb6622, including all 908 Vitest cases, the P4 verifier, the build and the Immersion browser job. See the checks page for the latest revision.
- The Immersion production browser run passed at 1440, 390 and 360px. It checked reading and vocabulary, formula-preserving translation, keyboard and touch selection, offline lookup, and the AI-off path. A separate intercepted service verified explicit requests for Simplify, Translate and Explain, literal output, cache reuse and clearing, and separate technical and English feedback. The independent Prompt Lab and Tutor smoke also passed in the intercepted AI-on and AI-off configurations.
- Browser runs passed the core lesson and legacy Academy paths, Foundation A06–A08, networking, web, security, the P2 layouts and compatibility flows, intermediate routes, legacy hardware, the spreadsheet path and the three P3-B projects. The modern Academy test passed 15 groups across the three viewports, covering curriculum filters, prerequisite self-ratings, continuing study, several lab inputs and original saved progress.
- Across the complete run and targeted reruns, 27 browser scripts passed before the final Data Science and Machine Learning rerun. That rerun reached the 1440, 390 and 360px checks, all 87 topic routes, four exported projects and three model workflows. The follow-up fixes English prompt, hint and grading feedback in both sets of Python assessments. Native devices and a real AI provider were outside the completed checks.
- The review build directly references approximately 1.91 MB of JavaScript and CSS, or 677 kB gzipped. This is a build-size measurement, not a device-load timing. Browser assertions verify that Home does not fetch vocabulary data.

[Browser screenshots from the successful GitHub run](https://github.com/OsscarSon/Nico/actions/runs/48745824902/artifacts/16500523309)

[Surface coverage](SURFACE_COVERAGE.csv) · [Previous E0–E4 checkpoint](CONTINUATION.md) · [GitHub checks](https://github.com/OsscarSon/Nico/pull/26/checks)
