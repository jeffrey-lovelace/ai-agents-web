# System map

How the system works today. Correct it in the same change that alters it.

## Flow

```mermaid
flowchart LR
  visitor[Visitor] --> web[Static Web Apps: prerendered Angular]
  visitor -- POST /api/contact --> api[App Service: ASP.NET Core]
  api -- managed identity --> table[(Table Storage: ContactSubmissions)]
```

The browser calls the API directly, on another origin. Both the site CSP (`connect-src`) and the API CORS
settings must allow it.

## Web (`web/`)

| Path | Holds |
| --- | --- |
| `src/app/content/` | Every text of the site, typed |
| `src/app/core/` | Header, footer, page metadata, runtime configuration, contact draft, restoring what was typed before hydration |
| `src/app/shared/ui/` | Button, icon, alert, page header, section heading, price card, call to action, guide invitation |
| `src/app/features/` | One folder per page: home, services, demos, pricing, contact, first-task, not-found |
| `src/styles/` | Tokens, base and global component styles |
| `public/` | Logos, icon sprite, `app-config.json`, `staticwebapp.config.json` (headers and 404) |
| `scripts/` | Icon sprite, CSP check, deployment configuration |

- Seven static routes: `/`, `/servicios`, `/demos`, `/precios`, `/contacto`, `/que-automatizar`, `/no-encontrada`.
- `/que-automatizar` judges a task with fixed rules in the browser, and leaves a message for the contact form in
  `ContactDraftStore`, in memory only.
- One build serves every environment. `configure-deployment.mjs` writes the API origin in
  `app-config.json` and in the CSP at deploy time.
- `/contacto` is the only support channel, always in writing. `ANSWER_TIME` in the content is the answer time the site
  promises. `written-only.spec.ts` fails if a page offers a call.
- `price: null` in the content shows "Precio según alcance".

## API (`api/`)

- `POST /api/contact`: 202 accepted, 400 invalid, 429 too many. `GET /health`.
- Order: CORS, rate limit per IP (5 every 10 minutes), validation, `ISpamRule` checks, store.
- A message needs a `ContactReason`. Rows stored before it existed have `Phone`, `PreferredDate` and `PreferredTime` instead.
- Spam gets 202 and is dropped, so bots learn nothing.
- `IContactSubmissionStore`: in memory in Development, Table Storage elsewhere. Outside Development the
  API does not start without `ContactStorage:TableServiceUri`.
- An Azure Monitor alert emails the owner when a request is stored
  ([ADR 5](../adr/0005-contact-notice-with-azure-monitor.md)). Every insert in that storage account counts.

## Delivery

- Requirements are GitHub issues labeled `requirement`. `product-strategist` proposes them (skill `discover`),
  the owner adds `accepted`, and the skill `build-next` takes one to a pull request
  with the model of its `model:` label.
- Pull request: `ci.yml`, `codeql.yml`, `pr-title.yml`, and `preview.yml` for the web.
- The label `approved-by-ai` starts `merge-bot.yml`: it merges ordinary changes and assigns sensitive ones to the
  owner ([ADR 4](../adr/0004-automatic-delivery-by-agents.md)). A new commit removes the label.
- Merge to `develop`: `deploy.yml` runs CI, then dev. A release is a pull request from `develop` to `main`, with a
  merge commit: it runs CI, then prod after approval ([ADR 7](../adr/0007-develop-and-releases.md)).
- Deployments are skipped until the variable `AZURE_DEPLOY_ENABLED` is `true`.
- Previews cannot send the form, because the API does not allow their origin.

## Not built yet

Agent demos, payments, analytics, custom domain and monitoring.
