# Computing curriculum review

This records the computing portion of the English Immersion final QA. The six domain packs contain 355 stable topics, 101 legacy lesson overlays, and 11,446 authored field mappings. A stable topic that links to an earlier lesson can carry only catalogue or module titles in its own row. Its prose appears in the legacy lesson overlay. The structural audit checks exact Chinese source keys, source coverage, and preservation of marked code and math spans across the packs. Those checks provide evidence about structure and traceability.

| Domain | Stable topics | Legacy overlays | Authored fields |
| --- | ---: | ---: | ---: |
| Programming | 60 | 9 | 1,552 |
| Computer Systems | 65 | 23 | 1,952 |
| Artificial Intelligence | 80 | 20 | 2,715 |
| Software Engineering | 51 | 17 | 1,605 |
| Applied Computing | 50 | 28 | 2,485 |
| Security and Research | 49 | 4 | 1,137 |

## Core definition and linked-lesson pass

One source and English field pair was checked for each of the **355 stable IDs**. This includes 278 standalone core definitions or conditions, 73 fields from linked lessons, one excerpt from A01’s dedicated edition, and three linked excerpts whose scope was narrower than the named topic. For Linux, REST architecture, and database integration, the corresponding legacy passages cover permission simulation, HTTP API contracts, and modeled persistence respectively. Their broader named concepts still need a fuller review. The ledger gives the original topic ID, lesson containing the source, scope, and exact source and English field digests. [355 topic review records](QA_COMPUTING_TOPICS.csv) · [A01 field parity](A01_FIELD_PARITY.csv)

This pass added 11 English-only clarifications. The revisions distinguish inheritance from behavioral substitution, describe compiler targets beyond machine code, name the logit for the binary cross-entropy derivative, state queue conditions for A*, distinguish terminal from nonterminal Q-learning targets, qualify the steepest-ascent interpretation of a nonzero gradient, and explain span under unit-cost operations. The remaining refinements distinguish the network simulation from real TLS traffic, separate signature verification from identity attribution, place event schema evolution in the event contract, and name the weighted proportional, integral, and derivative contributions of a PID controller. [Python type system](https://typing.python.org/en/latest/spec/concepts.html) · [LLVM language reference](https://llvm.org/docs/LangRef.html) · [Reinforcement Learning: An Introduction](http://incompleteideas.net/book/the-book-2nd.html) · [NIST Digital Signature Standard](https://csrc.nist.gov/pubs/fips/186-5/final)

## Paired review and earlier corrections

The following IDs identify individual original and English fields compared during this pass. Formula syntax, examples, options and answer tokens remain in the original curriculum. Where a technical assumption was implicit in the Chinese source, the English formulation now makes the condition explicit.

- Programming. In `k-7a880ba81e32`, distinguish Unicode code points from a displayed character and from encoded bytes. In `k-0f05b0cce91f`, clarify that `next()` resumes until a yield or exhaustion. In `k-9fc3945f4df2`, specify that Python's iterator protocol requires `iter(iterator)` to return the same iterator and requires continued `StopIteration` after exhaustion. [Python sequence and iterator types](https://docs.python.org/3/library/stdtypes.html#iterator-types)
- Computer Systems. In `k-cd4537a97123`, restrict the representation description to finite values and state the necessary and sufficient condition for a terminating base-2 fraction. In `k-a950e7b7e641`, state the single-instance resource assumption for the cycle argument. In `k-7d4986f04470` and `k-292fc4c3ebf3`, distinguish byte streams from line-oriented programs and accepted sockets from the listening socket. In `a10-ip-subnet`, identify dotted decimal and 4-byte width as IPv4-specific. In `a05-cpu-cycle`, distinguish clock rate from retired instructions. In `a11-devices`, distinguish local flooding and router forwarding in the model. In `a14-tcp`, clarify the byte-stream meaning of the acknowledgment. [Python floating-point explanation](https://docs.python.org/3/tutorial/floatingpoint.html) · [POSIX pipe](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pipe.html) · [Python socket API](https://docs.python.org/3/library/socket.html#socket.socket.accept) · [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293) · [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021)
- AI. In `k-d299c1d93b22`, tie single-forward-pass inference to the lesson example. In `k-06f0c3f2e9d2`, explain why overlapping training sets produce dependent cross-validation scores and why a separate selection/evaluation protocol is used. In `k-4f3a0ab8ffe4`, scope the separate PyTorch environment to this course's example. [Nested cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html) · [PyTorch autograd](https://docs.pytorch.org/docs/stable/autograd.html)
- Software. In `k-7a48d168eef2`, describe metrics broadly enough to include measured quantities as well as aggregate counts and elapsed times. Preserve trace ID and span terminology. [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/)
- Applied Computing. In `k-18dc6d89df55`, attribute the accumulator to the loop. In `k-88cd833ec42f`, define the zero-input case before normalization. In `k-73ad252fb2c7` and `k-973542117170`, clarify Unity's component model and distinguish the C# method declaration from overload identity. In `k-64d9c29d15fc`, state the consequence of missing a hard real-time deadline. In `k-f83593e899a9`, name the estimated state and the two uncertainty terms in the measurement correction. In `k-74f74b2295b6`, specify pure-state amplitudes and the measurement basis. [Unity GameObjects](https://docs.unity3d.com/Manual/GameObjects.html) · [C# method signatures](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/methods) · [IBM Quantum measurement](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
- Security and Research. In `k-11519174c76e`, define ABAC by decisions over attributes. In `k-3cb614ed175b`, state differential privacy as a property of a randomized mechanism quantified over neighboring inputs and output events. The teaching frame remains defensive and uses synthetic data. [NIST SP 800-162](https://csrc.nist.gov/pubs/sp/800/162/upd2/final) · [NIST SP 800-226](https://csrc.nist.gov/pubs/sp/800/226/final)

## Independently checked examples

Using Python's standard library, recalculate results from the stated inputs without invoking Nico's graders. This is a cross-check of selected exercises and worked examples rather than a second execution of the production code.

| Stable or legacy ID | Independent result |
| --- | --- |
| `k-7a880ba81e32`, `k-0f05b0cce91f`, `k-9fc3945f4df2` | A decomposed accent example has two code points and three UTF-8 bytes. The generator yields 2, 3, and 5, sums to 10 on a fresh run, and returns itself from `iter`. |
| `a10-ip-subnet`, `a14-tcp`, `k-4a35f3095184` | IPv4 /28 admits 14 usable host addresses by the lesson convention. The RFC 3021 /31 case has two endpoints. Three bytes starting at 101 imply ACK 104. In the lesson's congestion window model, min(10, 6) minus 4 leaves 2 MSS. |
| `k-a6c1950517e3`, `k-e0f6db5129ce` | A fixed cluster of 5, 7, or 9 nodes needs 3, 4, or 5 votes respectively. Enumerated quorums intersect for all three examples. |
| `k-4c987da02542`, `ml-bias-reg` | VAE reconstruction sample plus Gaussian KL is about 2.92685, while analytic expected reconstruction is 1.30 in the worked example. Independent Cartesian averaging reproduces MSE 14 and 9 in the two bias–variance examples. |
| `k-40a5551cd1da`, `k-4f36751cd6f1` | The 1,250-request SLO example allows 3 failures, requires 1,247 successes and is over budget by 1 at an observed success rate of .9968. A 15-minute recovery misses the 10-minute RTO, while 3 minutes of lost data meets the 5-minute RPO. |
| `k-f83593e899a9`, `k-74f74b2295b6` | The scalar observation gives gain 2/3, posterior position 6, and variance 2/3. Complex arithmetic reproduces normalized probabilities and gives P(0)=1/4 at phase 2π/3 with the second Hadamard. |
| `k-3cb614ed175b`, `k-bd9b81be9853`, `k-6291cab60fbf` | Laplace scales 4 and 1, pure-DP composition bound 1.1, worked fairness rates (.4, .8, .3), PPVs 1/2 and 4/5, and Bonferroni thresholds .0125 and .01 match the inputs. |

## Coverage boundary

The field ledger records one paired excerpt per stable ID, in addition to the corrections and selected independently reproduced cases above. Structural verification covered the six packs. Additional review is required for the other fields on each page, demonstrations, further exercise results, and individual citation verification. No draft or mastery status was promoted on the strength of this work.
