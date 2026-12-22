# 9. Anonymous funnel counters in Table Storage

Status: accepted, 2026-12-22

## Context

The owner cannot see where visitors drop off
([issue 32](https://github.com/jeffrey-lovelace/ai-agents-web/issues/32)). The count must use no cookie,
identifier or third-party script. The storage account already raises an email on every successful `InsertEntity`
([ADR 5](0005-contact-notice-with-azure-monitor.md)).

## Decision

The browser sends an event, a language and a coarse source, each from a closed list, to `POST /api/funnel`.
The table `FunnelCounts` of the same account holds one row per UTC day, language and source, with a counter per
event: at most 12 rows a day. An increment reads the row and writes it back with its ETag.

A row is never inserted. A missing one is created with `InsertOrMergeEntity` without counters, which changes
nothing if it exists, and counted with `UpdateEntity`. Azure
[reports these as their own operations](https://learn.microsoft.com/rest/api/storageservices/storage-analytics-logged-operations-and-status-messages),
apart from `InsertEntity`, so the alert stays as it is. A test runs the real client and fails on a `POST`.

The visitor's address only keys the rate limit in memory. The owner reads the counts with a script and their own
Azure sign-in; the API has no way to read them.

## Alternatives

- Third-party analytics: needs its script and origin in the CSP.
- A second storage account: keeps the alert untouched by construction, but is one more resource and endpoint.
- Narrow the alert: its metric has no dimension for the table.
- One row per event, inserted: simple, but sends an email each time and grows without bound.

## Consequences

- Anyone can send counts within the rate limit, so they show trends, not exact numbers.
- A count is lost when the table fails, or after 8 conflicts with another instance.
- Any new writer to this account must avoid `InsertEntity` too. The spend ledger of the demo
  ([ADR 8](0008-live-demo-agent-on-foundry.md)) still adds the row of each day with it, so it can send one false
  notice a day until it changes.
