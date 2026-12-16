# Review and QA findings

Confirmed findings of blocker or important severity. When one repeats, raise its count instead of adding a
row. At two, run the `retrospective` skill.

| Finding | Area | Count | Last seen | Status |
| --- | --- | --- | --- | --- |
| Inline scripts in prerendered pages blocked by the CSP | web | 1 | 2026-12-16 | Resolved: `npm run check:csp` |
| Malformed JSON answered 500 in Development | api | 1 | 2026-12-16 | Resolved: endpoint test |
| Push hook missed uncommitted changes and let the push through on its own errors | agents | 1 | 2026-12-16 | Resolved: hook fails closed |
| A requirement could be built without the owner accepting its current text | agents | 1 | 2026-12-16 | Resolved: hook, and checks in `build-next` |
| Acceptance hook blocked legitimate commands sent together | agents | 1 | 2026-12-16 | Resolved: each command is judged alone, with tests |
| Contact alert could stay silent on the first request after a quiet day | infra | 1 | 2026-12-16 | Resolved: five minute window |
| Agent instructions contradicted each other between lead and approver | agents | 1 | 2026-12-16 | Resolved in both files |
