# 4. Automatic delivery by agents

Status: accepted, 2026-12-16

## Context

The owner wants the agents to take a requirement to a finished pull request on their own, and a second lead to
judge the result.

## Decision

`lead` runs the whole flow and opens the pull request. `approver`, which took no part in the work, checks it and
adds the label `approved-by-ai` and assigns it to the owner, who gets a notice. The owner merges.

## Alternatives

- Let the approver merge: the agents use the owner's GitHub account, which cannot approve its own pull
  requests. They would have to skip the review rule with administrator rights.
- Give the approver its own GitHub App: its approval would count. It needs an account, a key to protect and a
  looser code owner rule, so it is left for when the flow has proven itself.

## Consequences

- The owner decides in one click with the evidence at hand.
- Not merging is an instruction, not a lock: the agents use the owner's account, which can skip the review rule.
  The required checks cannot be skipped by anyone.
- A new commit removes the label and the assignment, so the approver has to look again.
