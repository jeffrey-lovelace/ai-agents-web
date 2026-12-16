# 3. Branch protection with one maintainer

Status: accepted, 2026-12-16

## Context

`main` must require a pull request, one approval and passing checks. GitHub does not let authors approve
their own pull requests, and the repository has a single maintainer, so nothing could ever be merged.

## Decision

Use two rulesets on `main`:

- `main: checks and history`: pull request, passing checks, linear history, no force push and no deletion.
  Nobody can skip it, including administrators.
- `main: review`: one approval from a code owner. Administrators can skip it, and only when merging a pull
  request.

## Consequences

- The owner can merge their own pull requests, but never with failing checks and never by pushing to `main`.
- When a second person joins, remove the bypass from `main: review`.
