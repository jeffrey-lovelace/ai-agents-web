# 4. Automatic delivery by agents

Status: accepted, 2026-12-16

## Context

The owner wants the agents to take a requirement all the way to `main` on their own, with a second lead that judges
the result, and wants to review only sensitive changes.

## Decision

1. `lead` runs the whole flow and opens the pull request.
2. `approver`, which took no part in the work, checks it and adds the label `approved-by-ai`, plus `needs-owner`
   if the change is sensitive.
3. `merge-bot.yml` looks at the changed files. It merges ordinary changes and assigns sensitive ones to the owner,
   who merges them.

Sensitive means agents, pipelines, infrastructure, dependencies, checks, security headers, legal files, prices,
personal data or cost.
The bot enforces what it can see in the files, and the approver marks the rest.

## Alternatives

- Let the approver merge: it would have to skip the review rule with administrator rights.
- A GitHub App of our own: clearer identity, but a key to protect. `GITHUB_TOKEN` expires with each run.

## Consequences

- GitHub Actions is allowed to approve pull requests, so a change to a workflow always goes to the owner.
- Merged changes reach dev by themselves. Prod waits for the owner in the `prod` environment.
- The approver is a model reading text. The required checks are the real barrier, and nobody can skip them.
- The agents use the owner's account. Not merging and not accepting requirements are instructions for
  them, not locks. A hook blocks the usual ways to add `accepted`. A separate account for the agents would be a lock.
- A new commit removes the approval, so the approver has to look again.
