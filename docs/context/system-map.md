# System map

How the system works today. Correct it in the same change that alters it.

## Flow

```mermaid
flowchart LR
  visitor[Visitor] --> web[Static Web Apps: prerendered Angular]
  visitor -- POST /api/contact, /api/funnel --> api[App Service: ASP.NET Core]
  api -- managed identity --> table[(Table Storage: ContactSubmissions, DemoSpend, FunnelCounts)]
  api -- managed identity --> ai[Foundry in eastus2: gpt-5.4-mini]
```

The browser calls the API on another origin: the site CSP (`connect-src`) and the API CORS settings must allow it.

## Web (`web/`)

| Path                 | Holds                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/content/`   | Every text of the site in Spanish, marked with `$localize`; `multilingual-content.ts` holds the texts shown in three languages at once |
| `src/locale/`        | `messages.xlf` (extracted) and its translations `messages.en.xlf`, `messages.pt.xlf`                                                   |
| `src/app/core/`      | Header, footer, language picker, addresses, metadata, config, drafts, typed values, demo week                                          |
| `src/app/shared/ui/` | Button, icon, alert, page header, section heading, package card (`price-card`), call to action, guide invitation                       |
| `src/app/features/`  | One folder per page: home, services, demos, pricing, contact, first-task, price-guide, not-found                                                   |
| `src/styles/`        | Tokens, base and global component styles                                                                                               |
| `public/`            | Logos, icon sprite, `language.js`, `robots.txt`, `app-config.json`, `staticwebapp.config.json` (headers and 404)                       |
| `scripts/`           | Icon sprite, CSP and language checks, sitemap and post-build step, deployment configuration, and their tests                           |

- Live demo chat on `/demos` (`features/demos/`): `DemoConversation` is one immutable conversation, kept in browser memory only; `DemoApi` posts it to `/api/demo/messages` each turn, without the exchanges the content filter blocked, and maps the API's error codes to a `DemoFailure`. The sample week is `core/demo/demo-week.ts`; texts and the recorded example conversation are in `content/demo-chat-content.ts`.
- Home ([ADR 11](../adr/0011-three-and-lenis-on-the-home-page.md)): `[data-scene]` sections over a canvas drawn by
  the lazy chunk in `features/home/scene/`; `HomeStage` leaves a static page where it cannot run.
- Three languages, one build ([ADR 6](../adr/0006-three-languages.md)): Spanish at `/`, English at `/en`,
  Portuguese at `/pt`. Seven pages each, with the addresses of `site-addresses.ts`, plus `/no-encontrada`, the one
  404 page, in the three languages. `npm run build` runs `finish-build.mjs`: it removes the copied config files
  under `/en` and `/pt`, writes `sitemap.xml` and preloads the main font in every page.
- `/language.js` sends a first visit to `/` to `/en` or `/pt` by the picker choice in `localStorage`, else the
  device language. Canonical, `hreflang`, the sitemap and the social card tags (`core/seo/social-card.ts`, image `brand/social-share-<language>.png`) use `https://site.invalid` until deploy.
- `npm run check:languages` fails on untranslated texts and on links to `/en/` or `/pt/`; lint fails on unmarked
  ones. The prod deployment adds `--release`, which also fails on translations nobody reviewed.
- `SiteLocationStrategy` drops the trailing slash the router adds to the home under `<base href="/en/">`, so it
  is `/en`, not `/en/`.
- `/que-automatizar` judges a task with fixed rules in the browser, and leaves a message for the contact form in
  `ContactDraftStore`, in memory only.
- One build serves every environment. `configure-deployment.mjs` writes the API origin in
  `app-config.json` and in the CSP, and the site origin in pages, sitemap and `robots.txt`, at deploy time.
- The price guide compares totals (`core/pricing/total-cost.ts`, `market-bands.ts`; reread quarterly)
  and writes JSON-LD (`core/seo/structured-data.ts`).
- `core/funnel/` counts views and steps. Report: `scripts/funnel-report.mjs`.
- `/contacto` is the only support channel, always in writing. `ANSWER_TIME` in the content is the answer time the site
  promises. `written-only.spec.ts` fails if a page or a translation offers a call.
- Prices live in one file, `web/src/app/core/pricing/package-catalog.ts`: USD price, delivery days, change rounds,
  support price. It has no text or framework code, so the checkout (#16) and the API can read it. The texts of
  each package are in `content/packages-content.ts`. A package with `price: null` shows only in development:
  `publishedPackages` drops it when the token `PRODUCTION_BUILD` (`!isDevMode()`) is true. "Pedir este paquete" leaves a message in `ContactDraftStore`.

## API (`api/`)

- `POST /api/contact`: 202 accepted, 400 invalid, 429 too many. `GET /health`.
- `POST /api/demo/messages` ([ADR 8](../adr/0008-live-demo-agent-on-foundry.md)): the browser sends the whole
  conversation; refusals are ProblemDetails with a `code`. Order: validation, 12 visitor messages, visitor allowance
  per IP in memory, `DemoSpend` daily limit (reserve what the call can cost, settle after), model. Prices, limits and timeout in `Demo` settings; the clinic and
  rules in `DemoClinicInstructions` (raise its `Version`). Development uses `ScriptedDemoChatClient`, no Azure.
- Order: CORS, rate limit per IP (5 every 10 minutes), validation, `ISpamRule` checks, store.
- `POST /api/funnel`: closed lists only ([ADR 9](../adr/0009-anonymous-funnel-counters.md)).
- A message needs a `ContactReason`. Older rows have `Phone`, date and time.
- `language` is `es`, `en` or `pt`, exactly, and `ContactApi` takes it from the build. It is stored in `Language`,
  the language to answer in. It is required: a request without it gets a 400 that names `Language`. Rows stored
  before it existed have no `Language`.
- A new required request field takes two releases: accept it as optional first, require it once that web is live,
  because the API deploys before the web and open tabs keep the old bundle.
- Spam gets 202 and is dropped, so bots learn nothing.
- `IContactSubmissionStore`: in memory in Development, Table Storage elsewhere. Outside Development the
  API does not start without `ContactStorage:TableServiceUri`.
- An Azure Monitor alert emails the owner when a request is stored
  ([ADR 5](../adr/0005-contact-notice-with-azure-monitor.md)). Each `InsertEntity` of the account counts. The
  email carries no request data.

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
- `docs/delivery/` holds the base to deliver the enquiry agent: onboarding form, instructions template, 30-question test set, handover checklist, with time boxes. Hours of each delivery go to the log in `docs/business/pricing-study.md`. No customer data goes there.

## Not built yet

Payments, custom domain and monitoring.
