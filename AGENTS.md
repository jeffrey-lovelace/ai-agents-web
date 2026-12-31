# ai-agents-web

Website of a business that builds custom AI agents and automation for small companies.
Angular 22 prerendered site, ASP.NET Core (.NET 10) API, Azure with Bicep, GitHub Actions.

## Rules

Everything written in the repository or on GitHub is in English, including pull requests, reviews and
comments. The text visitors read is written in Spanish first, then translated to English and Portuguese
(of Brazil) in the same pull request. Answer the user in their language.

`.claude/rules/engineering.md` applies to every change: object-oriented design, SOLID, code and identifiers
in English, no emojis (SVG icons instead), no secrets, tests with each behavior. `web.md`, `api.md` and
`infra.md` in the same folder add the rules of each area.

## Where to look

Open a file only when the task needs it.

| Need | File |
| --- | --- |
| Structure and flows | `docs/context/system-map.md` |
| A known problem, before debugging or changing configuration | `docs/context/lessons.md` |
| Why something is the way it is | `docs/adr/` |
| Colors, type, icons, components, voice | `docs/brand/README.md` |
| Scope | `docs/specification.md` |
| Pending Azure setup | `docs/manual-steps.md` |
| Site texts | `web/src/app/content/`, translations in `web/src/locale/` |
| Package prices and terms (one file) | `web/src/app/core/pricing/package-catalog.ts` |
| Public addresses in each language | `web/src/app/core/i18n/site-addresses.ts` |

## Commands

| Where | Command | Use |
| --- | --- | --- |
| `web/` | `npm start` | Site at http://localhost:4200 |
| `web/` | `npm run lint && npm run format:check && npm test && npm run test:scripts` | Checks |
| `web/` | `npm run build && npm run check:csp && npm run check:languages` | Build, then check CSP and translations |
| `web/` | `npx ng extract-i18n` | Add new texts to `src/locale/*.xlf`, then translate them |
| `web/` | `npm run icons` | Rebuild the icon sprite after editing `scripts/icons.json` |
| `api/` | `dotnet run --project src/AiAgentsWeb.Api` | API at http://localhost:5080 |
| `api/` | `dotnet run --project src/AiAgentsWeb.Agents -- new-agent <name> --Agents:Folder=<path>` | Copy the example agent, outside the repository, with a new test password |
| `api/` | `dotnet run --project src/AiAgentsWeb.Agents -- --Agents:Folder=<path>` | Agent service at http://localhost:5090. The path of each test page is in its log |
| `api/` | `dotnet format --verify-no-changes && dotnet test` | Checks |
| root | `node scripts/check-no-emoji.mjs && node scripts/check-context-size.mjs` | Repository rules |
| root | `node --test scripts/tests/*.test.mjs` | Tests of the hooks and the merge bot rules |

## Spend context well

- Search first, then read only the lines you need. Do not read a file again if it has not changed.
- Never open lock files, build output or `icons.svg`. Ask the package manager about versions instead.
- Run the checks of the area you touched, and cut long output down to the errors and the summary.
- Link to a document instead of copying it. Each fact lives in one file.
- Answer with the result. Do not paste back files or logs the reader can open.

## After each task

Follow `.claude/rules/learning.md`: record what was learned, so the next task starts from it.
