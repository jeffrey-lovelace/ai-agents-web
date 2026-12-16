@AGENTS.md

## Claude Code

- The files in `.claude/rules/` load by themselves, the ones of each area when you touch it. Do not open them
  again.
- Use an agent only when its role or a separate context pays off: each one starts from zero. For a small
  change, work directly. For work that spans several roles, start with `claude --agent lead`.
- Send broad searches to the `Explore` agent, so that only the answer reaches this conversation.
- Start a new conversation with `/clear` for an unrelated task. What matters is in `docs/context/`.
