# Independent review and regression fixes

A fresh read-only reviewer examined the entire implementation, including uncommitted source, against the full MVP specification. It was given only the neutral demo requirements, not private project references. It did not mutate the database or containers.

## Findings closed

| Finding                                                   | Cause and fix                                                                                                         | Regression evidence                                                                                   |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Dirty status stayed on after save                         | JSONB reordered object properties; compare schema-normalized content                                                  | Unit test fails with raw stringify, passes with normalized comparison; browser save/drag/reload       |
| Clearing a stage label threw during rendering             | Strict parse ran on an intentionally incomplete draft; use safeParse and mark invalid drafts dirty                    | Empty-label unit test RED then GREEN; real browser clears/restores label with no page errors          |
| Old workspace response could replace current canvas       | load/save/401 handling lacked a workspace generation boundary; discard old-generation results                         | Browser holds Owner PUT, signs out/in as Harbor, then releases old response and checks Harbor remains |
| Saving lost newer edits                                   | Response reset the whole editor; retain a changed draft while advancing saved baseline/revision                       | Browser types a new draft while PUT is pending and verifies draft remains unsaved                     |
| Old canvas source name could show new revision metrics    | Report matched node ID without matching canvas revision; reject mismatched revision, clear metrics and request Reload | Browser delivers a different report revision and verifies explicit message plus unknown totals        |
| Initial storage error was invisible after login           | Authenticated page hid login-only error; surface workspace load error in studio                                       | Browser returns canvas 503 after login, sees alert and successfully reloads                           |
| Conversion existed in report but lacked a visible summary | Add sales conversion from the already tested weighted rate                                                            | Browser assertion initially fails for absent element, then passes with real percentage                |

The reviewer reported no additional concrete isolation, private-key exposure or arithmetic defect in the examined paths. This is a scoped engineering review, not security certification. Fault injection is confined to tests; portfolio screenshots show the real application's supported synthetic scenarios, not mocked successful flows.

## Dependency fix review — 2026-10-31

A fresh reviewer inspected the local MIT deepmerge fix, override resolution, lockfile, Docker vendor copy, audit gate and actual build callers. The demonstrated prototype-poisoning path is fixed with own-property definition. Review feedback removed a residual extraneous lock entry and expanded NFT coverage from static require (which does not use glob) to dynamic require (which does). Real archive and glob cancellation/listing checks were added. No product/UI behavior was changed.
