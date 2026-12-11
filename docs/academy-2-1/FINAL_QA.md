# Nico Academy 2.1 Final QA

PR #26 remains open for independent review. This report records review evidence and the release gaps.

| Phase | Verified scope | Release work remaining |
| --- | --- | --- |
| E0 | English course catalogue, original path catalogue and maps, study and backup controls, module headings, knowledge graph and prerequisite descriptions. | Remaining old tool copy, model-supplied labels, and stored historical text. |
| E1 | All 4,519 stored entries checked structurally, yielding 4,515 searchable senses. 4,515 senses reviewed for meaning and usage, 287 revised. Dictionary cache moved to version 4. | Some citation responses and the fit of individual citations remain unverified. |
| E2 | Offline source-aligned translation and formula identity, scoped term lookup, sentence breakdown, and separated language and technical feedback are exercised by browser and unit tests. Localized the Tutor and Prompt Lab shells. | Live-provider behavior and native mobile selection or accessibility testing. |
| E3 | One core or linked passage was compared for all 604 stable topics. Advanced workbench and algorithm models use localized view fields. Added copy for the 29 independent mathematics and statistics experiments, and English UI for selected legacy simulators. | Complete field-level review of all lessons, including proofs, examples, answers and code. Some equipment and training simulations still have mixed-language model output and report values. A15–A17 retain the original simulated protocol payloads alongside English controls and explanations. |
| E4 | Protected source and art fingerprints retained. Reviewed UI revisions use newly pinned exact hashes. | Independent content sign-off, native devices, and live-service verification. |

## Academic review

- 249 quantitative topics received a source-paired core definition or conditions check. Selected examples and calculations were verified with independent computations. [Quantitative review](QA_QUANTITATIVE.md)
- 355 computing topics received a source-paired review of a core definition or linked passage. Three narrower linked passages are labeled as such. [Computing review](QA_COMPUTING.md) · [Computing excerpt hashes](QA_COMPUTING_TOPICS.csv)
- One documented passage for each topic does not account for every definition, derivation, example, reference or assessment. Complete field-level review remains open. [604-topic review ledger](FINAL_TOPIC_REVIEW.csv)
- The semantic ledger records a review for every effective sense, separately from structural and citation checks. The four consolidated senses retain older links and bookmarks. [Dictionary report](FINAL_VOCAB_REVIEW.md) · [4,515-sense review ledger](FINAL_VOCAB_REVIEW.csv)

## Verification

- The release check on `7c63d27` stopped at ESLint because the A16 browser assertion used Node's `Buffer` without an explicit import. Commit `152a503` imports it from `node:buffer` and retains the request body byte-length assertion. Targeted ESLint passed. The next CI run reached Vitest and identified outdated protection hashes. The four A15–A17 simulator files now have exact revision pins in the existing fixture. The original protection assertions, grading sources, and artwork remain intact.
- The release rerun of `npm run smoke:web` passed all 364 checks at 1440, 390, and 360px. It exercised both themes, keyboard and touch controls, no horizontal overflow, original HTTP payload and byte length, and the DNS cache event log. The two GitHub jobs are recorded on the PR checks page.
- A18–A20 now have English simulator instructions, controls, status, event logs, and feedback, including screen-reader status. Their public password samples, derived verifier bytes, read-only message evidence, and original backup data stay in the existing state model. Targeted ESLint and all 25 tests in the four focused security suites passed. The A18–A20 browser run passed all 272 checks at 1440, 390, and 360px.
- The original failing `check` job on cb57f0b was reproduced. It reported outdated hashes for the localized simulator implementations. Exact hashes were updated for the reviewed display revisions, retaining the artwork, protected behavior checks and all prior assertions. The subsequent dc300d8 GitHub run passed both jobs. Follow-up UI revisions have their own pinned hashes.
- `npm run build` passed on the new QA code. The focused P2, P2 Final and P3-A protection suites passed all 17 tests after the last pins were recorded. An earlier local full suite passed 906 of 908 tests with only two outdated UI hash assertions failing. Both GitHub jobs subsequently passed on 4bb6622, including all 908 Vitest cases, the P4 verifier, the build and the Immersion browser job. Both checks also passed on 9c549f7. At the user’s request, the final saved batch was submitted without another local full rerun.
- The Immersion production browser run passed at 1440, 390 and 360px. It checked reading and vocabulary, formula-preserving translation, keyboard and touch selection, offline lookup, and the AI-off path. A separate intercepted service verified explicit requests for Simplify, Translate and Explain, literal output, cache reuse and clearing, and separate technical and English feedback. The independent Prompt Lab and Tutor smoke also passed in the intercepted AI-on and AI-off configurations.
- Browser runs passed the core lesson and legacy Academy paths, Foundation A06–A08, networking, web, security, the P2 layouts and compatibility flows, intermediate routes, legacy hardware, the spreadsheet path and the three P3-B projects. The modern Academy test passed 15 groups across the three viewports, covering curriculum filters, prerequisite self-ratings, continuing study, several lab inputs and original saved progress.
- All 28 browser scripts passed across the main run and targeted reruns. On 9c549f7, Data Science and Machine Learning passed at 1440, 390 and 360px, opened all 87 topic routes at 390px, and verified four projects with generated reports. It also executed real NumPy, Pandas, Polars, Matplotlib, Seaborn and scikit-learn in Chromium, and graded a submitted Python solution. Both Python assessment sets use English prompts, hints and feedback. Native devices and a real AI provider remain unverified.
- The review build directly references approximately 1.91 MB of JavaScript and CSS, or 677 kB gzipped. This is a build-size measurement, not a device-load timing. Browser assertions verify that Home does not fetch vocabulary data.

The release review leaves remaining copy in other legacy activities, the full field-level academic audit, individual citation verification, native mobile selection and accessibility checks, and live AI provider verification open. Original teaching text, learner-entered content, and simulated protocol payloads can still contain Chinese.

[Desktop and mobile browser screenshots](https://github.com/OsscarSon/Nico/actions/runs/48793324171)

[Surface coverage](SURFACE_COVERAGE.csv) · [Previous E0–E4 checkpoint](CONTINUATION.md) · [GitHub checks](https://github.com/OsscarSon/Nico/pull/26/checks)
