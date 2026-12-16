# 3. Branch protection with one maintainer

Status: accepted, 2026-12-16

## Context

`main` must require a pull request, one approval and passing checks. GitHub does not let authors approve their own
pull requests, and the agents work with the account of the only maintainer.

## Decision

Use two rulesets on `main`:

- `main: checks and history`: pull request, passing checks, no high CodeQL alerts, linear history, no force push
  and no deletion. Nobody can skip it, including administrators.
- `main: review`: one approval. The merge bot gives it (see [ADR 4](0004-automatic-delivery-by-agents.md)).
  Administrators can skip it, and only when merging a pull request, which is how the owner merges.

## Consequences

- Nothing reaches `main` with failing checks or through a direct push.
- The approval does not have to come from a code owner, or the bot could not merge. `CODEOWNERS` only asks for
  the owner's review.
