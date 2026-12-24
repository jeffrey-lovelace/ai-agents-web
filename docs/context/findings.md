# Review and QA findings

Confirmed findings of blocker or important severity. When one repeats, raise its count instead of adding a
row. At two, run the `retrospective` skill.

| Finding                                                                                                       | Area   | Count | Last seen  | Status                                                                     |
| ------------------------------------------------------------------------------------------------------------- | ------ | ----- | ---------- | -------------------------------------------------------------------------- |
| Inline scripts in prerendered pages blocked by the CSP                                                        | web    | 1     | 2026-12-16 | Resolved: `npm run check:csp`                                              |
| Malformed JSON answered 500 in Development                                                                    | api    | 1     | 2026-12-16 | Resolved: endpoint test                                                    |
| Push hook missed uncommitted changes and let the push through on its own errors                               | agents | 1     | 2026-12-16 | Resolved: hook fails closed                                                |
| A requirement could be built without the owner accepting its current text                                     | agents | 1     | 2026-12-16 | Resolved: hook, and checks in `build-next`                                 |
| A hook took text or flags of something else for a command: sent together, in a pipeline, in a heredoc         | agents | 3     | 2026-12-16 | Resolved: one parser for both hooks, with tests and a [lesson](lessons.md) |
| Comment hook let `gh issue list --json comments` through, and the reader dropped the line of a review comment | agents | 1     | 2026-12-16 | Resolved: tests                                                            |
| Contact alert could stay silent on the first request after a quiet day                                        | infra  | 1     | 2026-12-16 | Resolved: five minute window                                               |
| Agent instructions contradicted each other between lead and approver                                          | agents | 1     | 2026-12-16 | Resolved in both files                                                     |
| An owner decision given with the requirement was left out of the visitor text                                 | web    | 1     | 2026-12-17 | Resolved: spec checks the account setup text                               |
| A component called new behavior that no test covered, so removing the call kept every test green | web | 3 | 2026-12-22 | Fixed again: published figures asserted as literals; retrospective due |
| Machine translations could reach prod visitors with no fluent review                                          | web    | 1     | 2026-12-17 | Resolved: `check-languages --release` in the prod deployment               |
| Home links and the router used `/en/` and `/pt/`, which Static Web Apps redirects                             | web    | 1     | 2026-12-17 | Resolved: `SiteLocationStrategy`, checked in `check-languages`             |
| A CSS token used in components was never defined, so price cards had no padding and no check failed | web | 1 | 2026-12-18 | Resolved: `--space-5` defined |
| The font swap changed line breaks on narrow screens, so the Portuguese hero shifted (CLS 0.112) | web | 1 | 2026-12-18 | Resolved: width-matched fallback fonts and stable hero rows |
| A new required request field would have broken requests from the web still live during the deploy | api | 1 | 2026-12-18 | Resolved: `Language` optional for one release, rule in the system map |
| A market comparison left out or mixed in offers against the rule the page states, which skewed its ranges | web | 3 | 2026-12-22 | Fixed again: same rule for all, mixed pages left out; retrospective due |
| Figures from a provider page were misstated: optional fee added, a total read as extra, the wrong plan | web | 3 | 2026-12-22 | Fixed: down payment, "from" totals, lowest published price; retrospective due |
| Focus was moved to a field that was still disabled, so restarting the demo chat lost the keyboard | web | 1 | 2026-12-24 | Resolved: focus after the render, with a spec |
