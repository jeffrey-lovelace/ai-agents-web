# ai-agents-web

Website of a business that builds custom AI agents and automation for small companies.
Angular 22 prerendered site, ASP.NET Core (.NET 10) API, Azure with Bicep, GitHub Actions.

## Read first

1. `.claude/rules/engineering.md`: the rules every agent enforces.
2. `docs/context/system-map.md`: what exists, where it lives and how it connects.
3. `docs/context/lessons.md`: what already went wrong here and how to avoid it.

Then read only what the task needs: `docs/adr/` (decisions), `docs/brand/README.md` (visual
identity), `docs/specification.md` (scope), `docs/manual-steps.md` (pending Azure setup).

## Commands

| Where | Command | Use |
| --- | --- | --- |
| `web/` | `npm start` | Site at http://localhost:4200 |
| `web/` | `npm run lint && npm run format:check && npm test` | Checks |
| `web/` | `npm run build && npm run check:csp` | Build, then check it against the CSP |
| `web/` | `npm run icons` | Rebuild the icon sprite after editing `scripts/icons.json` |
| `api/` | `dotnet run --project src/AiAgentsWeb.Api` | API at http://localhost:5080 |
| `api/` | `dotnet format --verify-no-changes && dotnet test` | Checks |
| root | `node scripts/check-no-emoji.mjs` | No-emoji rule |

## Agents

`lead` coordinates `requirements-analyst`, `software-architect`, `ux-ui-designer`, `developer`,
`code-reviewer` and `qa-engineer`. For work that spans several roles, start with
`claude --agent lead` or ask for the lead. For a small change, use one agent or none.

## After each task

Follow `.claude/rules/learning.md`: record what was learned, so the next task starts from it.
