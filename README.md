<img src="web/public/brand/logo.svg" width="300" alt="Agentes a medida">

Website of a business that builds custom AI agents and automation for small and medium companies.

| Folder | Contents |
| --- | --- |
| [`web/`](web) | Angular site, prerendered |
| [`api/`](api) | ASP.NET Core API on .NET 10, for the contact form |
| [`infra/`](infra) | Bicep templates for Azure, dev and prod |
| [`docs/`](docs) | Specification, decisions, visual identity and guides |
| [`.claude/`](.claude) | Claude Code agents, rules and skills |

## Built by a team of AI agents

Nine specialized [Claude Code agents](.claude/agents) take a GitHub issue to an open pull request: product
strategist, requirements analyst, architect, UX designer, developer, code reviewer, QA engineer, lead and approver.

- **Independent approval.** The approver did not take part in the work, and no agent merges. A bot merges ordinary
  changes, and sensitive ones wait for the owner.
- **Model by task.** Each issue carries a label with the model that works on it: small, mid or strongest.
- **Rules enforced by code.** [Hooks](.claude/hooks) and CI check every change.
- **Spending limits.** The API of the [demo agent on Azure AI Foundry](docs/adr/0008-live-demo-agent-on-foundry.md)
  has visitor limits and a daily budget, and reserves the worst-case cost before each model call.

## Run it

You need Node.js 24 and the .NET 10 SDK. Use one terminal for each part:

```bash
cd web && npm ci && npm start
cd api && dotnet run --project src/AiAgentsWeb.Api
```

Open http://localhost:4200.

## Find your way

- [Change something](docs/contributing.md), including the site text and prices
- [Finish the Azure setup](docs/manual-steps.md)
- [Visual identity](docs/brand/README.md)
- [How the system works](docs/context/system-map.md) and [why](docs/adr)
- [Report a vulnerability](SECURITY.md)

All rights reserved. See [LICENSE](LICENSE).
