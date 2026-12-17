# 7. Work goes to develop, and releases to main

Status: accepted, 2026-12-16

## Context

Each merge to `main` went to dev and then waited for approval to go to prod, so several changes could not be tried
together and released as one. The owner asked for a `develop` branch that is sent to `main` for production.

## Decision

- Pull requests go to `develop`, which is the default branch. They are squashed, and a merge deploys to dev.
- A release is a pull request from `develop` to `main`. Only the owner merges it. It deploys to prod, which still
  waits for approval.
- Releases use a merge commit, so `main` allows them and no longer requires a linear history.
- `develop` has the two rulesets of [ADR 3](0003-branch-protection-with-one-maintainer.md), with linear history.
- The merge bot of [ADR 4](0004-automatic-delivery-by-agents.md) acts only on pull requests to `develop`.
- An urgent fix goes to `main` with its own pull request, and then to `develop` with another.

## Alternatives

- Only `main`, with approval before prod: simpler, but each change is released alone or waits behind another.
- Squash the releases: `main` and `develop` would not share history, and old changes would come back as conflicts.
- Tags for the releases: no second branch, but the owner asked for one.

## Consequences

- One more step for each release, and finished work stays out of prod until somebody opens it.
- `Closes #N` closes an issue when the work reaches `develop`, before visitors see it.
- `main` accepts both ways of merging, so squashing a release by mistake is possible. GitHub cannot tell them apart.
- A forgotten copy of an urgent fix can be undone by the next release.
