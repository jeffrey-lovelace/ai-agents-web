<img src="web/public/brand/logo.svg" width="300" alt="Agentes a medida">

Website of a business that builds custom AI agents and automation for small and medium companies.

| Folder | Contents |
| --- | --- |
| [`web/`](web) | Angular site, prerendered |
| [`api/`](api) | ASP.NET Core API on .NET 10, for the contact form |
| [`infra/`](infra) | Bicep templates for Azure, dev and prod |
| [`docs/`](docs) | Specification, decisions, visual identity and guides |
| [`.claude/`](.claude) | Claude Code agents, rules and skills |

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
