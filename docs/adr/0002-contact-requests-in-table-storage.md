# 2. Contact requests in Table Storage

Status: accepted, 2026-12-16

## Context

A contact request is a possible customer and cannot be lost. No email provider has been chosen.

## Decision

Store each request in Azure Table Storage, reached with the managed identity of the API. Account keys are
turned off.

## Alternatives

- Send an email only: a failure or a spam filter would lose the request.
- SQL database: more cost and upkeep than a list of requests needs.

## Consequences

- There is no password to keep or rotate.
- Nobody gets a notice yet: requests must be read in the Azure portal. An email notice can be added later
  without changing the endpoint.
- The table holds personal data. A retention period still has to be decided.
