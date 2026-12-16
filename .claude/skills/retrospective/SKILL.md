---
name: retrospective
description: Turns repeated review and QA findings into better checks, rules and agent instructions. Use when a finding in docs/context/findings.md reaches two occurrences, after a difficult task, or when the user asks the agents to improve.
---

# Retrospective

1. Read `docs/context/findings.md`, `docs/context/lessons.md`, the notes in `.claude/agent-memory/` and
   the findings of the current task.
2. Pick the open findings with a count of two or more, plus any blocker. If there are none, say so and stop.
3. For each one, find why the instructions allowed it: missing, unclear, not read, or not checkable.
4. Choose the strongest fix that fits:
   1. A lint rule, test or CI check.
   2. A rule in `.claude/rules/`, with the reason in a few words.
   3. One line in the file of the agent that should have caught or avoided it.
   Rewrite an existing line before adding a new one. Remove duplicates.
5. Test the fix against the original case: would it have been caught? If not, go back to step 4.
6. Mark the finding as `resolved` in `findings.md` and link the check or rule.
7. Move agent memory that helps everyone to `lessons.md`. Delete lessons that a check now enforces and
   notes that are no longer true.
8. Show the user the diff of the instructions, with one reason per change. They reach `develop` in a pull
   request that the owner reviews.

Follow the limits in `.claude/rules/learning.md`: add or sharpen, and never weaken a rule, widen
permissions or turn off a check.
