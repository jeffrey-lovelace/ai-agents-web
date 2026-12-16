@AGENTS.md

## Claude Code

- The files in `.claude/rules/` load by themselves, the ones of each area when you touch it. Do not open them
  again.
- Use an agent only when its role or a separate context pays off: each one starts from zero. For a small
  change, work directly. For work that spans several roles, start with `claude --agent lead`.
- The lead takes a requirement to an open pull request on its own, and `approver` judges it.
  A bot merges ordinary changes and assigns sensitive ones to the owner. No agent merges.
- Every issue has one label with the model that works on it. The agent that writes the requirement proposes it
  with a one-line reason, and the owner can change it:
  `model:haiku` for small mechanical changes, `model:sonnet` for normal features, `model:opus` for architecture
  or complex work. `lead` starts the agents of that ticket with it, except `approver`.
  Without a ticket, each agent uses the `model` in its file.
- Hooks in `.claude/hooks/` format web files and run the checks before `git push`. Do not bypass them.
- Send broad searches to the `Explore` agent, so that only the answer reaches this conversation.
- Start a new conversation with `/clear` for an unrelated task. What matters is in `docs/context/`.
